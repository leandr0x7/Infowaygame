"use client";

import { BoostsAtivos } from "@/components/arena/BoostsAtivos";
import { Card } from "@/components/ui/Card";
import { PatenteBadge } from "@/components/gamification/PatenteBadge";
import { getPatente, proximaPatente, DESAFIANTE_MIN_PA } from "@/lib/gamification/patentes";
import type { ArenaRankingState } from "@/hooks/useArenaRanking";
import {
  arenaCotaHoje,
  arenaRodadasEsgotadas,
  formatArenaRodadasContador, RANQUEADA_SEM_LIMITE } from "@/lib/gamification/arena-rodadas";

interface ArenaLeagueHeaderProps {
  ranking: ArenaRankingState | null;
  loading?: boolean;
}

export function ArenaLeagueHeader({ ranking, loading }: ArenaLeagueHeaderProps) {
  const semLimite = RANQUEADA_SEM_LIMITE;

  if (loading) {
    return (
      <Card className="animate-pulse h-24 bg-surface-elevated">
        <span className="sr-only">Carregando</span>
      </Card>
    );
  }

  if (!ranking?.ativa) {
    return (
      <Card className="border-yellow-400/30 bg-yellow-400/5">
        <p className="text-sm text-muted text-center">
          Temporada da Arena em breve. Use o modo Treino para praticar!
        </p>
      </Card>
    );
  }

  const pontos = ranking.pontos_temporada ?? 0;
  const usadasHoje = ranking.partidas_hoje ?? 0;
  const cotaHoje = arenaCotaHoje(ranking);
  const contadorRodadas = formatArenaRodadasContador(usadasHoje, cotaHoje);
  const rodadasEsgotadas = arenaRodadasEsgotadas(usadasHoje, cotaHoje, semLimite);
  const posGlobal = ranking.posicao ?? null;
  const patente = getPatente(pontos, posGlobal);
  const isTop3 = patente.slug === "desafiante" || patente.slug === "lendario";
  const proxima = proximaPatente(patente);
  const falta = proxima ? Math.max(0, proxima.minPontos - pontos) : 0;
  const precisaTop3Desafiante =
    proxima?.slug === "desafiante" && pontos >= DESAFIANTE_MIN_PA && !isTop3;

  return (
    <Card
      className={`border ${patente.borderClass} ${patente.cardClass} ${patente.badgeClass}`}
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <PatenteBadge
            pontos={pontos}
            isTop3Global={posGlobal}
            size="md"
          />
          <div className="mt-2 empty:hidden">
            <BoostsAtivos />
          </div>
          {ranking.posicao != null && (
            <p className="text-sm text-muted mt-2">
              Posição global{" "}
              <span className="text-foreground font-bold">#{ranking.posicao}</span>
            </p>
          )}
          {precisaTop3Desafiante ? (
            <p className="text-xs text-muted mt-1">
              Entre no{" "}
              <span className="font-semibold text-accent">topo do ranking (3 vagas)</span>{" "}
              para Patente Desafiante
            </p>
          ) : proxima?.slug === "lendario" ? (
            <p className="text-xs text-muted mt-1">
              Seja o{" "}
              <span className="font-semibold text-accent">1º do ranking com 10.000 PA</span>{" "}
              para virar Lendário
              {falta > 0 ? " — faltam " + falta.toLocaleString("pt-BR") + " PA" : ""}
            </p>
          ) : (
            proxima &&
            falta > 0 && (
              <p className="text-xs text-muted mt-1">
                Faltam{" "}
                <span className="font-semibold text-accent">
                  {falta.toLocaleString("pt-BR")} pts
                </span>{" "}
                para Patente {proxima.nome}
              </p>
            )
          )}
        </div>
        <div className="text-right text-xs text-muted">
          <p className="font-medium text-foreground">Sua temporada</p>
          {ranking.partidas_hoje != null && (
            <p className="mt-1">
              {semLimite
                ? `${ranking.partidas_hoje} rodada${ranking.partidas_hoje === 1 ? "" : "s"} hoje · sem limite`
                : rodadasEsgotadas
                  ? `${contadorRodadas} hoje · volta à 0h`
                  : cotaHoje > 3
                    ? `${contadorRodadas} disponíveis`
                    : `${contadorRodadas} rodadas hoje · zera à 0h`}
            </p>
          )}
        </div>
      </div>
    </Card>
  );
}
