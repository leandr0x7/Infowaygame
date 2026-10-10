import type { Confronto } from "@/lib/campeonato/chave";
import type { QuestaoCompetitiva } from "@/components/arena/arena-shared";

export type ConfrontoC = Confronto & {
  id: string;
  acertos_a: number;
  acertos_b: number;
  prazo: string | null;
  feitas_a: number;
  feitas_b: number;
  esperadas: number;
};

export type Campeonato = {
  id: string;
  codigo: string;
  titulo: string | null;
  trilhas: string[];
  dificuldade: string;
  tamanho_equipe: number;
  formato: "mata_mata" | "grupos";
  questoes_por_confronto: number;
  tempo_seg: number | null;
  status: "inscricao" | "andamento" | "finalizado" | "cancelado";
  rodada: number;
  campeao: string | null;
  agora: string;
  papel: "professor" | "jogador" | "espectador";
  minha_entrada: string | null;
  /** false enquanto todos ainda veem quem vai contra quem (perguntas bloqueadas). */
  rodada_liberada?: boolean;
  rodada_aberta_em?: string | null;
  /** jogadores da rodada que já viram os confrontos / total */
  prontos?: number;
  jogadores_rodada?: number;
  meu_confronto: { id: string; respondidas: number; questoes: QuestaoCompetitiva[] } | null;
  inscritos: { profile_id: string; entrada_id: string | null; avatar_url: string | null; nome: string; online?: boolean }[];
  entradas: { id: string; nome: string; seed: number; membros: string[] }[];
  confrontos: ConfrontoC[];
};
