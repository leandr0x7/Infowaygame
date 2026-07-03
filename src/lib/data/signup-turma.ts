/** Dias disponíveis no cadastro (sem domingo). */
export const DIAS_CADASTRO = ["Seg", "Ter", "Qua", "Qui", "Sex", "Sab"] as const;

export type DiaCadastro = (typeof DIAS_CADASTRO)[number];

/** Professores disponíveis no formulário (união com turmas do banco no AuthForms). */
export const PROFESSORES_CADASTRO = [
  "Rayane",
  "Hebert",
  "Lucas",
  "Leandro",
  "Luiz",
  "Lailson",
  "Milton",
] as const;

/** Turnos de 2 horas: manhã e tarde (sábado só manhã). */
export function horariosParaDia(dia: string): string[] {
  const isSabado = dia.toLowerCase().startsWith("sab");
  if (isSabado) return ["08:00"];
  return ["08:00", "14:00"];
}

const HORARIO_LABELS: Record<string, string> = {
  "08:00": "Manhã — 08:00 às 10:00",
  "14:00": "Tarde — 14:00 às 16:00",
  manha: "Manhã — 08:00 às 10:00",
  tarde: "Tarde — 14:00 às 16:00",
};

/** Rótulo exibido no select de horário. */
export function labelHorarioCadastro(horario: string): string {
  return HORARIO_LABELS[horario] ?? `${horario} — turno de 2h`;
}

/** @deprecated Use horariosParaDia — mantido para compatibilidade temporária */
export const TURNOS_CADASTRO = ["manha", "tarde", "noite"] as const;
