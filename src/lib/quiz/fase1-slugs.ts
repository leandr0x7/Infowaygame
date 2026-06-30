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

/** Trilha paralela de simulação Windows — fora da Fase 1 e da Arena global */
export const APRENDENDO_PC_SLUG = "aprendendo-pc" as const;

/** Mapeamento legado → canônico (pós-migração de slugs) */
export const LEGACY_TRILHA_SLUG_MAP: Record<string, string> = {
  "windows-11": "windows",
  "seguranca-digital": "seguranca_informacao",
};

export function normalizeTrilhaSlug(slug: string): string {
  return LEGACY_TRILHA_SLUG_MAP[slug] ?? slug;
}
