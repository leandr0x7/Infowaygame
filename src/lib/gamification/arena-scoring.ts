import type { Dificuldade, QuestaoTipo } from "@/types/database";

/**
 * Tempo máximo por dificuldade (cronômetro Arena).
 * Espelha `arena_tempo_max_seg` no Postgres — curtas 35s; difícil 40s.
 * Ordenação, enunciados longos, imagem e Excel de função → 60s.
 */
export const ARENA_TEMPO_MAX: Record<Dificuldade, number> = {
  basico: 35,
  intermediario: 35,
  avancado: 40,
};

/** Fallback quando `tempo_max_seg` vem null/0/NaN (senão o timer expira na hora). */
export const ARENA_TEMPO_PADRAO = 35;

export function safeArenaTempoMax(
  value: unknown,
  fallback = ARENA_TEMPO_PADRAO
): number {
  const n = typeof value === "number" ? value : Number(value);
  if (!Number.isFinite(n) || n <= 0) return fallback;
  return Math.min(Math.round(n), 120);
}

/** Ordenação de blocos, enunciados grandes (>3 linhas) e Excel de função. */
export const ARENA_TEMPO_ORDENACAO_BLOCOS = 60;
export const ARENA_TEMPO_ENUNCIADO_GRANDE = 60;
export const ARENA_TEMPO_EXCEL_FUNCAO = 60;
export const ARENA_TEMPO_MULTIPLA_SELECAO = 45;

/** ~48 chars/linha no soft-wrap mobile do enunciado (espelha SQL). */
export const ARENA_ENUNCIADO_CHARS_POR_LINHA = 48;

/** PA na temporada para liberar enunciados grandes (e a Q8 de redes). */
export const ARENA_ENUNCIADO_GRANDE_MIN_PA = 1000;

/** Até este PA a Competição só sorteia fácil e médio. */
export const ARENA_COMPETICAO_AVANCADO_MIN_PA = 500;

/** Conta linhas (\\n) e soft-wrap; “grande” = mais de 3 linhas. */
export function arenaEnunciadoLinhas(enunciado: string | null | undefined): number {
  const text = (enunciado ?? "").trim();
  if (!text) return 1;
  const byNewline = text.split(/\r?\n/).length;
  const byWrap = Math.max(
    1,
    Math.ceil(text.length / ARENA_ENUNCIADO_CHARS_POR_LINHA)
  );
  return Math.max(byNewline, byWrap);
}

export function arenaEnunciadoEGrande(
  enunciado: string | null | undefined
): boolean {
  return arenaEnunciadoLinhas(enunciado) > 3;
}

