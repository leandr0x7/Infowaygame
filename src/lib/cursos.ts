/** Cursos do InfoPlay. O conteúdo vem do banco (trilhas.curso_slug); aqui fica só a cara de cada curso. */

export type CursoSlug = "informatica" | "farmacia" | "ingles" | "manutencao" | "design" | "administrativo";

export type CursoConfig = {
  slug: CursoSlug;
  nome: string;
  emoji: string;
  /** Frase curta do card principal do Aprender. */
  lema: string;
  /** Cor principal (vira --accent no app inteiro) e cor de destaque. */
  cor: string;
  corHover: string;
  destaque: string;
  /** Gradiente de fundo das artes. */
  fundo: [string, string, string];
  /** Ícones que flutuam nas artes (emoji). */
  simbolos: string[];
  /** Áreas que só existem em Informática (Computador, Word, Concurso, InfoIce). */
  areasInformatica: boolean;
};

export const CURSOS: Record<CursoSlug, CursoConfig> = {
  informatica: {
    slug: "informatica",
    nome: "Informática",
    emoji: "💻",
    lema: "Lições em sequência, do básico ao avançado",
    cor: "#9d8df1",
    corHover: "#8b7ae8",
    destaque: "#a3e635",
    fundo: ["#0b1220", "#1e1b4b", "#0b1220"],
    simbolos: ["💻", "🖱️", "⌨️", "📁"],
    areasInformatica: true,
  },
  farmacia: {
    slug: "farmacia",
    nome: "Farmácia",
    emoji: "💊",
    lema: "Medicamentos, dosagens e atendimento na prática",
    cor: "#10b981",
    corHover: "#059669",
    destaque: "#5eead4",
    fundo: ["#04201a", "#064e3b", "#022c22"],
    simbolos: ["💊", "🧪", "⚕️", "🩺", "💉"],
    areasInformatica: false,
  },
  ingles: {
    slug: "ingles",
    nome: "Inglês",
    emoji: "💬",
    lema: "Vocabulário, gramática e conversação",
    cor: "#3b82f6",
    corHover: "#2563eb",
    destaque: "#93c5fd",
    fundo: ["#0b1a3a", "#1e3a8a", "#0b1220"],
    simbolos: ["💬", "📖", "🎧", "✈️"],
    areasInformatica: false,
  },
  manutencao: {
    slug: "manutencao",
    nome: "Manutenção de Computadores",
    emoji: "🛠️",
    lema: "Hardware, montagem e diagnóstico",
    cor: "#a1a1aa",
    corHover: "#3f3f46",
    destaque: "#e4e4e7",
    fundo: ["#09090b", "#27272a", "#09090b"],
    simbolos: ["🛠️", "🔧", "🖥️", "🔌", "💾"],
    areasInformatica: false,
  },
  design: {
    slug: "design",
    nome: "Design Gráfico",
    emoji: "🎨",
    lema: "Cores, tipografia e arte urbana",
    cor: "#facc15",
    corHover: "#eab308",
    destaque: "#fef08a",
    fundo: ["#141416", "#3f3f46", "#18181b"],
    simbolos: ["🎨", "✏️", "🖌️", "📐", "🖼️"],
    areasInformatica: false,
  },
  administrativo: {
    slug: "administrativo",
    nome: "Técnicas Administrativas",
    emoji: "📊",
    lema: "Rotinas de escritório, documentos e atendimento",
    cor: "#0ea5e9",
    corHover: "#0284c7",
    destaque: "#bae6fd",
    fundo: ["#04172a", "#0c4a6e", "#04172a"],
    simbolos: ["📊", "📁", "🗂️", "📝", "💼"],
    areasInformatica: false,
  },
};

export const CURSO_PADRAO: CursoSlug = "informatica";

export function cursoConfig(slug: string | null | undefined): CursoConfig {
  return CURSOS[(slug as CursoSlug) ?? CURSO_PADRAO] ?? CURSOS[CURSO_PADRAO];
}
