import type { SupabaseClient } from "@supabase/supabase-js";

export type EmblemaMarco = {
  id: string;
  slug: string;
  nome: string;
  descricao: string;
  pa_marco: number;
  icone_path: string;
  ordem: number;
  concedido_em?: string;
  visivel_perfil?: boolean;
  ativo_nome?: boolean;
  automatico?: boolean;
};

export type EmblemaMarcoAtivoNome = {
  profile_id: string;
  slug: string;
  nome: string;
  icone_path: string;
  pa_marco: number;
};

export type PainelEmblemaMarco = {
  id: string;
  slug: string;
  nome: string;
  descricao: string;
  pa_marco: number;
  icone_path: string;
  ordem: number;
  titular: {
    profile_id: string;
    username: string;
    display_name: string;
    concedido_em: string;
    automatico: boolean;
  } | null;
};

export type PainelPerfilEmblema = {
  id: string;
  username: string;
  display_name: string;
  role: string;
  avatar_url: string | null;
};

function asArray<T>(data: unknown): T[] {
  if (Array.isArray(data)) return data as T[];
  return [];
}

export async function listarEmblemasMarcoPerfil(
  supabase: SupabaseClient,
  profileId?: string | null
) {
  const { data, error } = await supabase.rpc("listar_meus_emblemas_marco", {
    p_profile_id: profileId ?? null,
  });
  if (error) throw error;
  return asArray<EmblemaMarco>(data);
}

export async function listarEmblemasMarcoAtivosNome(supabase: SupabaseClient) {
  const { data, error } = await supabase.rpc("listar_emblemas_marco_ativos_nome");
  if (error) throw error;
  return asArray<EmblemaMarcoAtivoNome>(data);
}

export async function definirEmblemaMarcoNome(
  supabase: SupabaseClient,
  emblemaId: string | null
) {
  const { error } = await supabase.rpc("definir_emblema_marco_nome", {
    p_emblema_id: emblemaId,
  });
  if (error) throw error;
}

export async function definirEmblemaMarcoVisivel(
  supabase: SupabaseClient,
  emblemaId: string,
  visivel: boolean
) {
  const { error } = await supabase.rpc("definir_emblema_marco_visivel", {
    p_emblema_id: emblemaId,
    p_visivel: visivel,
  });
  if (error) throw error;
}

export async function painelListarEmblemasMarco(supabase: SupabaseClient) {
  const { data, error } = await supabase.rpc("painel_listar_emblemas_marco");
  if (error) throw error;
  return asArray<PainelEmblemaMarco>(data);
}

export async function painelBuscarPerfisEmblema(
  supabase: SupabaseClient,
  q: string
) {
  const { data, error } = await supabase.rpc("painel_buscar_perfis_emblema", {
    p_q: q,
  });
  if (error) throw error;
  return asArray<PainelPerfilEmblema>(data);
}

export async function painelConcederEmblemaMarco(
  supabase: SupabaseClient,
  slug: string,
  profileId: string
) {
  const { data, error } = await supabase.rpc("painel_conceder_emblema_marco", {
    p_slug: slug,
    p_profile_id: profileId,
  });
  if (error) throw error;
  return data;
}

export async function painelRemoverEmblemaMarco(
  supabase: SupabaseClient,
  slug: string
) {
  const { error } = await supabase.rpc("painel_remover_emblema_marco", {
    p_slug: slug,
  });
  if (error) throw error;
}
