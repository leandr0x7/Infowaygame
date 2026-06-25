export type TrilhaDueloSlug =
  | "ipd"
  | "windows-11"
  | "seguranca-digital"
  | "word"
  | "excel"
  | "powerpoint"
  | "workspace";

export interface TrilhaDueloOption {
  slug: TrilhaDueloSlug;
  nome: string;
  icone: string;
}

export const TRILHAS_DUELO: TrilhaDueloOption[] = [
  { slug: "ipd", nome: "IPD", icone: "🖥️" },
  { slug: "windows-11", nome: "Windows 11", icone: "🪟" },
  { slug: "seguranca-digital", nome: "Segurança Digital", icone: "🔒" },
  { slug: "word", nome: "Microsoft Word", icone: "📝" },
  { slug: "excel", nome: "Microsoft Excel", icone: "📊" },
  { slug: "powerpoint", nome: "PowerPoint", icone: "📽️" },
  { slug: "workspace", nome: "Google Workspace", icone: "☁️" },
];

export interface ConvitePayload {
  convite_id: string;
  de_id: string;
  de_nome: string;
  para_id: string;
  trilha_slug: TrilhaDueloSlug;
  trilha_nome: string;
  expira_em: number;
}

export interface ConviteRecusadoPayload {
  convite_id: string;
  de_id: string;
  para_id: string;
}

export interface DueloAceitoPayload {
  sala_id: string;
  trilha_slug: TrilhaDueloSlug;
  trilha_nome: string;
  desafiante_id: string;
  desafiado_id: string;
  desafiante_nome: string;
  desafiado_nome: string;
}

export interface AmigoComRanking {
  id: string;
  display_name: string;
  avatar_url: string | null;
  username: string;
  codigo_aluno: string | null;
  liga_nome: string;
  liga_slug: string;
  pontos_temporada: number;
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
}
