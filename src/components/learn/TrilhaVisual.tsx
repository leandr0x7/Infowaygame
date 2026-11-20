"use client";

import type { ReactNode } from "react";

/** Cor de cada trilha (RGB sem alpha, para usar em rgba()) e gradiente do ícone. */
export type TemaTrilha = { rgb: string; de: string; ate: string };

const TEMAS: Record<string, TemaTrilha> = {
  ipd: { rgb: "56, 189, 248", de: "#38bdf8", ate: "#1d4ed8" },
  windows: { rgb: "96, 165, 250", de: "#60a5fa", ate: "#4338ca" },
  seguranca_informacao: { rgb: "248, 113, 113", de: "#f87171", ate: "#9f1239" },
  word: { rgb: "59, 130, 246", de: "#3b82f6", ate: "#1e3a8a" },
  excel: { rgb: "34, 197, 94", de: "#4ade80", ate: "#166534" },
  powerpoint: { rgb: "249, 115, 22", de: "#fb923c", ate: "#b91c1c" },
  workspace: { rgb: "250, 204, 21", de: "#fde047", ate: "#ca8a04" },
  informatica_avancada: { rgb: "239, 68, 68", de: "#f97316", ate: "#7f1d1d" },
  "aprendendo-pc": { rgb: "167, 139, 250", de: "#a78bfa", ate: "#5b21b6" },
};
/** Trilhas sem cor própria (cursos novos) usam a cor do curso. */
const TEMA_PADRAO: TemaTrilha = { rgb: "var(--curso-rgb)", de: "var(--jogo)", ate: "var(--jogo-escuro)" };

export function temaTrilha(slug?: string | null): TemaTrilha {
  return (slug && TEMAS[slug]) || TEMA_PADRAO;
}

/** Nome da trilha (como vem do banco) → slug, para telas que só têm o nome. */
const SLUG_POR_NOME: Record<string, string> = {
  "Introdução ao Processamento de Dados": "ipd",
  "Windows 11": "windows",
  "Introdução à segurança digital": "seguranca_informacao",
  "Segurança Digital": "seguranca_informacao",
  "Microsoft Word": "word",
  "Microsoft Excel": "excel",
  "Microsoft PowerPoint": "powerpoint",
  "Google Workspace": "workspace",
  "Informática Concurso": "informatica_avancada",
};
export const slugPorNomeTrilha = (nome: string) => SLUG_POR_NOME[nome] ?? null;

