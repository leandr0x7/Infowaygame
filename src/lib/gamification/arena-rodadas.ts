export const ARENA_RODADAS_POR_DIA = 3;

/** Desde 06/10/2026 a Ranqueada não tem limite diário (exceto Desafiante, ver ranqueadaSemLimite). */
export const RANQUEADA_SEM_LIMITE = true;

/** Desafiante: 20 rodadas/dia. O servidor manda a cota real; acima de 1000 = sem limite. */
export const COTA_DESAFIANTE = 20;

export function ranqueadaSemLimite(
  ranking: { partidas_cota_hoje?: number } | null | undefined
): boolean {
  const cota = ranking?.partidas_cota_hoje;
  return RANQUEADA_SEM_LIMITE && !(typeof cota === "number" && cota > 0 && cota < 1000);
}

export function arenaCotaHoje(
  ranking: { partidas_cota_hoje?: number } | null | undefined
): number {
  const cota = ranking?.partidas_cota_hoje;
  return typeof cota === "number" && cota > 0 ? cota : ARENA_RODADAS_POR_DIA;
}

export function arenaRodadasEsgotadas(
  usadas: number,
  cota: number,
  semLimite: boolean
): boolean {
  return !semLimite && usadas >= cota;
}

/** Todo dia: "0 de 3". Com saldo acumulado: "15 de 15". */
export function formatArenaRodadasContador(usadas: number, cota: number): string {
  if (cota > ARENA_RODADAS_POR_DIA) {
    return `${Math.max(0, cota - usadas)} de ${cota}`;
  }
  return `${usadas} de ${cota}`;
}
