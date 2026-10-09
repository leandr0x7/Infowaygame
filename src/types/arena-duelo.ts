import {
  INFORMATICA_AVANCADA_SLUG,
  type Fase1TrilhaSlug,
} from "@/lib/quiz/fase1-slugs";
import type { Dificuldade } from "@/types/database";

export type TrilhaDueloSlug = Fase1TrilhaSlug | typeof INFORMATICA_AVANCADA_SLUG;

export type DueloDificuldade = Dificuldade;
/** Filtro do desafio: nível fixo ou misto aleatório */
export type DueloNivelFiltro = DueloDificuldade | "aleatorio";

export const DUELO_NIVEIS: {
  key: DueloNivelFiltro;
  label: string;
  desc: string;
}[] = [
  { key: "basico", label: "Básico", desc: "Perguntas curtas e introdutórias" },
  { key: "intermediario", label: "Intermediário", desc: "Exige atenção" },
  { key: "avancado", label: "Avançado", desc: "Mais desafiador" },
  {
    key: "aleatorio",
    label: "Aleatório",
    desc: "Mistura básico, intermediário e avançado",
  },
];

export function labelDueloDificuldade(
  d: DueloNivelFiltro | DueloDificuldade | null | undefined
): string {
  if (!d || d === "aleatorio") return "Aleatório";
  return DUELO_NIVEIS.find((n) => n.key === d)?.label ?? d;
}

/** Valor enviado ao RPC criar_duelo (NULL = misto). */
export function dificuldadeRpcParam(
  d: DueloNivelFiltro | null | undefined
): string | null {
  if (!d || d === "aleatorio") return null;
  return d;
}

export interface TrilhaDueloOption {
  slug: TrilhaDueloSlug;
  nome: string;
  icone: string;
  requerFase1?: boolean;
}

export const TRILHAS_DUELO_ESSENCIAIS: TrilhaDueloOption[] = [
  { slug: "ipd", nome: "IPD", icone: "🖥️" },
  { slug: "windows", nome: "Windows 11", icone: "🪟" },
  { slug: "seguranca_informacao", nome: "Introdução à segurança digital", icone: "🔒" },
  { slug: "word", nome: "Microsoft Word", icone: "📝" },
  { slug: "excel", nome: "Microsoft Excel", icone: "📊" },
  { slug: "powerpoint", nome: "PowerPoint", icone: "📽️" },
  { slug: "workspace", nome: "Google Workspace", icone: "☁️" },
];

export const TRILHA_DUELO_AVANCADA: TrilhaDueloOption = {
  slug: INFORMATICA_AVANCADA_SLUG,
  nome: "Informática Concurso",
  icone: "🔥",
  requerFase1: true,
};

/** Trilhas disponíveis no duelo conforme desbloqueio Fase 1 */
/** Todas as matérias do duelo — Informática Concurso liberada para todos. */
export function trilhasDueloDisponiveis(): TrilhaDueloOption[] {
  return [...TRILHAS_DUELO_ESSENCIAIS, TRILHA_DUELO_AVANCADA];
}

/** @deprecated Use trilhasDueloDisponiveis — mantido para imports legados */
export const TRILHAS_DUELO = TRILHAS_DUELO_ESSENCIAIS;

export interface ConvitePayload {
  convite_id: string;
  de_id: string;
  de_nome: string;
  para_id: string;
  /** Nome do desafiado (para feedback se recusar) */
  para_nome?: string;
  trilha_slug: TrilhaDueloSlug;
  trilha_nome: string;
  /** Nível das perguntas do duelo (filtro estrito ou aleatório). */
  dificuldade: DueloNivelFiltro;
  expira_em: number;
  /** Pedido de revanche após um duelo concluído */
  revanche?: boolean;
  /** PA em jogo (0 = amistoso). */
  aposta_pa?: number;
}

export interface ConviteCanceladoPayload {
  convite_id: string;
  de_id: string;
  para_id: string;
}

export interface ConviteRecusadoPayload {
  convite_id: string;
  de_id: string;
  para_id: string;
  /** Quem recusou (desafiado) */
  para_nome?: string;
}

export interface DueloAceitoPayload {
  sala_id: string;
  trilha_slug: TrilhaDueloSlug;
  trilha_nome: string;
  desafiante_id: string;
  desafiado_id: string;
  desafiante_nome: string;
  desafiado_nome: string;
  aposta_pa?: number;
}

export interface AmigoComRanking {
  id: string;
  display_name: string;
  avatar_url: string | null;
  username: string;
  codigo_aluno: string | null;
  /** student | teacher | admin — selo para teacher/admin */
  role?: string | null;
  liga_nome: string;
  liga_slug: string;
  pontos_temporada: number;
  online?: boolean;
  last_seen_at?: string | null;
}

export interface DueloResultData {
  vencedor_id: string | null;
  empate: boolean;
  meus_pontos: number;
  oponente_pontos: number;
  acertos: number;
  total: number;
  sou_vencedor: boolean;
  oponente_nome?: string;
  oponente_id?: string;
  /** Oponente abandonou / sala cancelada */
  cancelado?: boolean;
  /** Quem ficou ganhou porque o outro saiu. */
  oponente_abandonou?: boolean;
  /** Valor apostado (0 = amistoso). */
  aposta_pa?: number;
  /** +N se ganhou a aposta, −N se perdeu, 0 se empate/amistoso. */
  aposta_delta?: number;
}

/** Informática Concurso só tem questões intermediárias/avançadas. */
export const AVISO_CONCURSO_SEM_BASICO =
  "Informática Concurso não tem questões básicas. Escolha Intermediário, Avançado ou Aleatório.";

export function concursoSemBasico(trilhas: readonly string[] | string | null | undefined): boolean {
  return typeof trilhas === "string"
    ? trilhas === INFORMATICA_AVANCADA_SLUG
    : !!trilhas?.includes(INFORMATICA_AVANCADA_SLUG);
}
