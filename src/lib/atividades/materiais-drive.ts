import {
  FASE1_TRILHA_SLUGS,
  type Fase1TrilhaSlug,
} from "@/lib/quiz/fase1-slugs";

/** Pastas Google Drive por trilha da Fase 1 — Atividades / Material digital. */
export const MATERIAIS_DRIVE_URLS: Record<Fase1TrilhaSlug, string> = {
  ipd: "https://drive.google.com/drive/folders/1OtbakTdGboPH8WlDGHyTaIvQjcr7DyC1?usp=sharing",
  windows:
    "https://drive.google.com/drive/folders/1EGtN79NNMgDNrLJatA-1nXlWdcM00Rff?usp=sharing",
  seguranca_informacao:
    "https://drive.google.com/drive/folders/1hAqbG-tWaqosPhiAWjfAY5bjhbATN5HN?usp=sharing",
  word: "https://drive.google.com/drive/folders/14M1dDcurCeCYYpk6OVF41KJjL162m9Cg?usp=sharing",
  excel:
    "https://drive.google.com/drive/folders/1HAc1noLhtN3Lz4yKGRRfkDvBgpHc9i_k?usp=sharing",
  powerpoint:
    "https://drive.google.com/drive/folders/13G-Wiv-aVHoWuAY609ua6DgzlurMTWLf?usp=sharing",
  workspace:
    "https://drive.google.com/drive/folders/1iWJgqNvjto7RgQClybZBSVXpDfmy8wVa?usp=sharing",
};

const MATERIAIS_UI: Record<
  Fase1TrilhaSlug,
  { nome: string; icone: string }
> = {
  ipd: { nome: "Introdução à Informática", icone: "💻" },
  windows: { nome: "Windows 11 e Recursos Práticos", icone: "🪟" },
  seguranca_informacao: {
    nome: "Introdução à segurança digital",
    icone: "🔒",
  },
  word: { nome: "Word e Normas ABNT", icone: "📝" },
  excel: { nome: "Excel Essencial e Fórmulas", icone: "📊" },
  powerpoint: { nome: "PowerPoint e Apresentações", icone: "📽️" },
  workspace: { nome: "Google Workspace e Produtividade", icone: "☁️" },
};

/** Lista ordenada para a UI de Material digital (7 trilhas Fase 1). */
export const MATERIAIS_DIGITAIS = FASE1_TRILHA_SLUGS.map((slug) => ({
  slug,
  nome: MATERIAIS_UI[slug].nome,
  icone: MATERIAIS_UI[slug].icone,
  link: MATERIAIS_DRIVE_URLS[slug],
}));
