"use client";

import Image from "next/image";
import { motion } from "framer-motion";
import { Crown } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { getPatente } from "@/lib/gamification/patentes";
import type { ArenaLeaderboardEntry } from "@/hooks/useArenaRanking";

interface ArenaCohortLeaderboardProps {
  entries: ArenaLeaderboardEntry[];
  loading?: boolean;
}

function EntryAvatar({ entry }: { entry: ArenaLeaderboardEntry }) {
  const initial = (entry.display_name || entry.username).charAt(0).toUpperCase();

  if (entry.avatar_url) {
    return (
      <div className="relative h-8 w-8 shrink-0 rounded-full overflow-hidden border border-surface-border bg-surface-elevated">
        <Image
          src={entry.avatar_url}
          alt=""
          fill
          className="object-cover"
          unoptimized={entry.avatar_url.includes("dicebear.com")}
        />
      </div>
    );
  }

  return (
    <div className="h-8 w-8 shrink-0 rounded-full bg-accent/30 flex items-center justify-center text-xs font-bold">
      {initial}
    </div>
  );
}

export function ArenaCohortLeaderboard({
  entries,
  loading,
}: ArenaCohortLeaderboardProps) {
  if (loading) {
    return <p className="text-center text-muted py-4">Carregando ranking...</p>;
  }

  if (entries.length === 0) {
    return (
      <Card>
        <p className="text-center text-sm text-muted py-6">
          Seja o primeiro a jogar na competição deste mês!
        </p>
      </Card>
    );
  }

  return (
    <Card className="p-2">
      <p className="px-2 py-2 text-xs font-semibold uppercase tracking-wide text-muted">
        Seu grupo — Arena mensal
      </p>
      <ul className="divide-y divide-surface-border">
        {entries.map((e, i) => {
          const patente = getPatente(e.pontos_temporada);
          return (
            <motion.li
              key={e.profile_id}
              initial={{ opacity: 0, x: -8 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.03 }}
              className={`flex items-center gap-3 px-2 py-2.5 rounded-lg ${
                e.eu ? `bg-accent/10 border ${patente.borderClass}` : ""
              }`}
            >
              <span className="w-8 text-center font-bold text-sm">
                {e.posicao === 1 ? (
                  <Crown size={18} className="mx-auto text-yellow-400" />
                ) : (
                  `#${e.posicao}`
                )}
              </span>
              <EntryAvatar entry={e} />
              <div className="flex-1 min-w-0">
                <p className="font-semibold truncate text-sm">
                  {e.display_name || e.username}
                  {e.eu && (
                    <span className="ml-1 text-xs text-accent">(você)</span>
                  )}
                </p>
                <p className={`text-[10px] ${patente.textClass}`}>
                  {patente.nome}
                </p>
              </div>
              <span className="text-sm font-bold text-accent tabular-nums">
                {e.pontos_temporada} PA
              </span>
            </motion.li>
          );
        })}
      </ul>
    </Card>
  );
}
