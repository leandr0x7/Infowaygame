/** Semana ISO como YYYY-Www (espelha iso_week_label no Postgres) */
export function isoWeekLabel(date = new Date()): string {
  const d = new Date(date);
  d.setHours(0, 0, 0, 0);
  d.setDate(d.getDate() + 3 - ((d.getDay() + 6) % 7));
  const week1 = new Date(d.getFullYear(), 0, 4);
  const weekNum =
    1 +
    Math.round(
      ((d.getTime() - week1.getTime()) / 86400000 -
        3 +
        ((week1.getDay() + 6) % 7)) /
        7
    );
  return `${d.getFullYear()}-W${String(weekNum).padStart(2, "0")}`;
}

/** Ofensiva diária: estudou hoje? */
export function estudouHoje(ultimoDiaAtivo: string | null | undefined): boolean {
  if (!ultimoDiaAtivo) return false;
  const today = new Date().toISOString().slice(0, 10);
  return ultimoDiaAtivo.slice(0, 10) === today;
}

/** Contagem exibida do foguinho (prioriza dias). */
export function diasStreakAtivos(
  streak: {
    dias_consecutivos?: number;
    semanas_consecutivas?: number;
  } | null
): number {
  if (!streak) return 0;
  if (streak.dias_consecutivos != null && streak.dias_consecutivos > 0) {
    return streak.dias_consecutivos;
  }
  return streak.semanas_consecutivas ?? 0;
}

/** Foguinho diário em risco: tem sequência mas não estudou hoje */
export function isDiaStreakAtRisk(
  diasConsecutivos: number,
  ultimoDiaAtivo: string | null | undefined,
  now = new Date()
): boolean {
  if (diasConsecutivos <= 0) return false;
  const today = now.toISOString().slice(0, 10);
  return (ultimoDiaAtivo?.slice(0, 10) ?? "") !== today;
}

/** Returns true when user has an active streak but hasn't studied this week and it's Fri–Sun */
export function isStreakAtRisk(
  semanasConsecutivas: number,
  ultimaSemanaAtiva: string | null,
  now = new Date()
): boolean {
  if (semanasConsecutivas <= 0) return false;
  const atual = isoWeekLabel(now);
  if (ultimaSemanaAtiva === atual) return false;
  const day = now.getDay();
  return day === 0 || day >= 5;
}

export type StreakFlameState = "active" | "at_risk" | "inactive";

/** Estado visual dos dois foguinhos (azul = sequência, laranja = dia em risco). */
export function streakFlameState(
  diasConsecutivos: number,
  ultimoDiaAtivo: string | null | undefined,
  now = new Date()
): {
  state: StreakFlameState;
  blueScale: number;
  orangeScale: number;
  message: string;
} {
  if (diasConsecutivos <= 0) {
    return {
      state: "inactive",
      blueScale: 0.6,
      orangeScale: 0.5,
      message: "Estude hoje para acender sua ofensiva!",
    };
  }

  const studiedToday = estudouHoje(ultimoDiaAtivo);
  const blueScale = Math.min(1.35, 0.85 + diasConsecutivos * 0.05);

  if (studiedToday) {
    return {
      state: "active",
      blueScale,
      orangeScale: Math.max(0.45, 0.75 - diasConsecutivos * 0.02),
      message: `${diasConsecutivos} ${diasConsecutivos === 1 ? "dia" : "dias"} de ofensiva! Continue assim.`,
    };
  }

  const hour = now.getHours();
  const urgency = Math.min(1, hour / 22);
  return {
    state: "at_risk",
    blueScale: blueScale * 0.9,
    orangeScale: Math.min(1.25, 0.7 + urgency * 0.45),
    message: `Seu foguinho apaga hoje! Complete uma lição para manter ${diasConsecutivos} ${diasConsecutivos === 1 ? "dia" : "dias"}.`,
  };
}

/** Preview client-side do próximo streak após atividade na semana */
export function previewStreakUpdate(
  semanasConsecutivas: number,
  ultimaSemanaAtiva: string | null,
  now = new Date()
): number {
  const atual = isoWeekLabel(now);
  if (ultimaSemanaAtiva === atual) return semanasConsecutivas;

  const anterior = isoWeekLabel(new Date(now.getTime() - 7 * 86400000));
  if (ultimaSemanaAtiva === anterior) return semanasConsecutivas + 1;
  return 1;
}
