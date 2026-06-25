/**
 * Normaliza campos de turma para comparação flexível (trim, lowercase, sem acentos).
 */
export function normalizeTurmaField(s: string): string {
  return s
    .trim()
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
}
