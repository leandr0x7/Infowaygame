"use client";

import { BoostsAtivos } from "@/components/arena/BoostsAtivos";
import { Gamepad2 } from "@/lib/icons/game";
import { ArteArenaTopo } from "@/components/arena/ArenaArte";
import { PatenteIcon } from "@/components/gamification/PatenteIcon";
import { PatenteTrigger } from "@/components/gamification/PatenteTrigger";
import { getPatente, proximaPatente, DESAFIANTE_MIN_PA } from "@/lib/gamification/patentes";
import type { ArenaRankingState } from "@/hooks/useArenaRanking";
import {
  arenaCotaHoje,
  arenaRodadasEsgotadas,
  formatArenaRodadasContador,
  ranqueadaSemLimite,
} from "@/lib/gamification/arena-rodadas";

interface ArenaLeagueHeaderProps {
  ranking: ArenaRankingState | null;
  loading?: boolean;
}

function formatDataCurta(iso: string) {
  const d = iso.slice(0, 10);
  const [y, m, day] = d.split("-").map(Number);
  if (!y || !m || !day) return iso;
  return `${String(day).padStart(2, "0")}/${String(m).padStart(2, "0")}`;
}

/** Topo da Arena: cartão do jogador com a patente em destaque, PA e barra até a próxima patente. */
export function ArenaLeagueHeader({ ranking, loading }: ArenaLeagueHeaderProps) {
  const semLimite = ranqueadaSemLimite(ranking);

  if (loading) {
    return <div className="h-48 animate-pulse rounded-3xl bg-surface-elevated" aria-label="Carregando" />;
  }

  if (!ranking?.ativa) {
    return (
      <div className="relative overflow-hidden rounded-3xl border-2 border-yellow-400/40 p-5 text-center">
        <ArteArenaTopo rgb="250, 204, 21" />
        <p className="font-game texto-jogo relative text-3xl uppercase italic text-white">Arena</p>
        <p className="relative mt-1 text-sm text-white/80">Temporada em breve. Use o modo Treino para praticar!</p>
      </div>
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
  const precisaTop3Desafiante = proxima?.slug === "desafiante" && pontos >= DESAFIANTE_MIN_PA && !isTop3;
  const faixa = proxima ? Math.max(1, proxima.minPontos - patente.minPontos) : 1;
  const progresso = proxima ? Math.min(1, Math.max(0, (pontos - patente.minPontos) / faixa)) : 1;
  const rgb = patente.glowRgb;

  const dica = precisaTop3Desafiante
    ? "Entre no topo do ranking (3 vagas) para Desafiante"
    : proxima?.slug === "lendario"
      ? `Seja o 1º com 10.000 PA para virar Lendário${falta > 0 ? ` · faltam ${falta.toLocaleString("pt-BR")}` : ""}`
      : proxima && falta > 0
        ? `Faltam ${falta.toLocaleString("pt-BR")} PA para ${proxima.nome}`
        : !proxima
          ? "Patente máxima!"
          : null;

  const rodadas =
    ranking.partidas_hoje == null
      ? null
      : semLimite
        ? `${ranking.partidas_hoje} rodada${ranking.partidas_hoje === 1 ? "" : "s"} hoje`
        : rodadasEsgotadas
          ? `${contadorRodadas} · volta à 0h`
          : `${contadorRodadas} rodadas hoje`;

  return (
    <div
      className="relative overflow-hidden rounded-3xl border-2 text-white"
      style={{ borderColor: `rgba(${rgb},0.7)`, boxShadow: `0 12px 32px -12px rgba(${rgb},0.75)` }}
    >
      <ArteArenaTopo rgb={rgb} />

      <div className="relative space-y-3 p-4">
        <div className="flex items-center justify-between gap-2">
          <p className="font-game texto-jogo text-3xl uppercase italic leading-none">Arena</p>
          {posGlobal != null && (
            <span
              className="font-game rounded-xl px-3 py-1 text-lg leading-none text-white"
              style={{ background: `linear-gradient(180deg, rgba(${rgb},0.9), rgba(${rgb},0.45))`, boxShadow: `0 0 14px rgba(${rgb},0.6)` }}
            >
              #{posGlobal}
              <span className="ml-1 font-sans text-[9px] font-black uppercase tracking-widest opacity-80">global</span>
            </span>
          )}
        </div>

        {ranking.temporada && (
          <p className="text-[11px] font-semibold text-white/75">
            Temporada {formatDataCurta(ranking.temporada.inicio)} – {formatDataCurta(ranking.temporada.fim)}
            {ranking.temporada.dias_restantes != null && (
              <span className="text-white/55">
                {" "}
                ·{" "}
                {ranking.temporada.dias_restantes === 0
                  ? "encerra hoje"
                  : ranking.temporada.dias_restantes === 1
                    ? "1 dia restante"
                    : `${ranking.temporada.dias_restantes} dias restantes`}
              </span>
            )}
          </p>
        )}

        <div className="flex items-center gap-4">
          {/* Emblema da patente em um pedestal de luz */}
          <PatenteTrigger patente={patente} pontosAtuais={pontos} className="relative shrink-0">
            <span
              className="absolute bottom-0 left-1/2 h-4 w-24 -translate-x-1/2 rounded-[50%] blur-md"
              style={{ background: `rgba(${rgb},0.75)` }}
              aria-hidden
            />
            <span className="arena-flutua relative block" style={{ filter: `drop-shadow(0 0 14px rgba(${rgb},0.85))` }}>
              <PatenteIcon patente={patente} size="xl" />
            </span>
          </PatenteTrigger>

          <div className="min-w-0 flex-1 space-y-1.5">
            <p className="text-[10px] font-black uppercase tracking-[0.2em] text-white/60">Sua patente</p>
            <p className="font-game texto-jogo truncate text-2xl leading-none" style={{ color: `rgb(${rgb})` }}>
              {patente.nome}
            </p>
            <p className="font-game text-xl leading-none tabular-nums">
              {pontos.toLocaleString("pt-BR")} <span className="text-sm text-white/70">PA</span>
            </p>
            {/* Barra até a próxima patente */}
            <div className="flex items-center gap-2 pt-0.5">
              <div className="relative h-3 flex-1 overflow-hidden rounded-full bg-black/50 ring-1 ring-white/15">
                <div
                  className="h-full rounded-full"
                  style={{
                    width: `${Math.round(progresso * 100)}%`,
                    background: `linear-gradient(90deg, rgba(${rgb},0.7), rgb(${rgb}))`,
                    boxShadow: `0 0 10px rgba(${rgb},0.9)`,
                  }}
                />
                <div
                  className="pointer-events-none absolute inset-0 opacity-50"
                  style={{
                    background: "linear-gradient(105deg, transparent 40%, rgba(255,255,255,0.5) 50%, transparent 60%)",
                    backgroundSize: "200% 100%",
                    animation: "arena-shimmer 2.4s ease-in-out infinite",
                  }}
                />
              </div>
              {proxima && <PatenteIcon patente={proxima} size="md" className="opacity-80" />}
            </div>
            {dica && <p className="text-[11px] font-semibold text-white/75">{dica}</p>}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-1.5 empty:hidden">
          {rodadas && (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-black/45 px-2.5 py-1 text-[11px] font-bold text-white/85 ring-1 ring-white/10">
              <Gamepad2 size={13} />
              {rodadas}
            </span>
          )}
          <BoostsAtivos />
        </div>
      </div>
    </div>
  );
}
