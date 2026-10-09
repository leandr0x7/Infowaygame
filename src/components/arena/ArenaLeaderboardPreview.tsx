"use client";

import Link from "next/link";
import { Card } from "@/components/ui/Card";
import { AVATAR_FACE_CLASS } from "@/lib/avatars";
import { AvatarImage } from "@/components/profile/AvatarImage";
import { BannerFundo, useBannersPerfis } from "@/components/profile/banners/BannerFundo";
import { profilePublicName } from "@/lib/profile/display-name";
import type { ArenaRankingState } from "@/hooks/useArenaRanking";

interface ArenaLeaderboardPreviewProps {
  ranking: ArenaRankingState | null;
  loading?: boolean;
}

export function ArenaLeaderboardPreview({
  ranking,
  loading,
}: ArenaLeaderboardPreviewProps) {
  const banners = useBannersPerfis((ranking?.leaderboard ?? []).slice(0, 5).map((e) => e.profile_id));
  return (
    <Link href="/pratica#ranking">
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
              const initial = (e.username || "A").charAt(0).toUpperCase();
              return (
                <li
                  key={e.profile_id}
                  className={`relative flex items-center gap-2 overflow-hidden rounded-lg text-sm ${banners[e.profile_id] ? "px-1.5 py-1 text-white [text-shadow:0_1px_3px_rgba(0,0,0,0.8)]" : ""} ${e.eu ? "text-accent" : ""}`}
                >
                  <BannerFundo estilo={banners[e.profile_id]} />
                  <span className="relative w-6 text-center font-bold text-muted text-xs">
                    #{e.posicao}
                  </span>
                  {e.avatar_url ? (
                    <div className="relative h-6 w-6 shrink-0 rounded-full overflow-hidden">
                      <AvatarImage
                        src={e.avatar_url}
                        alt=""
                        fill
                        className={AVATAR_FACE_CLASS}
                      />
                    </div>
                  ) : (
                    <div className="relative h-6 w-6 shrink-0 rounded-full bg-accent/30 flex items-center justify-center text-[10px] font-bold">
                      {initial}
                    </div>
                  )}
                  <span className="relative flex-1 truncate font-medium">
                    {profilePublicName(e)}
                  </span>
                  <span className="relative font-bold tabular-nums">{e.pontos_temporada} pts</span>
                </li>
              );
            })}
          </ul>
        )}
      </Card>
    </Link>
  );
}
