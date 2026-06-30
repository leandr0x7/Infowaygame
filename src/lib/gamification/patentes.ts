export type PatenteSlug =
  | "bronze"
  | "prata"
  | "ouro"
  | "platina"
  | "diamante"
  | "mestre"
  | "elite"
  | "desafiante";

export interface Patente {
  slug: PatenteSlug;
  nome: string;
  sigla: string;
  /** PA mínimo para alcançar a patente (exceto Desafiante). */
  minPontos: number;
  /** Emoji exibido na tabela de patentes. */
  emoji: string;
  textClass: string;
  borderClass: string;
  cardClass: string;
  badgeClass: string;
  iconClass: string;
}

export const PATENTES: Patente[] = [
  {
    slug: "bronze",
    nome: "Bronze",
    sigla: "BR",
    minPontos: 0,
    emoji: "🥉",
    textClass: "text-amber-700",
    borderClass: "border-amber-800/40",
    cardClass: "bg-amber-950/20",
    badgeClass: "",
    iconClass: "text-amber-700",
  },
  {
    slug: "prata",
    nome: "Prata",
    sigla: "PR",
    minPontos: 1000,
    emoji: "🥈",
    textClass: "text-slate-300",
    borderClass: "border-slate-400/50",
    cardClass: "bg-gradient-to-br from-slate-800/30 to-surface-elevated",
    badgeClass: "shadow-[inset_0_1px_0_rgba(255,255,255,0.15)]",
    iconClass: "text-slate-300",
  },
  {
    slug: "ouro",
    nome: "Ouro",
    sigla: "OU",
    minPontos: 2000,
    emoji: "🥇",
    textClass: "text-yellow-400",
    borderClass: "border-yellow-500/40",
    cardClass: "bg-gradient-to-br from-yellow-500/10 to-surface-elevated",
    badgeClass: "ring-1 ring-yellow-500/30",
    iconClass: "text-yellow-400",
  },
  {
    slug: "platina",
    nome: "Platina",
    sigla: "PT",
    minPontos: 3500,
    emoji: "💠",
    textClass: "text-cyan-300",
    borderClass: "border-teal-400/50",
    cardClass: "bg-gradient-to-br from-cyan-500/15 via-teal-500/10 to-surface-elevated",
    badgeClass: "shadow-[0_0_12px_rgba(45,212,191,0.25)]",
    iconClass: "text-cyan-300",
  },
  {
    slug: "diamante",
    nome: "Diamante",
    sigla: "DM",
    minPontos: 5000,
    emoji: "💎",
    textClass: "text-violet-200",
    borderClass: "border-white/20",
    cardClass:
      "bg-gradient-to-br from-violet-400/10 via-white/5 to-cyan-400/10 backdrop-blur-sm",
    badgeClass: "backdrop-blur-md bg-white/5",
    iconClass: "text-violet-200",
  },
  {
    slug: "mestre",
    nome: "Mestre",
    sigla: "ME",
    minPontos: 7500,
    emoji: "🔥",
    textClass: "text-orange-300",
    borderClass: "border-orange-400/50",
    cardClass: "bg-gradient-to-br from-orange-500/15 to-red-500/10",
    badgeClass: "patente-mestre",
    iconClass: "text-orange-300",
  },
  {
    slug: "elite",
    nome: "Elite",
    sigla: "EL",
    minPontos: 10000,
    emoji: "⚡",
    textClass: "text-fuchsia-300",
    borderClass: "border-fuchsia-400/50",
    cardClass: "bg-gradient-to-br from-fuchsia-500/15 via-violet-500/10 to-surface-elevated",
    badgeClass: "patente-elite",
    iconClass: "text-fuchsia-300",
  },
  {
    slug: "desafiante",
    nome: "Desafiante",
    sigla: "DS",
    minPontos: 10000,
    emoji: "👑",
    textClass: "text-amber-200",
    borderClass: "border-red-500/60",
    cardClass: "bg-gradient-to-br from-red-600/20 via-amber-500/15 to-surface-elevated",
    badgeClass: "patente-desafiante",
    iconClass: "text-amber-200",
  },
];

const DESAFIANTE = PATENTES.find((p) => p.slug === "desafiante")!;
const ELITE = PATENTES.find((p) => p.slug === "elite")!;

/** Patentes em ordem crescente (Bronze → Desafiante), para tabelas. */
export const PATENTES_ORDENADAS: Patente[] = [
  "bronze",
  "prata",
  "ouro",
  "platina",
  "diamante",
  "mestre",
  "elite",
  "desafiante",
]
  .map((slug) => PATENTES.find((p) => p.slug === slug))
  .filter((p): p is Patente => Boolean(p));

/** Faixa de PA exibida na tabela de patentes. */
export function faixaPontosPatente(patente: Patente): string {
  if (patente.slug === "desafiante") {
    return "Top 3 global · 10.000+ PA";
  }
  const ranked = PATENTES_ORDENADAS.filter((p) => p.slug !== "desafiante");
  const idx = ranked.findIndex((p) => p.slug === patente.slug);
  const next = ranked[idx + 1];
  if (!next) {
    return `${patente.minPontos.toLocaleString("pt-BR")}+ PA`;
  }
  const max = next.minPontos - 1;
  if (patente.minPontos === 0) {
    return `0 — ${max.toLocaleString("pt-BR")} PA`;
  }
  return `${patente.minPontos.toLocaleString("pt-BR")} — ${max.toLocaleString("pt-BR")} PA`;
}

/** Patente mensal da Arena a partir de PA (pontos_temporada). */
export function getPatente(pontos: number, isTop3Global = false): Patente {
  if (pontos >= 10000 && isTop3Global) return DESAFIANTE;

  const ranked = [...PATENTES]
    .filter((p) => p.slug !== "desafiante")
    .sort((a, b) => b.minPontos - a.minPontos);

  for (const p of ranked) {
    if (pontos >= p.minPontos) return p;
  }
  return ranked[ranked.length - 1] ?? ELITE;
}

export function proximaPatente(atual: Patente): Patente | null {
  const ordem: PatenteSlug[] = [
    "bronze",
    "prata",
    "ouro",
    "platina",
    "diamante",
    "mestre",
    "elite",
    "desafiante",
  ];
  const idx = ordem.indexOf(atual.slug);
  if (idx < 0 || idx >= ordem.length - 1) return null;
  const next = ordem[idx + 1];
  return PATENTES.find((p) => p.slug === next) ?? null;
}
