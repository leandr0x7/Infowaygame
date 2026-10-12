"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Pencil } from "@/lib/icons/game";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/Button";
import { EmblemaMarcoBadge } from "@/components/profile/EmblemaMarcoBadge";
import {
  definirEmblemaMarcoNome,
  definirEmblemaMarcoVisivel,
  listarEmblemasMarcoPerfil,
  type EmblemaMarco,
} from "@/lib/data/emblemas-marco";

/** Medalha dentro de uma moldura dourada com fita (igual para todo estilo de medalha). */
export function MedalhaMoldura({ emblema, tamanho = 64 }: { emblema: EmblemaMarco; tamanho?: number }) {
  const icone = Math.round(tamanho * 0.62);
  return (
    <span className="relative inline-flex shrink-0 flex-col items-center" style={{ width: tamanho }}>
      {/* fitas */}
      <svg className="absolute left-1/2 -translate-x-1/2" style={{ top: tamanho * 0.78, width: tamanho * 0.7 }} viewBox="0 0 70 40" aria-hidden>
        <path d="M14 0 L32 0 L24 38 L16 30 L8 36Z" fill="#b91c1c" />
        <path d="M38 0 L56 0 L62 36 L54 30 L46 38Z" fill="#1d4ed8" />
      </svg>
      <span
        className="relative flex items-center justify-center rounded-full p-[3px] shadow-[0_4px_14px_rgba(0,0,0,0.5),0_0_14px_rgba(251,191,36,0.35)]"
        style={{ width: tamanho, height: tamanho, background: "conic-gradient(from 30deg, #fff7c2, #f59e0b, #fde68a, #b45309, #fff7c2)" }}
      >
        <span className="flex h-full w-full items-center justify-center rounded-full bg-[radial-gradient(circle_at_32%_25%,#4c3a7a,#120f24_75%)] ring-1 ring-black/40">
          <EmblemaMarcoBadge emblema={emblema} size={icone} labelSide="bottom" />
        </span>
      </span>
    </span>
  );
}

interface ProfileEmblemasMarcoSectionProps {
  profileId: string;
  isOwn?: boolean;
  onAtivoChange?: (emblema: EmblemaMarco | null) => void;
}

function conquistado(e: EmblemaMarco) {
  return e.conquistado !== false;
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
      const list = await listarEmblemasMarcoPerfil(supabase, profileId, {
        isOwn: false, // só conquistadas — sem slots bloqueados
      });
      const owned = list.filter(conquistado);
      const shown = isOwn
        ? owned
        : owned.filter((e) => e.visivel_perfil !== false);
      setItems(shown);
      onAtivoRef.current?.(owned.find((e) => e.ativo_nome) ?? null);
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

  if (loading) {
    return (
      <section id="emblemas-marco" className="mb-6">
        <div className="mb-2 flex items-center justify-between gap-2">
          <h2 className="text-sm font-bold">Medalhas / tags</h2>
        </div>
        <p className="text-xs text-muted">Carregando…</p>
      </section>
    );
  }

  // Sem conquista: área vazia (só título no próprio perfil)
  if (items.length === 0) {
    if (!isOwn) return null;
    return (
      <section id="emblemas-marco" className="mb-6">
        <h2 className="mb-2 text-sm font-bold">Medalhas / tags</h2>
      </section>
    );
  }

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
    <section id="emblemas-marco" className="mb-6">
      <div className="mb-2 flex items-center justify-between gap-2">
        <h2 className="text-sm font-bold">Medalhas / tags</h2>
        {isOwn ? (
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

      {erro ? <p className="mb-2 text-xs text-red-400">{erro}</p> : null}

      <ul className="flex flex-wrap items-start gap-4">
        {items.map((e) => (
          <li key={e.id} className="flex w-20 flex-col items-center gap-1.5 text-center">
            <MedalhaMoldura emblema={e} />
            <span className="mt-3 line-clamp-2 text-[10px] font-bold leading-tight text-muted">{e.nome}</span>
          </li>
        ))}
      </ul>

      {isOwn && editing ? (
        <div className="mt-3 space-y-2 rounded-xl border border-surface-border bg-surface-elevated/50 p-3">
          <p className="text-xs text-muted">
            Só uma tag ao lado do nome. Toque na medalha para ver o nome.
          </p>
          {items.map((e) => (
            <div
              key={e.id}
              className="flex items-center gap-2 rounded-lg px-1 py-1.5"
            >
              <MedalhaMoldura emblema={e} tamanho={40} />
              <div className="min-w-0 flex-1">
                <p className="truncate text-xs font-bold">{e.nome}</p>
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
    </section>
  );
}
