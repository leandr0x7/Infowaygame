/** Módulo IPD «Redes» — só na Competição (última questão), fora do Aprender/Treino/Duelo. */
export const IPD_REDES_MODULO_ID =
  "a2a2a2a2-0000-4000-8000-000000000104";

export const IPD_REDES_QUIZ_IDS = [
  "a4a4a4a4-0000-4000-8000-000000000212",
  "a4a4a4a4-0000-4000-8000-000000000213",
  "a4a4a4a4-0000-4000-8000-000000000214",
  "a4a4a4a4-0000-4000-8000-000000000215",
  "a4a4a4a4-0000-4000-8000-000000000216",
] as const;

export function isIpdRedesModulo(moduloId: string): boolean {
  return moduloId === IPD_REDES_MODULO_ID;
}
