import type { TrilhaDueloSlug, DueloNivelFiltro } from "@/types/arena-duelo";
import type { QuestaoCompetitiva } from "@/components/arena/arena-shared";

export type SalaCustomFormato = "1x1" | "2x2" | "3x3" | "ffa";
export type SalaCustomStatus = "lobby" | "ativo" | "finalizado" | "cancelado";
export type SalaCustomTime = "A" | "B";

export interface SalaCustomMembro {
  profile_id: string;
  time: SalaCustomTime;
  pronto: boolean;
  pontos: number;
  ordem_entrada: number;
  display_name: string;
  username?: string;
  avatar_url?: string | null;
}

export interface SalaCustomPayload {
  sala_id: string;
  codigo: string;
  formato: SalaCustomFormato;
  capacidade: number;
  trilha_slug: TrilhaDueloSlug | string;
  /** Nível escolhido no lobby; `aleatorio` = misto */
  dificuldade?: DueloNivelFiltro | string | null;
  host_id: string;
  status: SalaCustomStatus;
  vencedor_time: SalaCustomTime | null;
  membros: SalaCustomMembro[];
  questoes: QuestaoCompetitiva[];
  sou_host: boolean;
  meu_time: SalaCustomTime | null;
  minhas_respostas?: { ordem: number; correta: boolean; pontos: number }[];
  /** Só no retorno de criar_sala_custom */
  senha?: string;
}

export interface SalaCustomResultData {
  vencedor_time: SalaCustomTime | null;
  empate: boolean;
  pontos_time_a: number;
  pontos_time_b: number;
  meus_pontos: number;
  meu_time: SalaCustomTime;
  acertos: number;
  total: number;
  sou_vencedor: boolean;
  membros: SalaCustomMembro[];
  formato?: SalaCustomFormato;
  modo?: "ffa" | "times";
  vencedor_profile_id?: string | null;
}

export const SALA_CUSTOM_FORMATOS: {
  id: SalaCustomFormato;
  label: string;
  capacidade: number;
  descricao: string;
}[] = [
  { id: "1x1", label: "1 × 1", capacidade: 2, descricao: "2 jogadores" },
  { id: "2x2", label: "2 × 2", capacidade: 4, descricao: "4 jogadores" },
  { id: "3x3", label: "3 × 3", capacidade: 6, descricao: "6 jogadores" },
  {
    id: "ffa",
    label: "Todos",
    capacidade: 20,
    descricao: "Até 20 · individual",
  },
];

export function isSalaCustomFfa(formato: SalaCustomFormato | string | undefined) {
  return formato === "ffa";
}
