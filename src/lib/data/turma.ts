import type { Profile, Turma } from "@/types/database";
import { normalizeTurmaField } from "@/lib/data/normalizeTurma";

export { normalizeTurmaField } from "@/lib/data/normalizeTurma";

const TURNO_LABEL: Record<string, string> = {
  manha: "Manhã",
  tarde: "Tarde",
  noite: "Noite",
};

/**
 * Identificação curta da turma, ex.: "Informática · Seg · Noite · Professor Leandro".
 * Ignora campos ausentes para nunca quebrar a UI.
 */
export function formatTurma(turma: Partial<Turma> | null | undefined): string {
  if (!turma) return "";
  const partes: string[] = [];
  if (turma.curso) partes.push(turma.curso);
  if (turma.dia_semana) partes.push(turma.dia_semana);
  if (turma.turno) {
    const t = turma.turno.trim();
    partes.push(/^\d{1,2}:\d{2}$/.test(t) ? t : (TURNO_LABEL[t] ?? t));
  }
  if (turma.professor_nome) partes.push(`Professor ${turma.professor_nome}`);
  if (partes.length === 0) return turma.nome ?? "";
  return partes.join(" · ");
}

const TURNO_LABEL_SHORT: Record<string, string> = {
  manha: "Manhã",
  tarde: "Tarde",
  noite: "Noite",
};

/** Encontra turma por professor + dia + turno com comparação normalizada. */
export function findTurmaByFields(
  turmas: Turma[],
  professor: string,
  dia: string,
  turno: string
): Turma | null {
  const np = normalizeTurmaField(professor);
  const nd = normalizeTurmaField(dia);
  const nt = normalizeTurmaField(turno);
  return (
    turmas.find(
      (t) =>
        normalizeTurmaField(t.professor_nome ?? "") === np &&
        normalizeTurmaField(t.dia_semana ?? "") === nd &&
        normalizeTurmaField(t.turno ?? "") === nt
    ) ?? null
  );
}

/** Lista única de professores (deduplicada por valor normalizado). */
export function uniqueProfessores(turmas: Turma[]): string[] {
  const seen = new Set<string>();
  const result: string[] = [];
  for (const t of turmas) {
    const name = t.professor_nome;
    if (!name) continue;
    const key = normalizeTurmaField(name);
    if (seen.has(key)) continue;
    seen.add(key);
    result.push(name);
  }
  return result.sort((a, b) => a.localeCompare(b, "pt-BR"));
}

export function formatTurno(turno: string | null | undefined): string {
  if (!turno) return "";
  if (/^\d{1,2}:\d{2}$/.test(turno.trim())) return turno.trim();
  return TURNO_LABEL_SHORT[turno] ?? turno;
}

export interface TurmaDisplayInfo {
  curso: string;
  turmaLabel: string;
  dia: string;
  turno: string;
  professor: string;
}

/** Monta dados de exibição a partir do perfil e turma vinculada. */
export function buildTurmaDisplayInfo(
  profile: Profile,
  turma: Turma | null
): TurmaDisplayInfo {
  const curso = profile.curso ?? turma?.curso ?? "";
  const dia = profile.dia_semana ?? turma?.dia_semana ?? "";
  const turno = formatTurno(profile.turno ?? turma?.turno);
  const professor = profile.professor_nome ?? turma?.professor_nome ?? "";
  const turmaLabel = formatTurma(turma ?? profile);
  return { curso, turmaLabel, dia, turno, professor };
}
