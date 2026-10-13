export type PatenteFamilia =
  | "bronze"
  | "prata"
  | "ouro"
  | "platina"
  | "diamante"
  | "mestre"
  | "elite";

export type PatenteNivel = "i" | "ii" | "iii";

export type PatenteSlug =
  | `${PatenteFamilia}_${PatenteNivel}`
  | "desafiante"
  | "lendario";

export interface Patente {
  slug: PatenteSlug;
  nome: string;
  familia: PatenteFamilia | "desafiante" | "lendario";
  nivel: PatenteNivel | null;
  minPontos: number;
  emoji: string;
  textClass: string;
  borderClass: string;
  cardClass: string;
  badgeClass: string;
  iconClass: string;
  /** RGB sem alpha — usado em glows CSS (`rgba(var(--arena-patente-rgb), …)`). */
  glowRgb: string;
}

const FAMILIA_STYLES: Record<
  PatenteFamilia,
  Omit<Patente, "slug" | "nome" | "familia" | "nivel" | "minPontos">
> = {
  bronze: {
    emoji: "🥉",
    textClass: "text-amber-700",
    borderClass: "border-amber-800/40",
    cardClass: "bg-amber-950/20",
    badgeClass: "",
    iconClass: "text-amber-700",
    glowRgb: "180, 83, 9",
  },
  prata: {
    emoji: "🥈",
    textClass: "text-slate-300",
    borderClass: "border-slate-400/50",
    cardClass: "bg-gradient-to-br from-slate-800/30 to-surface-elevated",
    badgeClass: "shadow-[inset_0_1px_0_rgba(255,255,255,0.15)]",
    iconClass: "text-slate-300",
    glowRgb: "148, 163, 184",
  },
  ouro: {
    emoji: "🥇",
    textClass: "text-yellow-400",
    borderClass: "border-yellow-500/40",
    cardClass: "bg-gradient-to-br from-yellow-500/10 to-surface-elevated",
    badgeClass: "ring-1 ring-yellow-500/30",
    iconClass: "text-yellow-400",
    glowRgb: "234, 179, 8",
  },
  platina: {
    emoji: "💠",
    textClass: "text-cyan-300",
    borderClass: "border-teal-400/50",
    cardClass: "bg-gradient-to-br from-cyan-500/15 via-teal-500/10 to-surface-elevated",
    badgeClass: "shadow-[0_0_12px_rgba(45,212,191,0.25)]",
    iconClass: "text-cyan-300",
    glowRgb: "45, 212, 191",
  },
  diamante: {
    emoji: "💎",
    textClass: "text-violet-200",
    borderClass: "border-white/20",
    cardClass:
      "bg-gradient-to-br from-violet-400/10 via-white/5 to-cyan-400/10 backdrop-blur-sm",
    badgeClass: "backdrop-blur-md bg-white/5",
    iconClass: "text-violet-200",
    glowRgb: "167, 139, 250",
  },
  mestre: {
    emoji: "🔥",
    textClass: "text-orange-300",
    borderClass: "border-orange-400/50",
    cardClass: "bg-gradient-to-br from-orange-500/15 to-red-500/10",
    badgeClass: "patente-mestre",
    iconClass: "text-orange-300",
    glowRgb: "251, 146, 60",
  },
  elite: {
    emoji: "⚡",
    textClass: "text-fuchsia-300",
    borderClass: "border-fuchsia-400/50",
    cardClass: "bg-gradient-to-br from-fuchsia-500/15 via-violet-500/10 to-surface-elevated",
    badgeClass: "patente-elite",
    iconClass: "text-fuchsia-300",
    glowRgb: "232, 121, 249",
  },
};

const FAMILIAS: PatenteFamilia[] = [
  "bronze",
  "prata",
  "ouro",
  "platina",
  "diamante",
  "mestre",
  "elite",
];

const NIVEL_LABEL: Record<PatenteNivel, string> = {
  i: "I",
  ii: "II",
  iii: "III",
};

const NIVEL_ORDER: PatenteNivel[] = ["i", "ii", "iii"];

