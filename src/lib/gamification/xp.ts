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

/** XP para subir 1 nível. Nível 1 começa em 0. */
export const XP_POR_NIVEL = 100;

/** Nível da conta. Sobe 1 a cada `XP_POR_NIVEL`. */
export function nivelConta(xp: number): number {
  return 1 + Math.floor(Math.max(0, xp) / XP_POR_NIVEL);
}

/** XP já feito neste nível e quanto falta para o próximo. */
export function progressoNivel(xp: number) {
  const safe = Math.max(0, xp);
  const atual = safe % XP_POR_NIVEL;
  const nivel = 1 + Math.floor(safe / XP_POR_NIVEL);
  return {
    nivel,
    atual,
    meta: XP_POR_NIVEL,
    falta: XP_POR_NIVEL - atual,
    proximo: nivel + 1,
  };
}
