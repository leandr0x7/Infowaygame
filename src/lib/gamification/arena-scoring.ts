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

/** Tempo extra para ordenação de blocos (mais interação). */
export const ARENA_TEMPO_ORDENACAO_BLOCOS = 32;

/** Espelha `arena_tempo_max_seg(dificuldade, tipo)` no Postgres. */
export function arenaTempoMaxSeg(
  dificuldade: Dificuldade,
  tipo?: QuestaoTipo | string | null
): number {
  if (tipo === "ordenacao_blocos") return ARENA_TEMPO_ORDENACAO_BLOCOS;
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

/** Bônus único ao gabaritar 8/8 na Competição. */
export const ARENA_BONUS_GABARITO = 3;

/** Espelha arena_calc_pontos no Postgres (preview local). */
export function calcArenaPontos(
  dificuldade: Dificuldade,
  correta: boolean
): number {
  return correta
    ? (ARENA_ACERTO[dificuldade] ?? 2)
    : (ARENA_ERRO[dificuldade] ?? -3);
}

export const LIGA_CORES: Record<string, string> = {
  pedra: "text-stone-400",
  bronze: "text-amber-700",
  prata: "text-slate-300",
  ouro: "text-yellow-400",
  platina: "text-cyan-300",
  diamante: "text-violet-300",
};
