"use client";

import Link from "next/link";
import { ArrowLeft, Swords } from "lucide-react";
import { ArenaModeSelector } from "@/components/arena/ArenaModeSelector";
import { ArenaLeagueHeader } from "@/components/arena/ArenaLeagueHeader";
import { ArenaLeaderboardPreview } from "@/components/arena/ArenaLeaderboardPreview";
import { PatentesInfoModal } from "@/components/gamification/PatentesInfoModal";
import { useArenaRanking } from "@/hooks/useArenaRanking";

export function ArenaHub() {
  const { data: ranking, loading: rankingLoading } = useArenaRanking();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="flex items-center gap-2 text-xl font-bold">
          <Swords className="text-accent" size={22} /> Arena
        </h1>
        <p className="text-sm text-muted mt-1">
          Competição mensal, treino livre ou duelo contra amigos.
        </p>
      </div>

      <div className="relative">
        <div className="absolute right-3 top-3 z-10">
          <PatentesInfoModal />
        </div>
        <ArenaLeagueHeader ranking={ranking} loading={rankingLoading} />
      </div>

      <ArenaModeSelector />

      <ArenaLeaderboardPreview ranking={ranking} loading={rankingLoading} />
    </div>
  );
}

export function ArenaBackLink({ label = "Voltar à Arena" }: { label?: string }) {
  return (
    <Link
      href="/pratica"
      className="inline-flex items-center gap-1.5 text-sm text-muted hover:text-accent transition-colors"
    >
      <ArrowLeft size={16} />
      {label}
    </Link>
  );
}
