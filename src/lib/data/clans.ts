import type { SupabaseClient } from "@supabase/supabase-js";
import type { ClanPapel, ClanPrivacidade } from "@/lib/clan/roles";

export type ClanMembroResumo = {
  profile_id: string;
  papel: ClanPapel;
  username: string;
  display_name: string;
  avatar_url: string | null;
  entrou_em: string;
};

export type ClanSolicitacao = {
  id: string;
  profile_id: string;
  username: string;
  display_name: string;
  avatar_url: string | null;
  mensagem: string | null;
  criado_em: string;
};

export type MeuClanResumo = {
  id: string;
  nome: string;
  tag: string;
  descricao: string | null;
  avatar_url: string | null;
  privacidade: ClanPrivacidade;
  lider_id: string;
  max_membros: number;
  membros_total: number;
  pontos_temporada: number;
  vitorias: number;
  derrotas: number;
  papel: ClanPapel;
};

export type ObterMeuClan = {
  clan: MeuClanResumo | null;
  membros?: ClanMembroResumo[];
  solicitacoes_pendentes?: ClanSolicitacao[];
  area_liberada: boolean;
};

export type ClanBuscaItem = {
  id: string;
  nome: string;
  tag: string;
  descricao: string | null;
  avatar_url: string | null;
  privacidade: ClanPrivacidade;
  max_membros: number;
  membros: number;
  pontos: number;
  vitorias: number;
  solicitacao_pendente: boolean;
  sou_membro: boolean;
};

export type ClanDetalhe = ClanBuscaItem & {
  lider_id: string;
  membros_total: number;
  pontos_temporada: number;
  derrotas: number;
  membros: ClanMembroResumo[];
  sou_membro: boolean;
  meu_papel: ClanPapel | null;
};

export type RankingClanItem = {
  posicao: number;
  id: string;
  nome: string;
  tag: string;
  avatar_url: string | null;
  pontos: number;
  vitorias: number;
  derrotas: number;
  membros: number;
};

function rpcError(error: { message: string }) {
  throw new Error(error.message);
}

export async function obterMeuClan(supabase: SupabaseClient) {
  const { data, error } = await supabase.rpc("obter_meu_clan");
  if (error) rpcError(error);
  return data as ObterMeuClan;
}

export async function listarRankingClans(supabase: SupabaseClient, limite = 20) {
  const { data, error } = await supabase.rpc("listar_ranking_clans", { p_limite: limite });
  if (error) rpcError(error);
  return data as { temporada_slug: string; ranking: RankingClanItem[] };
}

export async function buscarClans(
  supabase: SupabaseClient,
  busca?: string,
  limite = 20
) {
  const { data, error } = await supabase.rpc("clan_buscar", {
    p_busca: busca ?? null,
    p_limite: limite,
  });
  if (error) rpcError(error);
  return (data as ClanBuscaItem[]) ?? [];
}

export async function obterClan(supabase: SupabaseClient, clanId: string) {
  const { data, error } = await supabase.rpc("clan_obter", { p_clan_id: clanId });
  if (error) rpcError(error);
  return data as ClanDetalhe;
}

export async function criarClan(
  supabase: SupabaseClient,
  opts: {
    nome: string;
    tag: string;
    descricao?: string;
    avatarUrl?: string;
    privacidade?: ClanPrivacidade;
  }
) {
  const { data, error } = await supabase.rpc("clan_criar", {
    p_nome: opts.nome,
    p_tag: opts.tag,
    p_descricao: opts.descricao ?? null,
    p_avatar_url: opts.avatarUrl ?? null,
    p_privacidade: opts.privacidade ?? "fechado",
  });
  if (error) rpcError(error);
  return data as { id: string; nome: string; tag: string; papel: string };
}

export async function entrarClan(supabase: SupabaseClient, clanId: string) {
  const { data, error } = await supabase.rpc("clan_entrar", { p_clan_id: clanId });
  if (error) rpcError(error);
  return data;
}

export async function solicitarEntradaClan(
  supabase: SupabaseClient,
  clanId: string,
  mensagem?: string
) {
  const { data, error } = await supabase.rpc("clan_solicitar_entrada", {
    p_clan_id: clanId,
    p_mensagem: mensagem ?? null,
  });
  if (error) rpcError(error);
  return data;
}

