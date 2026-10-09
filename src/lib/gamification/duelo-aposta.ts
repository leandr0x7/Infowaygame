/** Teto diário de PA que uma conta pode comprometer em apostas de duelo. */
export const DUELO_APOSTA_LIMITE_DIA = 600;

export type DueloApostaSaldo = {
  limite: number;
  usado: number;
  restante: number;
  pa: number;
  teto_partida: number;
  pa_oponente: number | null;
};

export function parseDueloApostaSaldo(raw: unknown): DueloApostaSaldo | null {
  if (!raw || typeof raw !== "object") return null;
  const o = raw as Record<string, unknown>;
  const num = (v: unknown) =>
    typeof v === "number" && Number.isFinite(v) ? v : null;
  const pa = num(o.pa);
  const usado = num(o.usado);
  const restante = num(o.restante);
  const limite = num(o.limite) ?? DUELO_APOSTA_LIMITE_DIA;
  const teto = num(o.teto_partida);
  if (pa == null || usado == null || restante == null || teto == null) {
    return null;
  }
  return {
    limite,
    usado,
    restante,
    pa,
    teto_partida: teto,
    pa_oponente: num(o.pa_oponente),
  };
}

export const DUELO_APOSTA_ATALHOS = [10, 25, 50] as const;

export function tetoApostaPartida(opts: {
  restanteDesafiante: number;
  restanteOponente: number;
  paDesafiante: number;
  paOponente: number;
}): number {
  return Math.max(
    0,
    Math.min(
      DUELO_APOSTA_LIMITE_DIA,
      Math.floor(opts.restanteDesafiante),
      Math.floor(opts.restanteOponente),
      Math.floor(opts.paDesafiante),
      Math.floor(opts.paOponente)
    )
  );
}

export function normalizarApostaPa(valor: number, teto: number): number {
  if (!Number.isFinite(valor) || valor <= 0) return 0;
  return Math.min(teto, Math.floor(valor));
}

export function avisoApostaInsuficiente(
  aposta: number,
  saldo: DueloApostaSaldo | null,
  acao: "desafiar" | "aceitar" = "desafiar"
): string | null {
  const n = Math.floor(aposta);
  if (n <= 0) return null;
  if (!saldo) return null;
  const verbo = acao === "aceitar" ? "aceitar um duelo" : "desafiar";
  if (saldo.pa < n) {
    return `Você só tem ${saldo.pa} PA. Não dá para ${verbo} valendo ${n} PA.`;
  }
  if (saldo.pa_oponente != null && saldo.pa_oponente < n) {
    return `O amigo só tem ${saldo.pa_oponente} PA. Não dá para apostar ${n}.`;
  }
  if (saldo.restante < n || saldo.teto_partida < n) {
    return `Cota de hoje: restam ${saldo.restante} PA. Não dá para apostar ${n}.`;
  }
  return null;
}

export function textoResultadoAposta(opts: {
  apostaPa: number;
  apostaDelta: number;
  empate: boolean;
  cancelado?: boolean;
}): { tom: "neutro" | "ganho" | "perda"; texto: string } {
  const n = Math.max(0, Math.floor(opts.apostaPa));
  if (n <= 0) {
    return {
      tom: "neutro",
      texto: "Duelo amistoso — não conta no ranking mensal da Arena",
    };
  }
  if (opts.cancelado) {
    return {
      tom: "neutro",
      texto: `Aposta de ${n} PA cancelada — ninguém perdeu pontos`,
    };
  }
  if (opts.empate || opts.apostaDelta === 0) {
    return {
      tom: "neutro",
      texto: `Empate — a aposta de ${n} PA não foi transferida`,
    };
  }
  if (opts.apostaDelta > 0) {
    return { tom: "ganho", texto: `+${n} PA do amigo` };
  }
  return { tom: "perda", texto: `−${n} PA` };
}
