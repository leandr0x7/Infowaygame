"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowLeft, Swords } from "@/lib/icons/game";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { ArenaModeSelector } from "@/components/arena/ArenaModeSelector";
import { ArenaLeagueHeader } from "@/components/arena/ArenaLeagueHeader";
import { ArenaRankingSection } from "@/components/arena/ArenaRankingSection";
import { PatentesInfoModal } from "@/components/gamification/PatentesInfoModal";
import { useArenaRanking } from "@/hooks/useArenaRanking";

export function ArenaHub() {
  const { data: ranking, loading: rankingLoading } = useArenaRanking();

  const pontos = ranking?.pontos_temporada ?? 0;
  const posicao = ranking?.posicao ?? null;
  const isTop3 = posicao !== null && posicao <= 3;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="flex items-center gap-2 text-xl font-bold">
          <Swords className="text-accent" size={22} /> Arena
        </h1>
        <p className="text-sm text-muted mt-1">
          Competição, treino livre ou duelo contra amigos.
        </p>
      </div>

      <div className="relative">
        <div className="absolute right-3 top-3 z-10">
          <PatentesInfoModal
            pontosAtuais={pontos}
            isTop3Global={isTop3}
          />
        </div>
        <ArenaLeagueHeader ranking={ranking} loading={rankingLoading} />
      </div>

      <ArenaModeSelector
        pontosTemporada={pontos}
        isTop3Global={isTop3}
      />

      <ArenaRankingSection />
    </div>
  );
}

export function ArenaBackLink({
  label = "Voltar à Arena",
  onLeave,
  leaving,
  confirmLeave = false,
  confirmMessage = "Sair agora encerra a partida. Tem certeza?",
}: {
  label?: string;
  onLeave?: () => void | Promise<void>;
  leaving?: boolean;
  confirmLeave?: boolean;
  confirmMessage?: string;
}) {
  const [confirmOpen, setConfirmOpen] = useState(false);
  const className =
    "inline-flex items-center gap-1.5 text-sm text-muted hover:text-accent transition-colors disabled:opacity-50";

  function requestLeave() {
    if (confirmLeave) {
      setConfirmOpen(true);
      return;
    }
    void onLeave?.();
  }

  if (onLeave) {
    return (
      <>
        <button
          type="button"
          onClick={requestLeave}
          disabled={leaving}
          className={className}
        >
          <ArrowLeft size={16} />
          {leaving ? "Saindo..." : label}
        </button>
        <ConfirmDialog
          open={confirmOpen}
          message={confirmMessage}
          confirmLabel="Sair"
          cancelLabel="Continuar jogando"
          loading={leaving}
          onCancel={() => setConfirmOpen(false)}
          onConfirm={() => {
            setConfirmOpen(false);
            void onLeave();
          }}
        />
      </>
    );
  }

  return (
    <Link href="/pratica" className={className}>
      <ArrowLeft size={16} />
      {label}
    </Link>
  );
}