const FAMILIA_LABEL: Record<PatenteFamilia, string> = {
  bronze: "Bronze",
  prata: "Prata",
  ouro: "Ouro",
  platina: "Platina",
  diamante: "Diamante",
  mestre: "Mestre",
  elite: "Elite",
};

function buildNivelPatentes(): Patente[] {
  const list: Patente[] = [];
  let minPontos = 0;

  for (const familia of FAMILIAS) {
    const style = FAMILIA_STYLES[familia];
    for (const nivel of NIVEL_ORDER) {
      const slug = `${familia}_${nivel}` as PatenteSlug;
      list.push({
        slug,
        nome: `${FAMILIA_LABEL[familia]} ${NIVEL_LABEL[nivel]}`,
        familia,
        nivel,
        minPontos,
        ...style,
      });
      minPontos += 100;
    }
  }

  return list;
}

const NIVEL_PATENTES = buildNivelPatentes();

export const DESAFIANTE_MIN_PA = 2100;

export const DESAFIANTE: Patente = {
  slug: "desafiante",
  nome: "Desafiante",
  familia: "desafiante",
  nivel: null,
  minPontos: DESAFIANTE_MIN_PA,
  emoji: "👑",
  textClass: "text-amber-200",
  borderClass: "border-red-500/60",
  cardClass: "bg-gradient-to-br from-red-600/20 via-amber-500/15 to-surface-elevated",
  badgeClass: "patente-desafiante",
  iconClass: "text-amber-200",
  glowRgb: "239, 68, 68",
};

/** Lendário: 1º do ranking global (aluno ou professor) com 10.000+ PA. Uma única vaga. */
export const LENDARIO_MIN_PA = 10000;

export const LENDARIO: Patente = {
  slug: "lendario",
  nome: "Lendário",
  familia: "lendario",
  nivel: null,
  minPontos: LENDARIO_MIN_PA,
  emoji: "🐉",
  textClass: "text-white",
  borderClass: "border-white/40",
  cardClass: "bg-gradient-to-br from-black via-zinc-950 to-slate-900",
  badgeClass: "",
  iconClass: "text-white",
  glowRgb: "186, 230, 253",
};

export const PATENTES: Patente[] = [...NIVEL_PATENTES, DESAFIANTE, LENDARIO];

/** Patentes em ordem crescente (Bronze I → Lendário), para tabelas. */
export const PATENTES_ORDENADAS: Patente[] = [...NIVEL_PATENTES, DESAFIANTE, LENDARIO];

/**
 * Existe um Lendário na temporada?
 * Desafiante no ranking de alunos: 1º–3º aluno, ou 2º–4º quando o Lendário também é aluno.
 * No ranking global as vagas usam posição global (mesma faixa 1–3 / 2–4).
 */
let lendarioAtivo = false;
let lendarioEhAluno = false;
export function setLendarioAtivo(ativo: boolean | null | undefined) {
  lendarioAtivo = !!ativo;
}
export function setLendarioEhAluno(ativo: boolean | null | undefined) {
  lendarioEhAluno = !!ativo;
}
export function isLendarioAtivo() {
  return lendarioAtivo;
}
export function isLendarioEhAluno() {
  return lendarioEhAluno;
}

const ELITE_III = NIVEL_PATENTES[NIVEL_PATENTES.length - 1]!;

/** Família visual para ícones PNG (ex.: platina_ii → platina). */
export function patenteFamiliaIcon(slug: PatenteSlug): PatenteFamilia | "desafiante" | "lendario" {
  if (slug === "desafiante") return "desafiante";
  if (slug === "lendario") return "lendario";
  const [familia] = slug.split("_") as [PatenteFamilia, PatenteNivel];
  return familia;
}

/** Faixa de PA exibida na tabela de patentes. */
export function faixaPontosPatente(patente: Patente): string {
  if (patente.slug === "lendario") {
    return "10.000+ PA · 1º global";
  }
  if (patente.slug === "desafiante") {
    return "2.100+ PA · 3 vagas (global ou alunos)";
  }
  const idx = NIVEL_PATENTES.findIndex((p) => p.slug === patente.slug);
  if (idx < 0) return `${patente.minPontos} PA`;
  const max = patente.minPontos + 99;
  return `${patente.minPontos.toLocaleString("pt-BR")} — ${max.toLocaleString("pt-BR")} PA`;
}

