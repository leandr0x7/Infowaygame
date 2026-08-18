import type { QuestaoTipo } from "@/types/database";

export const QUESTOES_INICIAIS_POR_LICAO = 3;
export const QUESTOES_CARREGAR_MAIS = 5;

export type ProfessorConteudoLicao = {
  id: string;
  titulo: string;
  tipo: string;
  ordem: number;
  quizId: string | null;
};

export type ProfessorConteudoModulo = {
  id: string;
  titulo: string;
  ordem: number;
  licoes: ProfessorConteudoLicao[];
};

export type ProfessorConteudoTrilha = {
  id: string;
  slug: string;
  nome: string;
  ordem: number;
  modulos: ProfessorConteudoModulo[];
};

export type ProfessorQuestaoAlternativa = {
  id: string;
  texto: string;
  correta: boolean;
  ordem: number;
};

export type ProfessorQuestaoItem = {
  id: string;
  enunciado: string;
  tipo: QuestaoTipo;
  dificuldade: string | null;
  ordem: number;
  explicacao: string | null;
  imagem_url: string | null;
  imagem_legenda: string | null;
  alternativas: ProfessorQuestaoAlternativa[];
};

export function labelTipoQuestao(tipo: QuestaoTipo): string {
  const labels: Record<QuestaoTipo, string> = {
    multipla_escolha: "Múltipla escolha",
    verdadeiro_falso: "V/F",
    complete_lacuna: "Completar lacuna",
    ordenacao_blocos: "Ordenar blocos",
    resposta_digitada: "Digitar resposta",
    multipla_selecao: "Checkbox (várias)",
    pratica_windows: "Prática Windows",
  };
  return labels[tipo] ?? tipo;
}

/** Normaliza o JSON aninhado do Supabase em árvore trilha → módulo → lição. */
export function mapTrilhasConteudo(
  rows: {
    id: string;
    slug: string;
    nome: string;
    ordem: number;
    modulos: unknown;
  }[]
): ProfessorConteudoTrilha[] {
  return rows
    .map((t) => {
      const modulosRaw = Array.isArray(t.modulos) ? t.modulos : [];
      const modulos: ProfessorConteudoModulo[] = modulosRaw
        .map((m: Record<string, unknown>) => {
          const licoesRaw = Array.isArray(m.licoes) ? m.licoes : [];
          const licoes: ProfessorConteudoLicao[] = licoesRaw
            .map((l: Record<string, unknown>) => {
              const quizzes = Array.isArray(l.quizzes)
                ? l.quizzes
                : l.quizzes
                  ? [l.quizzes]
                  : [];
              const quiz = quizzes[0] as { id: string } | undefined;
              return {
                id: String(l.id),
                titulo: String(l.titulo ?? ""),
                tipo: String(l.tipo ?? "lesson"),
                ordem: Number(l.ordem ?? 0),
                quizId: quiz?.id ?? null,
              };
            })
            .sort((a, b) => a.ordem - b.ordem);
          return {
            id: String(m.id),
            titulo: String(m.titulo ?? ""),
            ordem: Number(m.ordem ?? 0),
            licoes,
          };
        })
        .sort((a, b) => a.ordem - b.ordem);
      return {
        id: t.id,
        slug: t.slug,
        nome: t.nome,
        ordem: t.ordem,
        modulos,
      };
    })
    .sort((a, b) => a.ordem - b.ordem);
}
