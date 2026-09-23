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

/** Data local YYYY-MM-DD (alinhada ao app_hoje America/Sao_Paulo no browser BR). */
export function todayLocal(now = new Date()): string {
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function yesterdayLocal(now = new Date()): string {
  const d = new Date(now);
  d.setDate(d.getDate() - 1);
  return todayLocal(d);
}

function daysBetween(from: string, to: string): number {
  const a = new Date(from + "T12:00:00");
  const b = new Date(to + "T12:00:00");
  return Math.max(0, Math.round((b.getTime() - a.getTime()) / 86400000));
}

/** Piso do foguinho para professor e admin — na queda não desce disso. */
export const STAFF_OFENSIVA_PISO = 2;

export function isStaffOfensivaRole(role?: string | null): boolean {
  return role === "teacher" || role === "admin";
}

export function ofensivaPiso(role?: string | null): number {
  return isStaffOfensivaRole(role) ? STAFF_OFENSIVA_PISO : 0;
}

/** Jogou / contou ofensiva hoje? */
export function estudouHoje(ultimoDiaAtivo: string | null | undefined): boolean {
  if (!ultimoDiaAtivo) return false;
  return dateOnly(ultimoDiaAtivo) === todayLocal();
}

/** Dias consecutivos sem jogar (0 se jogou hoje). */
export function diasSemEntrar(
  ultimoDiaAtivo: string | null | undefined,
  now = new Date()
): number {
  const today = todayLocal(now);
  const ultimo = dateOnly(ultimoDiaAtivo);
  if (!ultimo) return 0;
  if (ultimo === today) return 0;
  return daysBetween(ultimo, today);
}

/**
 * Foguinho azul: só quando a ofensiva laranja já quebrou
 * (pelo menos 1 dia completo sem jogar → gap >= 2 desde ultimo_dia_ativo).
 * Usa o maior entre cálculo ao vivo e ultimo_gap_dias (após sincronizar_ofensiva).
 */
export function diasFolgaExibidos(
  ultimoDiaAtivo: string | null | undefined,
  ultimoGapDias = 0,
  now = new Date()
): number {
  const ausencia = diasSemEntrar(ultimoDiaAtivo, now);
  // gap 1 = jogou ontem, ainda pode salvar a ofensiva hoje → azul escondido
  if (ausencia < 2 && ultimoGapDias < 2) return 0;
  return Math.max(ausencia, ultimoGapDias);
}

/** Contagem exibida do foguinho laranja (só se a sequência ainda é válida). */
export function diasStreakAtivos(
  streak: {
    dias_consecutivos?: number;
    semanas_consecutivas?: number;
    ultimo_dia_ativo?: string | null;
  } | null,
  now = new Date(),
  role?: string | null
): number {
  const piso = ofensivaPiso(role);
  if (!streak) return piso;
  const dias =
    streak.dias_consecutivos != null && streak.dias_consecutivos > 0
      ? streak.dias_consecutivos
      : (streak.semanas_consecutivas ?? 0);
  if (dias <= 0) return piso;

  const ultimo = dateOnly(streak.ultimo_dia_ativo);
  if (!ultimo) return piso;
  const today = todayLocal(now);
  const yesterday = yesterdayLocal(now);
  // Sequência válida só se jogou hoje ou ontem
  if (ultimo !== today && ultimo !== yesterday) return piso;
  return Math.max(dias, piso);
}

/** Foguinho diário em risco: tem sequência mas não entrou hoje */
export function isDiaStreakAtRisk(
  diasConsecutivos: number,
  ultimoDiaAtivo: string | null | undefined,
  now = new Date(),
  role?: string | null
): boolean {
  const ativos = diasStreakAtivos(
    { dias_consecutivos: diasConsecutivos, ultimo_dia_ativo: ultimoDiaAtivo },
    now,
    role
  );
  if (ativos <= 0) return false;
  // Professor/admin no piso 2 não perdem o foguinho.
  if (ofensivaPiso(role) > 0 && ativos <= ofensivaPiso(role)) return false;
  return dateOnly(ultimoDiaAtivo) !== todayLocal(now);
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
 * Laranja = dias seguidos jogando (qualquer partida).
 * Azul = dias sem jogar — só aparece depois que a ofensiva quebrou; some ao jogar de novo.
 */
export function streakFlameState(
  diasConsecutivos: number,
  ultimoDiaAtivo: string | null | undefined,
  ultimoGapDias = 0,
  now = new Date(),
  role?: string | null
): {
  state: StreakFlameState;
  orangeScale: number;
  blueScale: number;
  diasSemEntrar: number;
  diasFolgaRegistro: number;
  message: string;
  showOrange: boolean;
  showBlue: boolean;
} {
  const piso = ofensivaPiso(role);
  const entrouHoje = estudouHoje(ultimoDiaAtivo);
  const orangeDays = diasStreakAtivos(
    {
      dias_consecutivos: diasConsecutivos,
      ultimo_dia_ativo: ultimoDiaAtivo,
    },
    now,
    role
  );
  const blueDays =
    piso > 0 ? 0 : diasFolgaExibidos(ultimoDiaAtivo, ultimoGapDias, now);
  const showOrange = orangeDays > 0;
  const showBlue = blueDays > 0 && !showOrange;

  if (!showOrange && !showBlue) {
    return {
      state: "inactive",
      orangeScale: 0.5,
      blueScale: 0.55,
      diasSemEntrar: 0,
      diasFolgaRegistro: 0,
      showOrange: false,
      showBlue: false,
      message: "Jogue qualquer partida hoje para acender a ofensiva!",
    };
  }

  const orangeScale = Math.min(1.35, 0.85 + orangeDays * 0.05);
  const blueScale = Math.min(1.35, 0.75 + blueDays * 0.08);

  if (showOrange && entrouHoje) {
    return {
      state: "active",
      orangeScale,
      blueScale: 0.45,
      diasSemEntrar: 0,
      diasFolgaRegistro: 0,
      showOrange: true,
      showBlue: false,
      message: `${orangeDays} ${orangeDays === 1 ? "dia" : "dias"} de ofensiva! Continue jogando todo dia.`,
    };
  }

  if (showOrange && !entrouHoje) {
    if (piso > 0 && orangeDays <= piso) {
      return {
        state: "active",
        orangeScale,
        blueScale: 0.45,
        diasSemEntrar: 0,
        diasFolgaRegistro: 0,
        showOrange: true,
        showBlue: false,
        message: `${orangeDays} ${orangeDays === 1 ? "dia" : "dias"} de ofensiva! Continue jogando todo dia.`,
      };
    }
    return {
      state: "at_risk",
      orangeScale: orangeScale * 0.85,
      blueScale: 0.45,
      diasSemEntrar: 0,
      diasFolgaRegistro: 0,
      showOrange: true,
      showBlue: false,
      message: `Jogue hoje para manter ${orangeDays} ${orangeDays === 1 ? "dia" : "dias"} de ofensiva!`,
    };
  }

  return {
    state: "at_risk",
    orangeScale: 0.5,
    blueScale,
    diasSemEntrar: blueDays,
    diasFolgaRegistro: blueDays,
    showOrange: false,
    showBlue: true,
    message: `${blueDays} ${blueDays === 1 ? "dia" : "dias"} sem jogar. Jogue para reacender a ofensiva!`,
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
