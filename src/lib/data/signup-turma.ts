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

/** Gera slots de 30 min: dias úteis até 19:30, sábado até 13:00. */
export function horariosParaDia(dia: string): string[] {
  const isSabado = dia.toLowerCase().startsWith("sab");
  const inicioMin = 8 * 60;
  const fimMin = isSabado ? 13 * 60 : 19 * 60 + 30;
  const slots: string[] = [];

  for (let m = inicioMin; m <= fimMin; m += 30) {
    const h = Math.floor(m / 60);
    const min = m % 60;
    slots.push(
      `${String(h).padStart(2, "0")}:${String(min).padStart(2, "0")}`
    );
  }

  return slots;
}

/** Rótulo exibido no select de horário. */
export function labelHorarioCadastro(horario: string): string {
  return `${horario} — início da aula`;
}

/** @deprecated Use horariosParaDia — mantido para compatibilidade temporária */
export const TURNOS_CADASTRO = ["manha", "tarde", "noite"] as const;
