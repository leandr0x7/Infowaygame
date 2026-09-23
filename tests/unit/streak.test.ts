import { describe, expect, it } from "vitest";
import {
  diasStreakAtivos,
  isDiaStreakAtRisk,
  streakFlameState,
} from "@/lib/gamification/streak";

function atNoon(offsetDays = 0): Date {
  const d = new Date();
  d.setHours(12, 0, 0, 0);
  d.setDate(d.getDate() + offsetDays);
  return d;
}

function ymd(offsetDays = 0): string {
  const d = atNoon(offsetDays);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

describe("piso do foguinho professor/admin", () => {
  const now = atNoon(0);

  it("aluno some a ofensiva se pulou mais de um dia", () => {
    expect(
      diasStreakAtivos(
        { dias_consecutivos: 8, ultimo_dia_ativo: ymd(-5) },
        now,
        "student"
      )
    ).toBe(0);
  });

  it("professor e admin não descem de 2 quando a sequência cairia", () => {
    expect(
      diasStreakAtivos(
        { dias_consecutivos: 8, ultimo_dia_ativo: ymd(-5) },
        now,
        "teacher"
      )
    ).toBe(2);
    expect(
      diasStreakAtivos(
        { dias_consecutivos: 0, ultimo_dia_ativo: ymd(-10) },
        now,
        "admin"
      )
    ).toBe(2);
  });

  it("se jogaram, o foguinho pode ficar acima de 2", () => {
    expect(
      diasStreakAtivos(
        { dias_consecutivos: 6, ultimo_dia_ativo: ymd(-1) },
        now,
        "teacher"
      )
    ).toBe(6);
  });

  it("sobe o 1 para o piso 2 nas contas staff", () => {
    expect(
      diasStreakAtivos(
        { dias_consecutivos: 1, ultimo_dia_ativo: ymd(0) },
        now,
        "admin"
      )
    ).toBe(2);
  });

  it("professor no piso 2 não recebe alerta de perder ofensiva", () => {
    expect(
      isDiaStreakAtRisk(2, ymd(-1), now, "teacher")
    ).toBe(false);
  });

  it("professor acima do piso ainda arrisca perder o extra", () => {
    expect(
      isDiaStreakAtRisk(6, ymd(-1), now, "teacher")
    ).toBe(true);
  });

  it("staff sem jogar recente continua com foguinho laranja 2, não azul", () => {
    const flames = streakFlameState(0, ymd(-8), 8, now, "teacher");
    expect(flames.showOrange).toBe(true);
    expect(flames.showBlue).toBe(false);
    expect(flames.state).toBe("active");
  });
});
