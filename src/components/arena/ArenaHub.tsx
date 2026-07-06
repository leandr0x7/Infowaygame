"use client";

import Link from "next/link";
import { ArrowLeft, Swords } from "lucide-react";
import { ArenaModeSelector } from "@/components/arena/ArenaModeSelector";
import { ArenaLeagueHeader } from "@/components/arena/ArenaLeagueHeader";
import { ArenaLeaderboardPreview } from "@/components/arena/ArenaLeaderboardPreview";
import { ArenaRankingSection } from "@/components/arena/ArenaRankingSection";
import { PatentesInfoModal } from "@/components/gamification/PatentesInfoModal";
import { PatentesRankingTable } from "@/components/gamification/PatentesRankingTable";
import { getPatente } from "@/lib/gamification/patentes";
import { useArenaRanking } from "@/hooks/useArenaRanking";

export function ArenaHub() {
  const { data: ranking, loading: rankingLoading } = useArenaRanking();

  const pontos = ranking?.pontos_temporada ?? 0;
  const posicao = ranking?.posicao ?? null;
  const patenteAtual = getPatente(pontos, posicao !== null && posicao <= 3);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="flex items-center gap-2 text-xl font-bold">
          <Swords className="text-accent" size={22} /> Arena
        </h1>
        <p className="text-sm text-muted mt-1">
          Competição acumulativa, treino livre ou duelo contra amigos.
        </p>
      </div>

      <div className="relative">
        <div className="absolute right-3 top-3 z-10">
          <PatentesInfoModal
            pontosAtuais={pontos}
            isTop3Global={posicao !== null && posicao <= 3}
          />
        </div>
        <ArenaLeagueHeader ranking={ranking} loading={rankingLoading} />
      </div>

      <ArenaModeSelector />

      <ArenaLeaderboardPreview ranking={ranking} loading={rankingLoading} />

      <ArenaRankingSection />

      <PatentesRankingTable patenteAtual={patenteAtual} />
    </div>
  );
}

export function ArenaBackLink({
  label = "Voltar à Arena",
  onLeave,
  leaving,
}: {
  label?: string;
  onLeave?: () => void | Promise<void>;
  leaving?: boolean;
}) {
  const className =
    "inline-flex items-center gap-1.5 text-sm text-muted hover:text-accent transition-colors disabled:opacity-50";

  if (onLeave) {
    return (
      <button
        type="button"
        onClick={() => void onLeave()}
        disabled={leaving}
        className={className}
      >
        <ArrowLeft size={16} />
        {leaving ? "Saindo..." : label}
      </button>
    );
  }

  return (
    <Link href="/pratica" className={className}>
      <ArrowLeft size={16} />
      {label}
    </Link>
  );
}
