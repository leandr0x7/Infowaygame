"use client";

import Link from "next/link";
import { ChevronDown } from "lucide-react";
import { useState } from "react";
import { ArrowLeft, Swords } from "@/lib/icons/game";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { ArenaModeSelector } from "@/components/arena/ArenaModeSelector";
import { ArenaInfoIceCard } from "@/components/arena/ArenaInfoIceCard";
import { ArenaDiversaoCard } from "@/components/arena/ArenaDiversaoCard";
import { ArenaLeagueHeader } from "@/components/arena/ArenaLeagueHeader";
import { ArenaRankingSection } from "@/components/arena/ArenaRankingSection";
import { useArenaRanking } from "@/hooks/useArenaRanking";
import { useMainScrollMemory } from "@/lib/page-session";

export function ArenaHub() {
  useMainScrollMemory("pratica");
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
          Ranqueada, treino livre ou duelo contra amigos.
        </p>
      </div>

      <ArenaLeagueHeader ranking={ranking} loading={rankingLoading} />

      <ArenaModeSelector
        pontosTemporada={pontos}
        isTop3Global={isTop3}
      />

      <button
        type="button"
        onClick={() => document.getElementById("ranking")?.scrollIntoView({ behavior: "smooth", block: "start" })}
        className="mx-auto flex flex-col items-center text-xs font-semibold text-muted hover:text-accent"
      >
        Ver ranking
        <ChevronDown size={22} className="animate-bounce text-accent" />
      </button>

      <ArenaInfoIceCard />

      <ArenaDiversaoCard />

      <ArenaRankingSection
        ranking={ranking}
        rankingLoading={rankingLoading}
      />
    </div>
  );
}

export function ArenaBackLink({
  label = "Voltar à Arena",
  onLeave,
  leaving,
  confirmLeave = false,
  confirmMessage = "Sair agora encerra a partida. Tem certeza?",
  href = "/pratica",
}: {
  label?: string;
  /** Para onde o link volta (padrão: hub da Arena). */
  href?: string;
  onLeave?: () => void | Promise<void>;
  leaving?: boolean;
  confirmLeave?: boolean;
  confirmMessage?: string;
}) {
  const [confirmOpen, setConfirmOpen] = useState(false);
  const className =
    "inline-flex items-center gap-1.5 min-w-[10rem] py-3 pr-8 text-sm text-muted hover:text-accent transition-colors disabled:opacity-50";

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
    <Link href={href} className={className}>
      <ArrowLeft size={16} />
      {label}
    </Link>
  );
}
