"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { Search, Lock, DoorOpen } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { ClanAvatar } from "@/components/clan/ClanAvatar";
import { hrefClan } from "@/lib/clan/roles";
import {
  buscarClans,
  cancelarSolicitacaoClan,
  entrarClan,
  solicitarEntradaClan,
  type ClanBuscaItem,
} from "@/lib/data/clans";

function ClanExploreCard({
  clan,
  semClan,
  onAction,
  busy,
}: {
  clan: ClanBuscaItem;
  semClan: boolean;
  onAction: () => Promise<void>;
  busy: boolean;
}) {
  const cheio = clan.membros >= clan.max_membros;
  const perfil = hrefClan(clan.id);

  return (
    <div className="flex items-center gap-3 rounded-2xl border border-surface-border bg-surface-elevated/60 p-3">
      <Link href={perfil} className="shrink-0">
        <ClanAvatar url={clan.avatar_url} tag={clan.tag} />
      </Link>
      <Link href={perfil} className="min-w-0 flex-1 text-left">
        <p className="truncate font-bold">
          {clan.nome}{" "}
          <span className="text-muted">[{clan.tag}]</span>
        </p>
        <p className="text-[11px] text-muted">
          {clan.membros}/{clan.max_membros} membros · {clan.pontos} pts
          {clan.privacidade === "fechado" ? " · Fechado" : " · Aberto"}
        </p>
        {clan.descricao && (
          <p className="mt-0.5 line-clamp-2 text-xs text-muted">{clan.descricao}</p>
        )}
      </Link>
      {semClan && !clan.sou_membro && (
        <div className="shrink-0">
          {clan.solicitacao_pendente ? (
            <Button size="sm" variant="outline" disabled={busy} onClick={() => void onAction()}>
              Cancelar pedido
            </Button>
          ) : cheio ? (
            <span className="text-[10px] font-bold uppercase text-muted">Cheio</span>
          ) : clan.privacidade === "aberto" ? (
            <Button size="sm" disabled={busy} onClick={() => void onAction()}>
              Entrar
            </Button>
          ) : (
            <Button size="sm" variant="outline" disabled={busy} onClick={() => void onAction()}>
              Pedir entrada
            </Button>
          )}
        </div>
      )}
    </div>
  );
}

export function ClanExplorePanel({
  semClan,
  onChanged,
}: {
  semClan: boolean;
  onChanged: () => void;
}) {
  const [busca, setBusca] = useState("");
  const [lista, setLista] = useState<ClanBuscaItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [erro, setErro] = useState<string | null>(null);
  const [mensagem, setMensagem] = useState("");

  const load = useCallback(async (termo?: string) => {
    setLoading(true);
    const supabase = createClient();
    try {
      const rows = await buscarClans(supabase, termo?.trim() || undefined, 30);
      setLista(rows);
      setErro(null);
    } catch (e) {
      setErro(e instanceof Error ? e.message : "Falha na busca");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  async function acaoClan(clan: ClanBuscaItem) {
    setBusyId(clan.id);
    setErro(null);
    const supabase = createClient();
    try {
      if (clan.solicitacao_pendente) {
        await cancelarSolicitacaoClan(supabase, clan.id);
      } else if (clan.privacidade === "aberto") {
        await entrarClan(supabase, clan.id);
        onChanged();
      } else {
        await solicitarEntradaClan(supabase, clan.id, mensagem.trim() || undefined);
      }
      await load(busca);
    } catch (e) {
      setErro(e instanceof Error ? e.message : "Falha na ação");
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="space-y-3">
      <Card>
        <div className="relative">
          <Search size={16} className="absolute left-3 top-2.5 text-muted" />
          <input
            type="search"
            value={busca}
            onChange={(e) => setBusca(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && void load(busca)}
            placeholder="Buscar clã por nome ou tag…"
            className="w-full rounded-xl border border-surface-border bg-background py-2 pl-9 pr-3 text-sm outline-none focus:border-accent/50"
          />
        </div>
        <Button size="sm" variant="outline" className="mt-2 w-full" onClick={() => void load(busca)}>
          Pesquisar
        </Button>
      </Card>

      {erro && <p className="text-xs text-red-400">{erro}</p>}

      {semClan && (
        <textarea
          value={mensagem}
          onChange={(e) => setMensagem(e.target.value)}
          placeholder="Mensagem ao pedir entrada (opcional)"
          maxLength={200}
          rows={2}
          className="w-full rounded-xl border border-surface-border bg-background px-3 py-2 text-sm outline-none focus:border-accent/50"
        />
      )}

      {loading ? (
        <p className="text-sm text-muted">Carregando clãs…</p>
      ) : lista.length === 0 ? (
        <p className="text-sm text-muted">Nenhum clã encontrado.</p>
      ) : (
        <div className="space-y-2">
          {lista.map((c) => (
            <ClanExploreCard
              key={c.id}
              clan={c}
              semClan={semClan}
              busy={busyId === c.id}
              onAction={async () => {
                await acaoClan(c);
              }}
            />
          ))}
        </div>
      )}

      <p className="flex items-center gap-3 text-[10px] text-muted">
        <span className="inline-flex items-center gap-1">
          <DoorOpen size={12} /> Aberto = entrar direto
        </span>
        <span className="inline-flex items-center gap-1">
          <Lock size={12} /> Fechado = pedir entrada
        </span>
      </p>
    </div>
  );
}
