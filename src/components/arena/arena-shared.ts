import type { Dificuldade, Questao } from "@/types/database";

export type ModoArena = "competicao" | "treino" | "duelo";
export type FaseArena = "menu" | "countdown" | "jogando" | "fim";

export interface QuestaoCompetitiva {
  ordem: number;
  id: string;
  enunciado: string;
  tipo: Questao["tipo"];
  explicacao: string | null;
  ilustracao: string | null;
  imagem_url?: string | null;
  imagem_legenda?: string | null;
  dificuldade: Dificuldade;
  tempo_max_seg: number;
  alternativas: { id: string; texto: string; ordem: number }[];
}

export const TOTAL_QUESTOES_TREINO = 8;
