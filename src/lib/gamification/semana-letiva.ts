/** Início do ano letivo 2026 para liberação semanal das atividades */
const ANO_LETIVO_INICIO = new Date("2026-02-02T00:00:00");

const MS_POR_SEMANA = 7 * 24 * 60 * 60 * 1000;

/** Semana letiva atual (1-based), limitada ao intervalo do currículo */
export function getSemanaLetivaAtual(maxSemanas = 20): number {
  const diff = Math.floor(
    (Date.now() - ANO_LETIVO_INICIO.getTime()) / MS_POR_SEMANA
  );
  return Math.max(1, Math.min(maxSemanas, diff + 1));
}

export function semanaEstaDisponivel(
  semana: number,
  semanaAtual = getSemanaLetivaAtual()
): boolean {
  return semana <= semanaAtual;
}

export function labelSemana(semana: number): string {
  return `Semana ${semana}`;
}
