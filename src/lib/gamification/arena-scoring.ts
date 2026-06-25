import type { Dificuldade } from "@/types/database";

export const ARENA_TEMPO_MAX: Record<Dificuldade, number> = {
  basico: 20,
  intermediario: 25,
  avancado: 30,
};

export const ARENA_BASE: Record<Dificuldade, number> = {
  basico: 80,
  intermediario: 100,
  avancado: 120,
};

export const ARENA_MULT: Record<Dificuldade, number> = {
  basico: 2,
  intermediario: 3,
  avancado: 4,
};

/** Espelha arena_calc_pontos no Postgres (preview local) */
export function calcArenaPontos(
  dificuldade: Dificuldade,
  tempoMs: number,
  correta: boolean
): number {
  if (!correta) return 0;
  const maxSeg = ARENA_TEMPO_MAX[dificuldade] ?? 20;
  const segRestantes = Math.max(
    0,
    maxSeg - Math.ceil(tempoMs / 1000)
  );
  const base = ARENA_BASE[dificuldade] ?? 80;
  const mult = ARENA_MULT[dificuldade] ?? 2;
  return base + Math.floor(segRestantes * mult);
}

export const LIGA_CORES: Record<string, string> = {
  pedra: "text-stone-400",
  bronze: "text-amber-700",
  prata: "text-slate-300",
  ouro: "text-yellow-400",
  platina: "text-cyan-300",
  diamante: "text-violet-300",
};
