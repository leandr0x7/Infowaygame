"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Trophy } from "@/lib/icons/game";
import { createClient } from "@/lib/supabase/client";
import { ClanAvatar } from "@/components/clan/ClanAvatar";
import { hrefClan } from "@/lib/clan/roles";
import { listarRankingClans, type RankingClanItem } from "@/lib/data/clans";

const PODIUM = [
  {
    wrap: "border-yellow-400/70 bg-gradient-to-br from-yellow-500/25 to-surface-elevated",
    pos: "text-yellow-300",
    label: "1º",
  },
  {
    wrap: "border-slate-300/50 bg-gradient-to-br from-slate-400/20 to-surface-elevated",
    pos: "text-slate-200",
    label: "2º",
  },
  {
    wrap: "border-amber-700/60 bg-gradient-to-br from-amber-800/25 to-surface-elevated",
    pos: "text-amber-200",
    label: "3º",
  },
] as const;

function RankingRow({
  item,
  highlight,
}: {
  item: RankingClanItem;
  highlight?: boolean;
}) {
  return (
    <Link
      href={hrefClan(item.id)}
      className={`flex items-center gap-3 rounded-2xl border px-3 py-3 transition hover:border-accent/40 ${
        highlight
          ? "border-violet-400/50 bg-violet-500/10"
          : "border-surface-border/70 bg-background/40"
      }`}
    >
      <span className="w-7 text-center text-base font-black tabular-nums text-muted">
        {item.posicao}
      </span>
      <ClanAvatar url={item.avatar_url} tag={item.tag} size="sm" />
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-bold">
          {item.nome} <span className="text-muted">[{item.tag}]</span>
        </p>
        <p className="text-[11px] text-muted">
          {item.membros} membros · {item.vitorias}V / {item.derrotas}D
        </p>
      </div>
      <span className="text-base font-black tabular-nums text-accent">
        {item.pontos}
      </span>
    </Link>
  );
}

export function ClanRankingPanel({ meuClanId }: { meuClanId?: string }) {
  const [temporada, setTemporada] = useState("");
  const [ranking, setRanking] = useState<RankingClanItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const supabase = createClient();
    void listarRankingClans(supabase, 30)
      .then((res) => {
        setTemporada(res.temporada_slug);
        setRanking(res.ranking ?? []);
      })
      .finally(() => setLoading(false));
  }, []);

  const top3 = ranking.slice(0, 3);
  const resto = ranking.slice(3);

  return (
    <section className="space-y-3">
      <div className="rounded-2xl border-2 border-yellow-400/35 bg-gradient-to-br from-yellow-500/15 via-surface-elevated to-surface-elevated p-4">
        <div className="flex items-center gap-2">
          <Trophy size={22} className="text-yellow-300" />
          <h2 className="text-lg font-black">Ranking de clãs</h2>
        </div>
        <p className="mt-1 text-xs text-muted">
          Temporada {temporada || "—"} · +1 ponto por vitória em duelo contra
          outro clã
        </p>
      </div>

      {loading ? (
        <p className="text-sm text-muted">Carregando ranking…</p>
      ) : ranking.length === 0 ? (
        <p className="rounded-2xl border border-surface-border bg-surface-elevated/50 px-4 py-6 text-center text-sm text-muted">
          Ainda ninguém pontuou nesta temporada. Ganhe duelos contra outros clãs
          para subir aqui.
        </p>
      ) : (
        <>
          {top3.length > 0 && (
            <div className="space-y-2">
              <p className="text-[10px] font-black uppercase tracking-wide text-muted">
                Pódio
              </p>
              {top3.map((r, i) => {
                const style = PODIUM[i] ?? PODIUM[2];
                return (
                  <Link
                    key={r.id}
                    href={hrefClan(r.id)}
                    className={`flex items-center gap-3 rounded-2xl border-2 px-3 py-3 ${style.wrap} ${
                      r.id === meuClanId ? "ring-2 ring-violet-400/70" : ""
                    }`}
                  >
                    <span
                      className={`w-8 text-center text-lg font-black ${style.pos}`}
                    >
                      {style.label}
                    </span>
                    <ClanAvatar url={r.avatar_url} tag={r.tag} />
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-black">
                        {r.nome}{" "}
                        <span className="font-bold text-muted">[{r.tag}]</span>
                      </p>
                      <p className="text-[11px] text-muted">
                        {r.membros} membros · {r.vitorias}V / {r.derrotas}D
                      </p>
                    </div>
                    <span className="text-lg font-black tabular-nums text-yellow-200">
                      {r.pontos}
                    </span>
                  </Link>
                );
              })}
            </div>
          )}

          {resto.length > 0 && (
            <div className="space-y-2">
              <p className="text-[10px] font-black uppercase tracking-wide text-muted">
                Demais clãs
              </p>
              {resto.map((r) => (
                <RankingRow
                  key={r.id}
                  item={r}
                  highlight={r.id === meuClanId}
                />
              ))}
            </div>
          )}
        </>
      )}
    </section>
  );
}
