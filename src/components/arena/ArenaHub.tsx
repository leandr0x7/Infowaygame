"use client";

import Link from "next/link";
import { ChevronDown } from "lucide-react";
import { useState } from "react";
import { ArrowLeft } from "@/lib/icons/game";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { ArenaModeSelector } from "@/components/arena/ArenaModeSelector";
import { ArenaInfoIceCard } from "@/components/arena/ArenaInfoIceCard";
import { ArenaImpostorCard } from "@/components/impostor/ArenaImpostorCard";
import { ArenaDiversaoCard } from "@/components/arena/ArenaDiversaoCard";
import { ArenaLeagueHeader } from "@/components/arena/ArenaLeagueHeader";
import { ArenaRankingSection } from "@/components/arena/ArenaRankingSection";
import { useArenaRanking } from "@/hooks/useArenaRanking";
import { useMainScrollMemory } from "@/lib/page-session";
import { ranqueadaSemLimite } from "@/lib/gamification/arena-rodadas";
import { useCurso } from "@/hooks/useCurso";
import { useTrilhasArena } from "@/hooks/useTrilhasArena";
import { CursoEmPreparacao } from "@/components/cursos/CursoEmPreparacao";

export function ArenaHub() {
  useMainScrollMemory("pratica");
  const { data: ranking, loading: rankingLoading } = useArenaRanking();
  const { curso } = useCurso();
  // Curso novo: os modos aparecem quando ele tiver trilhas (o sorteio no banco já filtra pelo curso).
  const { trilhas: trilhasCurso, loading: trilhasLoading } = useTrilhasArena();
  const temConteudo = curso.areasInformatica || trilhasCurso.length > 0;

  const pontos = ranking?.pontos_temporada ?? 0;
  const posicao = ranking?.posicao ?? null;

  return (
    <div className="space-y-4">
      <ArenaLeagueHeader ranking={ranking} loading={rankingLoading} />

      {temConteudo ? (
        <ArenaModeSelector
          pontosTemporada={pontos}
          isTop3Global={posicao}
          temporadaInicio={ranking?.temporada?.inicio}
          temporadaFim={ranking?.temporada?.fim}
          semLimite={ranqueadaSemLimite(ranking)}
        />
      ) : trilhasLoading ? null : (
        <CursoEmPreparacao area="As partidas da Arena" />
      )}

      <button
        type="button"
        onClick={() => document.getElementById("ranking")?.scrollIntoView({ behavior: "smooth", block: "start" })}
        className="mx-auto flex flex-col items-center text-xs font-semibold text-muted hover:text-accent"
      >
        Ver ranking
        <ChevronDown size={22} className="animate-bounce text-accent" />
      </button>

      <ArenaImpostorCard />

      {curso.areasInformatica && <ArenaInfoIceCard />}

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