export async function cancelarSolicitacaoClan(supabase: SupabaseClient, clanId: string) {
  const { data, error } = await supabase.rpc("clan_cancelar_solicitacao", {
    p_clan_id: clanId,
  });
  if (error) rpcError(error);
  return data;
}

export async function responderSolicitacaoClan(
  supabase: SupabaseClient,
  solicitacaoId: string,
  aceitar: boolean
) {
  const { data, error } = await supabase.rpc("clan_responder_solicitacao", {
    p_solicitacao_id: solicitacaoId,
    p_aceitar: aceitar,
  });
  if (error) rpcError(error);
  return data;
}

export async function sairClan(supabase: SupabaseClient) {
  const { data, error } = await supabase.rpc("clan_sair");
  if (error) rpcError(error);
  return data as { ok: boolean; clan_dissolvido?: boolean };
}

export async function expulsarMembroClan(supabase: SupabaseClient, profileId: string) {
  const { data, error } = await supabase.rpc("clan_expulsar", { p_profile_id: profileId });
  if (error) rpcError(error);
  return data;
}

export async function alterarPapelMembroClan(
  supabase: SupabaseClient,
  profileId: string,
  papel: Exclude<ClanPapel, "lider">
) {
  const { data, error } = await supabase.rpc("clan_alterar_papel", {
    p_profile_id: profileId,
    p_papel: papel,
  });
  if (error) rpcError(error);
  return data;
}

export async function transferirLiderancaClan(supabase: SupabaseClient, profileId: string) {
  const { data, error } = await supabase.rpc("clan_transferir_lideranca", {
    p_profile_id: profileId,
  });
  if (error) rpcError(error);
  return data;
}

export async function atualizarClan(
  supabase: SupabaseClient,
  opts: {
    nome?: string;
    tag?: string;
    descricao?: string;
    avatarUrl?: string;
    privacidade?: ClanPrivacidade;
  }
) {
  const { data, error } = await supabase.rpc("clan_atualizar", {
    p_nome: opts.nome ?? null,
    p_tag: opts.tag ?? null,
    p_descricao: opts.descricao ?? null,
    p_avatar_url: opts.avatarUrl ?? null,
    p_privacidade: opts.privacidade ?? null,
  });
  if (error) rpcError(error);
  return data;
}

export type ClanEstadoConvitePerfil = {
  sou_eu: boolean;
  tenho_clan: boolean;
  alvo_no_clan: boolean;
  mesmo_clan: boolean;
  convite_pendente_id: string | null;
  pode_convidar: boolean;
};

export type ClanAmigoParaConvidar = {
  id: string;
  username: string;
  display_name: string;
  avatar_url: string | null;
  ja_em_clan: boolean;
  mesmo_clan: boolean;
  convite_pendente_id: string | null;
};

export async function estadoConviteClanPerfil(
  supabase: SupabaseClient,
  profileId: string
) {
  const { data, error } = await supabase.rpc("clan_estado_convite_perfil", {
    p_profile_id: profileId,
  });
  if (error) rpcError(error);
  return data as ClanEstadoConvitePerfil;
}

export async function listarAmigosParaConvidarClan(supabase: SupabaseClient) {
  const { data, error } = await supabase.rpc("clan_listar_amigos_para_convidar");
  if (error) rpcError(error);
  return (data as ClanAmigoParaConvidar[]) ?? [];
}

export async function convidarParaClan(supabase: SupabaseClient, profileId: string) {
  const { data, error } = await supabase.rpc("clan_convidar", {
    p_profile_id: profileId,
  });
  if (error) rpcError(error);
  return data as { ok: boolean; convite_id: string; clan_id: string };
}

export async function cancelarConviteClan(supabase: SupabaseClient, conviteId: string) {
  const { data, error } = await supabase.rpc("clan_cancelar_convite", {
    p_convite_id: conviteId,
  });
  if (error) rpcError(error);
  return data as { ok: boolean };
}

export async function responderConviteClan(
  supabase: SupabaseClient,
  conviteId: string,
  aceitar: boolean
) {
  const { data, error } = await supabase.rpc("clan_responder_convite", {
    p_convite_id: conviteId,
    p_aceitar: aceitar,
  });
  if (error) rpcError(error);
  return data as { ok: boolean; status: "aceito" | "recusado" };
}
