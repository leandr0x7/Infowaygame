"use client";

import { CalendarDays } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { PatenteBadge } from "@/components/gamification/PatenteBadge";
import { getPatente, proximaPatente } from "@/lib/gamification/patentes";
import type { ArenaRankingState } from "@/hooks/useArenaRanking";

interface ArenaLeagueHeaderProps {
  ranking: ArenaRankingState | null;
  loading?: boolean;
}

export function ArenaLeagueHeader({ ranking, loading }: ArenaLeagueHeaderProps) {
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
  const patente = getPatente(pontos, ranking.is_top3_global);
  const proxima = proximaPatente(patente);
  const falta = proxima ? proxima.minPontos - pontos : 0;

  return (
    <Card
      className={`border ${patente.borderClass} ${patente.cardClass} ${patente.badgeClass}`}
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <PatenteBadge
            pontos={pontos}
            isTop3Global={ranking.is_top3_global}
            size="md"
          />
          {ranking.posicao != null && (
            <p className="text-sm text-muted mt-2">
              Posição no grupo{" "}
              <span className="text-foreground font-bold">#{ranking.posicao}</span>
              {ranking.posicao_global != null && (
                <>
                  {" · "}
                  Global{" "}
                  <span className="text-foreground font-bold">
                    #{ranking.posicao_global}
                  </span>
                </>
              )}
            </p>
          )}
          {proxima && falta > 0 && (
            <p className="text-xs text-muted mt-1">
              Faltam{" "}
              <span className="text-accent font-semibold">
                {falta.toLocaleString("pt-BR")} PA
              </span>{" "}
              para Patente {proxima.nome}
            </p>
          )}
        </div>
        <div className="text-right text-xs text-muted">
          <div className="flex items-center justify-end gap-1">
            <CalendarDays size={14} />
            {ranking.temporada?.dias_restantes ?? 0}d restantes
          </div>
          <p className="mt-1">{ranking.temporada?.slug}</p>
          {ranking.partidas_restantes_hoje != null && (
            <p className="mt-1">
              {ranking.partidas_restantes_hoje}/5 rodadas hoje
            </p>
          )}
        </div>
      </div>
    </Card>
  );
}
