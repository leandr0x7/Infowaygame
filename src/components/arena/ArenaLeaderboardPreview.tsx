"use client";

import Link from "next/link";
import Image from "next/image";
import { Card } from "@/components/ui/Card";
import { isRemoteAvatarUrl } from "@/lib/avatars";
import type { ArenaRankingState } from "@/hooks/useArenaRanking";

interface ArenaLeaderboardPreviewProps {
  ranking: ArenaRankingState | null;
  loading?: boolean;
}

export function ArenaLeaderboardPreview({
  ranking,
  loading,
}: ArenaLeaderboardPreviewProps) {
  return (
    <Link href="/ranking">
      <Card className="p-3 hover:border-accent/40 transition-colors">
        <div className="flex items-center justify-between gap-2 mb-2">
          <p className="text-xs font-semibold uppercase tracking-wide text-muted">
            Ranking da temporada
          </p>
          <span className="text-xs text-accent font-semibold">Ver completo →</span>
        </div>
        {loading ? (
          <p className="text-center text-muted py-3 text-sm">Carregando...</p>
        ) : (ranking?.leaderboard?.length ?? 0) === 0 ? (
          <p className="text-center text-sm text-muted py-3">
            Seja o primeiro a pontuar nesta temporada!
          </p>
        ) : (
          <ul className="space-y-2">
            {(ranking?.leaderboard ?? []).slice(0, 5).map((e) => {
              const initial = (e.display_name || e.username).charAt(0).toUpperCase();
              return (
                <li
                  key={e.profile_id}
                  className={`flex items-center gap-2 text-sm ${e.eu ? "text-accent" : ""}`}
                >
                  <span className="w-6 text-center font-bold text-muted text-xs">
                    #{e.posicao}
                  </span>
                  {e.avatar_url ? (
                    <div className="relative h-6 w-6 shrink-0 rounded-full overflow-hidden">
                      <Image
                        src={e.avatar_url}
                        alt=""
                        fill
                        className="object-cover"
                        unoptimized={isRemoteAvatarUrl(e.avatar_url)}
                      />
                    </div>
                  ) : (
                    <div className="h-6 w-6 shrink-0 rounded-full bg-accent/30 flex items-center justify-center text-[10px] font-bold">
                      {initial}
                    </div>
                  )}
                  <span className="flex-1 truncate font-medium">
                    {e.display_name || e.username}
                    {e.username && (
                      <span className="text-muted text-[10px] ml-1">@{e.username}</span>
                    )}
                  </span>
                  <span className="font-bold tabular-nums">{e.pontos_temporada} PA</span>
                </li>
              );
            })}
          </ul>
        )}
      </Card>
    </Link>
  );
}