/** Desenho de cada trilha dentro do ícone (viewBox 64×64). */
const DESENHOS: Record<string, ReactNode> = {
  ipd: (
    <g>
      {[20, 28, 36, 44].map((p) => (
        <g key={p} fill="#e0f2fe">
          <rect x={p - 1.5} y="10" width="3" height="8" rx="1" />
          <rect x={p - 1.5} y="46" width="3" height="8" rx="1" />
          <rect x="10" y={p - 1.5} width="8" height="3" rx="1" />
          <rect x="46" y={p - 1.5} width="8" height="3" rx="1" />
        </g>
      ))}
      <rect x="17" y="17" width="30" height="30" rx="5" fill="#0f172a" stroke="#e0f2fe" strokeWidth="2" />
      <rect x="24" y="24" width="16" height="16" rx="2" fill="#38bdf8" />
      <path d="M27 32h10M32 27v10" stroke="#0f172a" strokeWidth="2" strokeLinecap="round" />
    </g>
  ),
  windows: (
    <g>
      <rect x="12" y="14" width="40" height="34" rx="5" fill="#eff6ff" />
      <rect x="12" y="14" width="40" height="7" rx="3" fill="#1e3a8a" />
      <circle cx="46" cy="17.5" r="1.6" fill="#f87171" />
      {[
        [17, 25],
        [33, 25],
        [17, 36],
        [33, 36],
      ].map(([x, y]) => (
        <rect key={`${x}${y}`} x={x} y={y} width="14" height="9" rx="1.5" fill="#3b82f6" />
      ))}
      <rect x="24" y="50" width="16" height="3" rx="1.5" fill="#eff6ff" opacity="0.8" />
    </g>
  ),
  seguranca_informacao: (
    <g>
      <path d="M32 9 L50 16 V30 C50 42 42 50 32 55 C22 50 14 42 14 30 V16Z" fill="#fff1f2" stroke="#fecdd3" strokeWidth="1.5" />
      <path d="M32 14 L45 19 V30 C45 39.5 39.5 45.5 32 49.5 C24.5 45.5 19 39.5 19 30 V19Z" fill="#be123c" />
      <rect x="25" y="29" width="14" height="11" rx="2" fill="#fff1f2" />
      <path d="M28 29 V25.5 C28 21 36 21 36 25.5 V29" stroke="#fff1f2" strokeWidth="2.6" fill="none" />
      <circle cx="32" cy="34" r="1.8" fill="#be123c" />
    </g>
  ),
  word: (
    <g>
      <path d="M20 10 H40 L50 20 V54 H20Z" fill="#eff6ff" />
      <path d="M40 10 V20 H50Z" fill="#bfdbfe" />
      {[26, 31, 36, 41, 46].map((y) => (
        <rect key={y} x="26" y={y} width={y === 46 ? 12 : 18} height="2.2" rx="1" fill="#93c5fd" />
      ))}
      <rect x="10" y="22" width="22" height="22" rx="4" fill="#1e40af" stroke="#eff6ff" strokeWidth="1.5" />
      <path d="M14 27 L17 39 L21 30 L25 39 L28 27" stroke="#fff" strokeWidth="2.4" fill="none" strokeLinejoin="round" strokeLinecap="round" />
    </g>
  ),
  excel: (
    <g>
      <rect x="20" y="12" width="32" height="40" rx="3" fill="#f0fdf4" />
      {[20, 28, 36, 44].map((y) => (
        <line key={y} x1="20" y1={y} x2="52" y2={y} stroke="#86efac" strokeWidth="1.5" />
      ))}
      {[31, 41].map((x) => (
        <line key={x} x1={x} y1="12" x2={x} y2="52" stroke="#86efac" strokeWidth="1.5" />
      ))}
      <rect x="31" y="28" width="10" height="8" fill="#4ade80" />
      <rect x="10" y="22" width="22" height="22" rx="4" fill="#15803d" stroke="#f0fdf4" strokeWidth="1.5" />
      <path d="M15.5 27.5 L26.5 38.5 M26.5 27.5 L15.5 38.5" stroke="#fff" strokeWidth="2.6" strokeLinecap="round" />
    </g>
  ),
  powerpoint: (
    <g>
      <rect x="18" y="14" width="36" height="28" rx="3" fill="#fff7ed" />
      <path d="M38 22 A8 8 0 1 1 30 30 L38 30Z" fill="#f97316" />
      <path d="M40 20 A8 8 0 0 1 48 28 L40 28Z" fill="#fdba74" />
      <rect x="34" y="42" width="4" height="8" fill="#fff7ed" />
      <rect x="28" y="50" width="16" height="3" rx="1.5" fill="#fff7ed" />
      <rect x="10" y="22" width="22" height="22" rx="4" fill="#c2410c" stroke="#fff7ed" strokeWidth="1.5" />
      <path d="M17 39 V27 H22.5 C26.5 27 26.5 33.5 22.5 33.5 H17" stroke="#fff" strokeWidth="2.6" fill="none" strokeLinejoin="round" strokeLinecap="round" />
    </g>
  ),
  workspace: (
    <g>
      <path d="M20 44 C11 44 11 31 20 31 C20 22 32 18 37 26 C44 22 52 28 49 35 C55 36 55 44 48 44Z" fill="#fefce8" />
      <rect x="24" y="34" width="18" height="13" rx="2" fill="#ca8a04" />
      <path d="M24 34 V32 C24 31 25 30 26 30 H31 L33 32 H40 C41 32 42 33 42 34" fill="#eab308" />
      <path d="M33 37 V44 M30 41 L33 44 L36 41" stroke="#fefce8" strokeWidth="1.8" fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </g>
  ),
  informatica_avancada: (
    <g>
      <path d="M32 8 C38 18 46 22 44 34 C43 42 38 46 32 46 C26 46 21 42 20 35 C19 27 25 24 27 17 C30 22 31 25 30 29 C34 25 34 16 32 8Z" fill="#fde047" />
      <path d="M32 22 C35 28 39 30 38 36 C37 40 35 42 32 42 C29 42 26 40 26 36 C26 32 29 31 30 27 C31 31 32 31 32 22Z" fill="#f97316" />
      <rect x="22" y="48" width="20" height="6" rx="2" fill="#fff7ed" />
    </g>
  ),
  "aprendendo-pc": (
    <g>
      <rect x="12" y="14" width="40" height="28" rx="4" fill="#ede9fe" />
      <rect x="16" y="18" width="32" height="20" rx="2" fill="#5b21b6" />
      <path d="M30 24 L30 34 L33 31 L35.5 36 L37.5 35 L35 30 L39 30Z" fill="#fff" />
      <rect x="28" y="42" width="8" height="6" fill="#ede9fe" />
      <rect x="20" y="48" width="24" height="4" rx="2" fill="#ede9fe" />
    </g>
  ),
};

const DESENHO_PADRAO = (
  <g>
    <path d="M14 16 C22 12 28 14 32 18 C36 14 42 12 50 16 V48 C42 44 36 46 32 50 C28 46 22 44 14 48Z" fill="#f0fdf4" />
    <path d="M32 18 V50" stroke="#15803d" strokeWidth="2" />
  </g>
);

/** Ícone da trilha estilo app: fundo em gradiente com brilho e desenho próprio. */
export function TrilhaIcone({ slug, size = 56, apagado = false }: { slug?: string | null; size?: number; apagado?: boolean }) {
  const t = temaTrilha(slug);
  const id = `trilha-ic-${slug ?? "x"}`;
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      className={`shrink-0 ${apagado ? "opacity-50 grayscale" : ""}`}
      style={{ filter: `drop-shadow(0 4px 10px rgba(${t.rgb},0.45))` }}
      aria-hidden
    >
      <defs>
        <linearGradient id={`${id}-g`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={t.de} />
          <stop offset="1" stopColor={t.ate} />
        </linearGradient>
      </defs>
      <rect x="2" y="2" width="60" height="60" rx="16" fill={`url(#${id}-g)`} />
      <rect x="2" y="2" width="60" height="60" rx="16" fill="none" stroke="#fff" strokeOpacity="0.25" strokeWidth="1.5" />
      <path d="M8 18 C8 10 12 6 20 6 H44 C50 6 54 8 56 12 C44 10 22 12 8 18Z" fill="#fff" opacity="0.18" />
      {(slug && DESENHOS[slug]) || DESENHO_PADRAO}
    </svg>
  );
}
