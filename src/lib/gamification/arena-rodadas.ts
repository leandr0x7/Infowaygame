export const ARENA_RODADAS_POR_DIA = 3;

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
