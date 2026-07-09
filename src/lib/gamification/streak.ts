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

function dateOnly(iso: string | null | undefined): string {
  return iso?.slice(0, 10) ?? "";
}

function daysBetween(from: string, to: string): number {
  const a = new Date(from + "T12:00:00");
  const b = new Date(to + "T12:00:00");
  return Math.max(0, Math.round((b.getTime() - a.getTime()) / 86400000));
}

/** Entrou no app hoje? (ultimo_dia_ativo atualizado via touch_last_seen) */
export function estudouHoje(ultimoDiaAtivo: string | null | undefined): boolean {
  if (!ultimoDiaAtivo) return false;
  const today = new Date().toISOString().slice(0, 10);
  return dateOnly(ultimoDiaAtivo) === today;
}

/** Dias consecutivos sem entrar no app (0 se entrou hoje). */
export function diasSemEntrar(
  ultimoDiaAtivo: string | null | undefined,
  now = new Date()
): number {
  const today = now.toISOString().slice(0, 10);
  const ultimo = dateOnly(ultimoDiaAtivo);
  if (!ultimo) return 0;
  if (ultimo === today) return 0;
  return daysBetween(ultimo, today);
}

/**
 * Contagem exibida no foguinho azul.
 * - Ausência atual: dias sem entrar (cresce ao longo do gap).
 * - Retornou hoje: último gap registrado (persiste como histórico vs. ofensiva laranja).
 */
export function diasFolgaExibidos(
  ultimoDiaAtivo: string | null | undefined,
  ultimoGapDias = 0,
  now = new Date()
): number {
  const ausenciaAtual = diasSemEntrar(ultimoDiaAtivo, now);
  if (ausenciaAtual > 0) return ausenciaAtual;
  if (estudouHoje(ultimoDiaAtivo) && ultimoGapDias > 0) return ultimoGapDias;
  return 0;
}

/** Contagem exibida do foguinho laranja (dias consecutivos com entrada). */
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

/** Foguinho diário em risco: tem sequência mas não entrou hoje */
export function isDiaStreakAtRisk(
  diasConsecutivos: number,
  ultimoDiaAtivo: string | null | undefined,
  now = new Date()
): boolean {
  if (diasConsecutivos <= 0) return false;
  const today = now.toISOString().slice(0, 10);
  return dateOnly(ultimoDiaAtivo) !== today;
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

/**
 * Laranja = dias consecutivos com entrada no app.
 * Azul = dias sem entrar (cresce quando o aluno falta).
 */
export function streakFlameState(
  diasConsecutivos: number,
  ultimoDiaAtivo: string | null | undefined,
  ultimoGapDias = 0,
  now = new Date()
): {
  state: StreakFlameState;
  orangeScale: number;
  blueScale: number;
  diasSemEntrar: number;
  diasFolgaRegistro: number;
  message: string;
} {
  const entrouHoje = estudouHoje(ultimoDiaAtivo);
  const ausenciaAtual = diasSemEntrar(ultimoDiaAtivo, now);
  const folgaExibida = diasFolgaExibidos(ultimoDiaAtivo, ultimoGapDias, now);
  const registroFolga = entrouHoje && ausenciaAtual === 0 && folgaExibida > 0;

  if (diasConsecutivos <= 0 && folgaExibida === 0) {
    return {
      state: "inactive",
      orangeScale: 0.5,
      blueScale: 0.55,
      diasSemEntrar: 0,
      diasFolgaRegistro: 0,
      message: "Entre no app hoje para acender sua ofensiva!",
    };
  }

  const orangeScale = Math.min(
    1.35,
    diasConsecutivos > 0 ? 0.85 + diasConsecutivos * 0.05 : 0.5
  );
  const blueScale =
    folgaExibida > 0
      ? Math.min(1.35, 0.75 + folgaExibida * 0.08)
      : Math.max(0.45, 0.65 - diasConsecutivos * 0.02);

  if (diasConsecutivos > 0 && entrouHoje) {
    return {
      state: "active",
      orangeScale,
      blueScale,
      diasSemEntrar: folgaExibida,
      diasFolgaRegistro: registroFolga ? folgaExibida : 0,
      message: registroFolga
        ? `${diasConsecutivos} ${diasConsecutivos === 1 ? "dia" : "dias"} de ofensiva! Última folga: ${folgaExibida} ${folgaExibida === 1 ? "dia" : "dias"}.`
        : `${diasConsecutivos} ${diasConsecutivos === 1 ? "dia" : "dias"} de ofensiva! Continue entrando todo dia.`,
    };
  }

  if (diasConsecutivos > 0 && !entrouHoje) {
    const hour = now.getHours();
    const urgency = Math.min(1, hour / 22);
    return {
      state: "at_risk",
      orangeScale: orangeScale * 0.85,
      blueScale: Math.min(1.35, blueScale + urgency * 0.15),
      diasSemEntrar: folgaExibida,
      diasFolgaRegistro: 0,
      message:
        ausenciaAtual > 0
          ? `${ausenciaAtual} ${ausenciaAtual === 1 ? "dia" : "dias"} sem entrar. Entre hoje para manter ${diasConsecutivos} ${diasConsecutivos === 1 ? "dia" : "dias"} de ofensiva!`
          : `Entre hoje para manter ${diasConsecutivos} ${diasConsecutivos === 1 ? "dia" : "dias"} de ofensiva!`,
    };
  }

  return {
    state: folgaExibida > 0 ? "at_risk" : "inactive",
    orangeScale: 0.5,
    blueScale,
    diasSemEntrar: folgaExibida,
    diasFolgaRegistro: registroFolga ? folgaExibida : 0,
    message:
      ausenciaAtual > 0
        ? `${ausenciaAtual} ${ausenciaAtual === 1 ? "dia" : "dias"} sem entrar no app.`
        : registroFolga
          ? `Última folga: ${folgaExibida} ${folgaExibida === 1 ? "dia" : "dias"}. Ofensiva em dia!`
          : "Entre no app para iniciar sua ofensiva!",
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

/** @deprecated use orangeScale from streakFlameState */
export function blueScaleFromState(state: ReturnType<typeof streakFlameState>) {
  return state.blueScale;
}

export function orangeScaleFromState(state: ReturnType<typeof streakFlameState>) {
  return state.orangeScale;
}
