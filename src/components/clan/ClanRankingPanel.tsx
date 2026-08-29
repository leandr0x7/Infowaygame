"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { Card } from "@/components/ui/Card";
import { ClanAvatar } from "@/components/clan/ClanAvatar";
import { listarRankingClans, type RankingClanItem } from "@/lib/data/clans";

export function ClanRankingPanel() {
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

  return (
    <Card>
      <h2 className="text-base font-bold">Ranking de clãs</h2>
      <p className="text-xs text-muted">
        Temporada {temporada || "—"} · vitórias em duelos entre clãs diferentes
      </p>

      {loading ? (
        <p className="mt-3 text-sm text-muted">Carregando…</p>
      ) : ranking.length === 0 ? (
        <p className="mt-3 text-sm text-muted">Nenhum clã pontuou ainda nesta temporada.</p>
      ) : (
        <ul className="mt-3 space-y-2">
          {ranking.map((r) => (
            <li
              key={r.id}
              className="flex items-center gap-3 rounded-xl border border-surface-border/60 px-3 py-2"
            >
              <span className="w-6 text-center text-sm font-black tabular-nums text-muted">
                {r.posicao}
              </span>
              <ClanAvatar url={r.avatar_url} tag={r.tag} size="sm" />
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-bold">
                  {r.nome} <span className="text-muted">[{r.tag}]</span>
                </p>
                <p className="text-[10px] text-muted">
                  {r.membros} membros · {r.vitorias}V / {r.derrotas}D
                </p>
              </div>
              <span className="text-sm font-bold tabular-nums text-accent">{r.pontos}</span>
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}
