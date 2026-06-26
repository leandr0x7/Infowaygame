/** Dias da semana no cadastro (sábado → sábado). */
export const DIAS_CADASTRO = [
  "Sab",
  "Dom",
  "Seg",
  "Ter",
  "Qua",
  "Qui",
  "Sex",
] as const;

export const TURNOS_CADASTRO = ["manha", "tarde", "noite"] as const;

export type TurnoCadastro = (typeof TURNOS_CADASTRO)[number];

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

/** Rótulo de horário exibido no cadastro. */
export function labelHorarioCadastro(turno: string, dia?: string): string {
  const isSabado = dia?.toLowerCase().startsWith("sab");
  switch (turno) {
    case "manha":
      return isSabado ? "08:00 (Manhã)" : "Manhã";
    case "tarde":
      return "Tarde";
    case "noite":
      return isSabado ? "Noite" : "19:30 (Noite)";
    default:
      return turno;
  }
}
