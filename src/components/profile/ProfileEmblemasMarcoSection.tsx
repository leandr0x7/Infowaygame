"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Pencil } from "@/lib/icons/game";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import {
  definirEmblemaMarcoNome,
  definirEmblemaMarcoVisivel,
  listarEmblemasMarcoPerfil,
  type EmblemaMarco,
} from "@/lib/data/emblemas-marco";

interface ProfileEmblemasMarcoSectionProps {
  profileId: string;
  isOwn?: boolean;
  onAtivoChange?: (emblema: EmblemaMarco | null) => void;
}

function paLabel(n: number) {
  return n.toLocaleString("pt-BR");
}

export function ProfileEmblemasMarcoSection({
  profileId,
  isOwn = false,
  onAtivoChange,
}: ProfileEmblemasMarcoSectionProps) {
  const [items, setItems] = useState<EmblemaMarco[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [erro, setErro] = useState("");
  const onAtivoRef = useRef(onAtivoChange);
  onAtivoRef.current = onAtivoChange;

  const carregar = useCallback(async () => {
    setLoading(true);
    setErro("");
    try {
      const supabase = createClient();
      let list: EmblemaMarco[] = [];
      try {
        list = await listarEmblemasMarcoPerfil(supabase, profileId);
      } catch {
        // Fallback: leitura direta se a RPC falhar / schema cache atrasado
        const { data, error } = await supabase
          .from("emblemas_marco_usuario")
          .select(
            "concedido_em, visivel_perfil, ativo_nome, automatico, emblemas_marco(id, slug, nome, descricao, pa_marco, icone_path, ordem)"
          )
          .eq("profile_id", profileId);
        if (error) throw error;
        list = (data ?? []).flatMap((row) => {
          const e = row.emblemas_marco as
            | {
                id: string;
                slug: string;
                nome: string;
                descricao: string;
                pa_marco: number;
                icone_path: string;
                ordem: number;
              }
            | {
                id: string;
                slug: string;
                nome: string;
                descricao: string;
                pa_marco: number;
                icone_path: string;
                ordem: number;
              }[]
            | null;
          const emb = Array.isArray(e) ? e[0] : e;
          if (!emb) return [];
          return [
            {
              ...emb,
              concedido_em: row.concedido_em as string,
              visivel_perfil: row.visivel_perfil as boolean,
              ativo_nome: row.ativo_nome as boolean,
              automatico: row.automatico as boolean,
            },
          ];
        });
        if (!isOwn) {
          list = list.filter((x) => x.visivel_perfil !== false);
        }
      }
      setItems(list);
      onAtivoRef.current?.(list.find((e) => e.ativo_nome) ?? null);
    } catch (e) {
      setErro(e instanceof Error ? e.message : "Erro ao carregar medalhas");
      setItems([]);
      onAtivoRef.current?.(null);
    } finally {
      setLoading(false);
    }
  }, [profileId, isOwn]);

  useEffect(() => {
    void carregar();
  }, [carregar]);

  const visiveis = isOwn
    ? items
    : items.filter((e) => e.visivel_perfil !== false);

  if (loading) {
    return (
      <Card className="mb-6 space-y-2 p-4">
        <h2 className="text-sm font-bold">Medalhas / tags</h2>
        <p className="text-xs text-muted">Carregando…</p>
      </Card>
    );
  }

  if (!isOwn && visiveis.length === 0) return null;

  async function setNome(emblemaId: string | null) {
    setBusyId(emblemaId ?? "clear");
    setErro("");
    try {
      const supabase = createClient();
      await definirEmblemaMarcoNome(supabase, emblemaId);
      await carregar();
    } catch (e) {
      setErro(e instanceof Error ? e.message : "Não foi possível atualizar");
    } finally {
      setBusyId(null);
    }
  }

  async function setVisivel(emblemaId: string, visivel: boolean) {
    setBusyId(emblemaId);
    setErro("");
    try {
      const supabase = createClient();
      await definirEmblemaMarcoVisivel(supabase, emblemaId, visivel);
      await carregar();
    } catch (e) {
      setErro(e instanceof Error ? e.message : "Não foi possível atualizar");
    } finally {
      setBusyId(null);
    }
  }

  return (
    <Card id="emblemas-marco" className="mb-6 space-y-3 p-4">
      <div className="flex items-center justify-between gap-2">
        <h2 className="text-sm font-bold">Medalhas / tags</h2>
        {isOwn && items.length > 0 ? (
          <button
            type="button"
            onClick={() => setEditing((v) => !v)}
            className="inline-flex items-center gap-1 rounded-lg border border-surface-border bg-surface-elevated px-2.5 py-1 text-xs font-semibold text-muted hover:text-foreground"
          >
            <Pencil size={12} />
            {editing ? "Fechar" : "Editar"}
          </button>
        ) : null}
      </div>

      {erro ? <p className="text-xs text-red-400">{erro}</p> : null}

      {visiveis.length === 0 ? (
        <p className="rounded-xl border border-dashed border-surface-border px-3 py-4 text-center text-xs text-muted">
          Ainda sem medalhas de marco. Quem chegar primeiro a 1.000, 10.000 ou
          20.000 PA ganha uma tag exclusiva.
        </p>
      ) : (
        <ul className="grid grid-cols-3 gap-2">
          {visiveis.map((e) => (
            <li
              key={e.id}
              className={`flex flex-col items-center gap-1.5 rounded-xl border px-2 py-3 text-center ${
                e.ativo_nome
                  ? "border-cyan-500/40 bg-cyan-500/10"
                  : "border-surface-border bg-surface-elevated"
              }`}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={e.icone_path}
                alt=""
                width={48}
                height={48}
                className="h-12 w-12 object-contain"
              />
              <p className="text-[11px] font-bold leading-tight">{e.nome}</p>
              <p className="text-[10px] text-muted">{paLabel(e.pa_marco)} PA</p>
              {e.ativo_nome ? (
                <span className="text-[10px] font-semibold text-cyan-300">
                  No nome
                </span>
              ) : null}
            </li>
          ))}
        </ul>
      )}

      {isOwn && editing && items.length > 0 ? (
        <div className="space-y-2 rounded-xl border border-surface-border bg-surface p-3">
          <p className="text-xs text-muted">
            Só uma tag ao lado do nome. As outras podem ficar visíveis na galeria
            do perfil.
          </p>
          {items.map((e) => (
            <div
              key={e.id}
              className="flex items-center gap-2 rounded-lg border border-surface-border bg-surface-elevated px-2 py-2"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={e.icone_path}
                alt=""
                width={32}
                height={32}
                className="h-8 w-8 shrink-0 object-contain"
              />
              <div className="min-w-0 flex-1">
                <p className="truncate text-xs font-bold">{e.nome}</p>
                <p className="text-[10px] text-muted">{e.descricao}</p>
              </div>
              <div className="flex shrink-0 flex-col gap-1">
                <Button
                  size="sm"
                  variant={e.ativo_nome ? "primary" : "secondary"}
                  disabled={busyId !== null}
                  onClick={() => void setNome(e.ativo_nome ? null : e.id)}
                  className="!h-7 !px-2 !text-[10px]"
                >
                  {e.ativo_nome ? "Remover do nome" : "Usar no nome"}
                </Button>
                <Button
                  size="sm"
                  variant="ghost"
                  disabled={busyId !== null}
                  onClick={() =>
                    void setVisivel(e.id, !(e.visivel_perfil !== false))
                  }
                  className="!h-7 !px-2 !text-[10px]"
                >
                  {e.visivel_perfil !== false ? "Ocultar" : "Mostrar"}
                </Button>
              </div>
            </div>
          ))}
        </div>
      ) : null}
    </Card>
  );
}
