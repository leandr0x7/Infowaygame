import type { Dificuldade, QuestaoTipo } from "@/types/database";

/**
 * Tempo máximo por dificuldade (cronômetro Arena).
 * Espelha `arena_tempo_max_seg` no Postgres — base 25s; difícil 30s.
 * Ordenação de blocos usa 32s via `arenaTempoMaxSeg`.
 */
export const ARENA_TEMPO_MAX: Record<Dificuldade, number> = {
  basico: 25,
  intermediario: 25,
  avancado: 30,
};

/** Tempo extra para ordenação de blocos / checkbox multi-seleção. */
export const ARENA_TEMPO_ORDENACAO_BLOCOS = 32;
export const ARENA_TEMPO_MULTIPLA_SELECAO = 32;

/** Espelha `arena_tempo_max_seg(dificuldade, tipo)` no Postgres. */
export function arenaTempoMaxSeg(
  dificuldade: Dificuldade,
  tipo?: QuestaoTipo | string | null
): number {
  if (tipo === "ordenacao_blocos") return ARENA_TEMPO_ORDENACAO_BLOCOS;
  if (tipo === "multipla_selecao") return ARENA_TEMPO_MULTIPLA_SELECAO;
  return ARENA_TEMPO_MAX[dificuldade] ?? 25;
}

/** Pontos por acerto conforme dificuldade cadastrada. */
export const ARENA_ACERTO: Record<Dificuldade, number> = {
  basico: 2,
  intermediario: 3,
  avancado: 5,
};

/** Penalidade por erro ou timeout (fácil mais severo; difícil mais leve). */
export const ARENA_ERRO: Record<Dificuldade, number> = {
  basico: -3,
  intermediario: -2,
  avancado: -1,
};

/** Base de acerto só no duelo (amigos / sala) — maior que a Competição. */
export const DUELO_ACERTO_BASE: Record<Dificuldade, number> = {
  basico: 8,
  intermediario: 12,
  avancado: 18,
};

/** Penalidade de erro/timeout no duelo. */
export const DUELO_ERRO: Record<Dificuldade, number> = {
  basico: -4,
  intermediario: -3,
  avancado: -2,
};

/** Bônus máximo por velocidade no duelo (espelha arena_calc_pontos_duelo). */
export const DUELO_BONUS_TEMPO_MAX = 6;

/** Bônus único ao gabaritar 8/8 na Competição. */
export const ARENA_BONUS_GABARITO = 3;

/** Espelha arena_calc_pontos no Postgres (preview local — Competição). */
export function calcArenaPontos(
  dificuldade: Dificuldade,
  correta: boolean
): number {
  return correta
    ? (ARENA_ACERTO[dificuldade] ?? 2)
    : (ARENA_ERRO[dificuldade] ?? -3);
}

/**
 * Espelha arena_calc_pontos_duelo — base + bônus por tempo restante.
 * Sem tempo informado, retorna o máximo possível no acerto (preview "até X pts").
 */
export function calcDueloPontos(
  dificuldade: Dificuldade,
  correta: boolean,
  opts?: { tempoMs?: number; tempoMaxSeg?: number }
): number {
  if (!correta) return DUELO_ERRO[dificuldade] ?? -4;

  const base = DUELO_ACERTO_BASE[dificuldade] ?? 8;
  const maxSeg = Math.max(opts?.tempoMaxSeg ?? ARENA_TEMPO_MAX[dificuldade] ?? 25, 1);
  const maxMs = maxSeg * 1000;

  if (opts?.tempoMs == null) {
    return base + DUELO_BONUS_TEMPO_MAX;
  }

  const t = Math.min(Math.max(opts.tempoMs, 0), maxMs);
  const bonus = Math.floor(((maxMs - t) / maxMs) * DUELO_BONUS_TEMPO_MAX);
  return base + bonus;
}

export const LIGA_CORES: Record<string, string> = {
  pedra: "text-stone-400",
  bronze: "text-amber-700",
  prata: "text-slate-300",
  ouro: "text-yellow-400",
  platina: "text-cyan-300",
  diamante: "text-violet-300",
};
