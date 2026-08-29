"use client";

import { useCallback, useEffect, useState } from "react";
import { Search, Lock, DoorOpen } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { ClanAvatar } from "@/components/clan/ClanAvatar";
import {
  buscarClans,
  cancelarSolicitacaoClan,
  entrarClan,
  obterClan,
  solicitarEntradaClan,
  type ClanBuscaItem,
  type ClanDetalhe,
} from "@/lib/data/clans";

function ClanExploreCard({
  clan,
  semClan,
  onAction,
  onVerDetalhe,
  busy,
}: {
  clan: ClanBuscaItem;
  semClan: boolean;
  onAction: () => Promise<void>;
  onVerDetalhe: () => void;
  busy: boolean;
}) {
  const cheio = clan.membros >= clan.max_membros;

  return (
    <div className="flex items-center gap-3 rounded-xl border border-surface-border bg-background/40 p-3">
      <button type="button" className="shrink-0" onClick={onVerDetalhe}>
        <ClanAvatar url={clan.avatar_url} tag={clan.tag} />
      </button>
      <button type="button" className="min-w-0 flex-1 text-left" onClick={onVerDetalhe}>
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
      </button>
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
  const [detalhe, setDetalhe] = useState<ClanDetalhe | null>(null);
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

  async function abrirDetalhe(id: string) {
    const supabase = createClient();
    try {
      const d = await obterClan(supabase, id);
      setDetalhe(d);
    } catch (e) {
      setErro(e instanceof Error ? e.message : "Clã não encontrado");
    }
  }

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
      setDetalhe(null);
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

      {detalhe && (
        <Card>
          <div className="flex items-start gap-3">
            <ClanAvatar url={detalhe.avatar_url} tag={detalhe.tag} size="lg" />
            <div>
              <h3 className="font-bold">
                {detalhe.nome} [{detalhe.tag}]
              </h3>
              <p className="text-xs text-muted">
                {detalhe.pontos_temporada} pts · {detalhe.vitorias}V / {detalhe.derrotas}D
              </p>
              {detalhe.descricao && (
                <p className="mt-1 text-sm text-muted">{detalhe.descricao}</p>
              )}
            </div>
          </div>
          <ul className="mt-3 space-y-1">
            {detalhe.membros.map((m) => (
              <li key={m.profile_id} className="text-xs text-muted">
                {m.display_name} · {m.papel.replace("_", " ")}
              </li>
            ))}
          </ul>
          <div className="mt-3 flex flex-wrap gap-2">
            {semClan && !detalhe.sou_membro && (
              <>
                {detalhe.solicitacao_pendente ? (
                  <Button
                    size="sm"
                    variant="outline"
                    disabled={!!busyId}
                    onClick={() =>
                      void acaoClan({
                        ...detalhe,
                        membros: detalhe.membros_total,
                        pontos: detalhe.pontos_temporada,
                      })
                    }
                  >
                    Cancelar pedido
                  </Button>
                ) : detalhe.membros_total >= detalhe.max_membros ? (
                  <span className="text-xs font-bold text-muted">Clã cheio</span>
                ) : detalhe.privacidade === "aberto" ? (
                  <Button
                    size="sm"
                    disabled={!!busyId}
                    onClick={() =>
                      void acaoClan({
                        ...detalhe,
                        membros: detalhe.membros_total,
                        pontos: detalhe.pontos_temporada,
                        solicitacao_pendente: false,
                      })
                    }
                  >
                    Entrar no clã
                  </Button>
                ) : (
                  <Button
                    size="sm"
                    disabled={!!busyId}
                    onClick={() =>
                      void acaoClan({
                        ...detalhe,
                        membros: detalhe.membros_total,
                        pontos: detalhe.pontos_temporada,
                        solicitacao_pendente: false,
                      })
                    }
                  >
                    Pedir entrada
                  </Button>
                )}
              </>
            )}
            <Button size="sm" variant="outline" onClick={() => setDetalhe(null)}>
              Fechar
            </Button>
          </div>
        </Card>
      )}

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
            <div key={c.id} className="block w-full">
              <ClanExploreCard
                clan={c}
                semClan={semClan}
                busy={busyId === c.id}
                onVerDetalhe={() => void abrirDetalhe(c.id)}
                onAction={async () => {
                  await acaoClan(c);
                }}
              />
            </div>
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
