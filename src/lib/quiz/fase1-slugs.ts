/** Slugs canônicos das 7 trilhas essenciais (Fase 1) — alinhado a INFO_ARCH.md */
export const FASE1_TRILHA_SLUGS = [
  "ipd",
  "windows",
  "seguranca_informacao",
  "word",
  "excel",
  "powerpoint",
  "workspace",
] as const;

export type Fase1TrilhaSlug = (typeof FASE1_TRILHA_SLUGS)[number];

export const INFORMATICA_AVANCADA_SLUG = "informatica_avancada" as const;

/** Metadados UI dos assuntos do Modo Computador Online */
export const MODO_COMPUTADOR_ASSUNTOS = [
  { slug: "ipd", trilha_slug: "ipd", nome: "Introdução à Informática", icone: "💻" },
  { slug: "windows", trilha_slug: "windows", nome: "Windows e Teclado", icone: "🖥️" },
  { slug: "seguranca_informacao", trilha_slug: "seguranca_informacao", nome: "Introdução à segurança digital", icone: "🔒" },
  { slug: "word", trilha_slug: "word", nome: "Microsoft Word", icone: "📝" },
  { slug: "excel", trilha_slug: "excel", nome: "Microsoft Excel", icone: "📊" },
  { slug: "powerpoint", trilha_slug: "powerpoint", nome: "Microsoft PowerPoint", icone: "📽️" },
  { slug: "workspace", trilha_slug: "workspace", nome: "Google Workspace", icone: "☁️" },
] as const;

/** @deprecated Trilha legada desativada — use Modo Computador Online */
export const APRENDENDO_PC_SLUG = "aprendendo-pc" as const;

/** Mapeamento legado → canônico (pós-migração de slugs) */
export const LEGACY_TRILHA_SLUG_MAP: Record<string, string> = {
  "windows-11": "windows",
  "seguranca-digital": "seguranca_informacao",
};

export function normalizeTrilhaSlug(slug: string): string {
  return LEGACY_TRILHA_SLUG_MAP[slug] ?? slug;
}
