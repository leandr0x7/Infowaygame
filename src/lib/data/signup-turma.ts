/** Dias disponíveis no cadastro (sem domingo). */
export const DIAS_CADASTRO = ["Seg", "Ter", "Qua", "Qui", "Sex", "Sab"] as const;

/** Código universal de aluno — Informática (não pedir na tela). */
export const CODIGO_CADASTRO_ALUNO = "INFO2026";

/** Código legado de professor (ainda vale). */
export const CODIGO_CADASTRO_PROFESSOR = "PROF2026";

/** Código atual para cadastrar como professor. */
export const CODIGO_CADASTRO_PROFESSOR_ATUAL = "03prof";

export type DiaCadastro = (typeof DIAS_CADASTRO)[number];

/** Professores do formulário (não incluir VerifyProf / Maria). */
export const PROFESSORES_CADASTRO = [
  "Rayanne",
  "Hebert",
  "Lucas",
  "Leandro",
  "Luis",
  "Lailson",
  "Milton",
  "Makissuel",
  "Jonas",
  "Elielma",
] as const;

/** Nomes antigos/teste que não devem aparecer no select. */
export const PROFESSORES_CADASTRO_EXCLUIDOS = [
  "VerifyProf",
  "Maria",
  "Rayane",
  "Luiz",
] as const;

const HORARIOS_BASE = [
  "08:00",
  "09:00",
  "10:00",
  "11:00",
  "12:00",
  "13:00",
  "14:00",
  "15:00",
  "16:00",
  "17:00",
  "18:00",
] as const;

const HORARIO_NOITE = "19:30";

/** Horários de 1 em 1 hora (8h–18h) + noite 19:30 (exceto sábado). */
export function horariosParaDia(dia: string): string[] {
  const isSabado = dia.toLowerCase().startsWith("sab");
  if (isSabado) return [...HORARIOS_BASE];
  return [...HORARIOS_BASE, HORARIO_NOITE];
}

const HORARIO_LABELS: Record<string, string> = {
  "08:00": "08:00",
  "09:00": "09:00",
  "10:00": "10:00",
  "11:00": "11:00",
  "12:00": "12:00",
  "13:00": "13:00",
  "14:00": "14:00",
  "15:00": "15:00",
  "16:00": "16:00",
  "17:00": "17:00",
  "18:00": "18:00",
  "19:30": "19:30 (noite)",
  manha: "08:00",
  tarde: "14:00",
  noite: "19:30 (noite)",
};

/** Rótulo exibido no select de horário. */
export function labelHorarioCadastro(horario: string): string {
  return HORARIO_LABELS[horario] ?? horario;
}

/** @deprecated Preferir horariosParaDia(dia) */
export const TURNOS_CADASTRO = ["manha", "tarde", "noite"] as const;