/** Fórmula / função do Excel — precisa de tempo para montar o raciocínio. */
const EXCEL_FUNCAO_RE =
  /fun[cç][aã]o|\bSOMA(SE|SES)?\b|\bPROCV\b|\bPROCH\b|CONT\.SE|\bSE\s*\(|SEERRO|\b[ÍI]NDICE\b|\bCORRESP\b|\bM[EÉ]DIA\s*\(|#(NOME|VALOR|DIV|REF)|=SE\s*\(|\$[A-Z]+\$?[0-9]+/i;

export function arenaEnunciadoPedeExcel(
  enunciado: string | null | undefined
): boolean {
  return EXCEL_FUNCAO_RE.test(enunciado ?? "");
}

/** Espelha `arena_tempo_max_seg(dificuldade, tipo, enunciado, tem_imagem)` no Postgres. */
export function arenaTempoMaxSeg(
  dificuldade: Dificuldade,
  tipo?: QuestaoTipo | string | null,
  enunciado?: string | null,
  temImagem?: boolean | null
): number {
  if (tipo === "ordenacao_blocos") return ARENA_TEMPO_ORDENACAO_BLOCOS;
  if (temImagem) return ARENA_TEMPO_ENUNCIADO_GRANDE;
  if (arenaEnunciadoEGrande(enunciado)) return ARENA_TEMPO_ENUNCIADO_GRANDE;
  if (arenaEnunciadoPedeExcel(enunciado)) return ARENA_TEMPO_EXCEL_FUNCAO;
  if (tipo === "multipla_selecao") return ARENA_TEMPO_MULTIPLA_SELECAO;
  return ARENA_TEMPO_MAX[dificuldade] ?? ARENA_TEMPO_PADRAO;
}

/** Pontos por acerto a partir de Diamante I (1200 PA). */
export const ARENA_ACERTO: Record<Dificuldade, number> = {
  basico: 2,
  intermediario: 3,
  avancado: 5,
};

/** Pontos por acerto até Platina (antes de Diamante I). */
export const ARENA_ACERTO_BOOST: Record<Dificuldade, number> = {
  basico: 6,
  intermediario: 8,
  avancado: 10,
};

/** Início de Diamante I — daqui em diante vale ARENA_ACERTO. */
export const ARENA_ACERTO_BOOST_ATE_PA = 1200;

export function arenaAcertoPts(
  dificuldade: Dificuldade,
  pontosTemporada = 0
): number {
  const tabela =
    pontosTemporada < ARENA_ACERTO_BOOST_ATE_PA
      ? ARENA_ACERTO_BOOST
      : ARENA_ACERTO;
  return tabela[dificuldade] ?? (pontosTemporada < ARENA_ACERTO_BOOST_ATE_PA ? 6 : 2);
}

/** Penalidade por erro ou timeout (fácil mais severo; difícil mais leve). */
export const ARENA_ERRO: Record<Dificuldade, number> = {
  basico: -3,
  intermediario: -2,
  avancado: -1,
};

/** Base de acerto só no duelo (amigos / sala) — maior que a Competição. */
export const DUELO_ACERTO_BASE: Record<Dificuldade, number> = {
  basico: 8,
  intermediario: 12,
  avancado: 18,
};

/** Penalidade de erro/timeout no duelo. */
export const DUELO_ERRO: Record<Dificuldade, number> = {
  basico: -4,
  intermediario: -3,
  avancado: -2,
};

/** Bônus máximo por velocidade no duelo (espelha arena_calc_pontos_duelo). */
export const DUELO_BONUS_TEMPO_MAX = 6;

/** Bônus único ao gabaritar 8/8 na Competição. */
export const ARENA_BONUS_GABARITO = 3;

/** Espelha arena_calc_pontos no Postgres (preview local — Competição). */
export function calcArenaPontos(
  dificuldade: Dificuldade,
  correta: boolean,
  pontosTemporada = 0
): number {
  return correta
    ? arenaAcertoPts(dificuldade, pontosTemporada)
    : (ARENA_ERRO[dificuldade] ?? -3);
}

/**
 * Espelha arena_calc_pontos_duelo — base + bônus por tempo restante.
 * Sem tempo informado, retorna o máximo possível no acerto (preview "até X pts").
 */
export function calcDueloPontos(
  dificuldade: Dificuldade,
  correta: boolean,
  opts?: { tempoMs?: number; tempoMaxSeg?: number }
): number {
  if (!correta) return DUELO_ERRO[dificuldade] ?? -4;

  const base = DUELO_ACERTO_BASE[dificuldade] ?? 8;
  const maxSeg = Math.max(opts?.tempoMaxSeg ?? ARENA_TEMPO_MAX[dificuldade] ?? 25, 1);
  const maxMs = maxSeg * 1000;

  if (opts?.tempoMs == null) {
    return base + DUELO_BONUS_TEMPO_MAX;
  }

  const t = Math.min(Math.max(opts.tempoMs, 0), maxMs);
  const bonus = Math.floor(((maxMs - t) / maxMs) * DUELO_BONUS_TEMPO_MAX);
  return base + bonus;
}

export const LIGA_CORES: Record<string, string> = {
  pedra: "text-stone-400",
  bronze: "text-amber-700",
  prata: "text-slate-300",
  ouro: "text-yellow-400",
  platina: "text-cyan-300",
  diamante: "text-violet-300",
};