/** Teto da faixa (null = sem teto / Desafiante). */
export function maxPontosPatente(patente: Patente): number | null {
  if (patente.slug === "desafiante" || patente.slug === "lendario") return null;
  return patente.minPontos + 99;
}

/** Texto curto para o popup de detalhes. */
export function descricaoPatente(patente: Patente): string {
  if (patente.slug === "lendario") {
    return "A patente mais rara da Arena: só uma pessoa por vez. Exige o 1º lugar do ranking global (aluno ou professor) com pelo menos 10.000 PA. Quem a conquista abre uma vaga entre os Desafiantes.";
  }
  if (patente.slug === "desafiante") {
    return "Exclusiva dos alunos com pelo menos 2.100 PA. No ranking global: 1º–3º (ou 2º–4º se houver Lendário). No ranking de alunos: as mesmas faixas pela posição entre alunos. As duas listas são independentes. Professores não ocupam essas vagas.";
  }
  if (patente.familia === "elite") {
    return "Topo da progressão por PA. Desafiante exige posição no topo do ranking (global ou alunos) além dos pontos.";
  }
  return "Patente da Arena Ranqueada. A cada 100 PA você sobe um nível (I → II → III) e depois a próxima família.";
}

export type GetPatenteOpts = {
  /** Posição usada para Desafiante (alunos ou global, conforme o ranking). Se omitida, usa `rank`. */
  posicaoAluno?: number | null;
  /** student | teacher | admin — professores não entram nas vagas de Desafiante. */
  role?: string | null;
  /**
   * true = faixa Desafiante com Lendário naquele ranking (2–4).
   * Se omitido: no ranking global usa `lendarioAtivo`; nos alunos usa `lendarioEhAluno`.
   */
  desafianteAposLendario?: boolean | null;
};

/**
 * Patente mensal da Arena a partir de PA (pontos_temporada).
 * `rank`: posição GLOBAL — habilita Lendário (1º + 10k PA).
 * Desafiante usa `opts.posicaoAluno` (posição do ranking em contexto).
 * Também aceita o booleano antigo (true = já é do topo → Desafiante).
 */
export function getPatente(
  pontos: number,
  rank: number | boolean | null | undefined = false,
  opts?: GetPatenteOpts
): Patente {
  const role = opts?.role ?? "student";
  if (typeof rank === "number") {
    if (pontos >= LENDARIO_MIN_PA && rank === 1) return LENDARIO;
    if (role === "student" && pontos >= DESAFIANTE_MIN_PA) {
      const faixaRank = opts?.posicaoAluno ?? rank;
      const aposLendario =
        opts?.desafianteAposLendario ?? (lendarioAtivo && lendarioEhAluno);
      const min = aposLendario ? 2 : 1;
      const max = aposLendario ? 4 : 3;
      if (faixaRank >= min && faixaRank <= max) return DESAFIANTE;
    }
  } else if (rank === true && pontos >= DESAFIANTE_MIN_PA && role === "student") {
    return DESAFIANTE;
  }
  if (pontos >= 2000) return ELITE_III;

  const idx = Math.min(20, Math.max(0, Math.floor(pontos / 100)));
  return NIVEL_PATENTES[idx] ?? NIVEL_PATENTES[0]!;
}

/** Resolve patente a partir do slug vindo do ranking (fonte da verdade). */
export function patenteFromSlug(slug: string | null | undefined, pontos: number, rank?: number | boolean | null): Patente {
  if (slug) {
    const found = PATENTES.find((p) => p.slug === slug);
    if (found) return found;
  }
  return getPatente(pontos, rank);
}

export function proximaPatente(atual: Patente): Patente | null {
  if (atual.slug === "lendario") return null;
  if (atual.slug === "desafiante") return LENDARIO;

  const idx = NIVEL_PATENTES.findIndex((p) => p.slug === atual.slug);
  if (idx < 0) return null;
  if (idx >= NIVEL_PATENTES.length - 1) return DESAFIANTE;

  return NIVEL_PATENTES[idx + 1] ?? null;
}
