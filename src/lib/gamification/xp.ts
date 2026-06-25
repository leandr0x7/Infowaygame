/** Espelha finalizar_arena no Postgres: 5 XP/acerto + 10 de bônus perfeito */
export function calcArenaXp(acertos: number, total: number): number {
  if (total <= 0) return 0;
  let xp = acertos * 5;
  if (acertos === total) xp += 10;
  return xp;
}

/** Regras puras de XP — espelham calcular_xp_quiz no Postgres */
export function calcXp(acertos: number, total: number, xpBase: number): number {
  if (total === 0) return 0;
  let xp = Math.round(xpBase * (acertos / total));
  if (acertos === total) xp += 10;
  return Math.max(xp, 1);
}

export function formatXp(xp: number): string {
  return xp.toLocaleString("pt-BR");
}
