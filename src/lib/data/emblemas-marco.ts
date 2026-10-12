import type { SupabaseClient } from "@supabase/supabase-js";

export type EmblemaMarco = {
  id: string;
  slug: string;
  nome: string;
  descricao: string;
  pa_marco: number;
  icone_path: string;
  ordem: number;
  concedido_em?: string | null;
  /** Data em que cruzou o limiar de PA (estimada pelas partidas / auto). */
  marco_em?: string | null;
  visivel_perfil?: boolean;
  ativo_nome?: boolean;
  automatico?: boolean;
  /** false = ainda não conquistou (só catálogo) */
  conquistado?: boolean;
};

export type EmblemaMarcoAtivoNome = {
  profile_id: string;
  slug: string;
  nome: string;
  icone_path: string;
  pa_marco: number;
  concedido_em?: string | null;
  marco_em?: string | null;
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
  if (typeof data === "string") {
    try {
      const parsed = JSON.parse(data) as unknown;
      return Array.isArray(parsed) ? (parsed as T[]) : [];
    } catch {
      return [];
    }
  }
  return [];
}

/** Catálogo + conquistas do perfil (RPC, com fallback nas tabelas). */
export async function listarEmblemasMarcoPerfil(
  supabase: SupabaseClient,
  profileId: string,
  opts?: { isOwn?: boolean }
) {
  const isOwn = opts?.isOwn ?? false;

  const { data: rpcData, error: rpcError } = await supabase.rpc(
    "listar_meus_emblemas_marco",
    { p_profile_id: profileId }
  );

  let owned = asArray<EmblemaMarco>(rpcData).map((e) => ({
    ...e,
    conquistado: true as const,
  }));

  if (rpcError) {
    console.warn("[emblemas] RPC listar_meus_emblemas_marco:", rpcError.message);
    const { data: rows, error: tableError } = await supabase
      .from("emblemas_marco_usuario")
      .select(
        "concedido_em, marco_em, visivel_perfil, ativo_nome, automatico, emblemas_marco(id, slug, nome, descricao, pa_marco, icone_path, ordem)"
      )
      .eq("profile_id", profileId);
    if (tableError) throw tableError;
    owned = (rows ?? []).flatMap((row) => {
      const emb = row.emblemas_marco as unknown as
        | {
            id: string;
            slug: string;
            nome: string;
            descricao: string;
            pa_marco: number;
            icone_path: string;
            ordem: number;
          }
        | null;
      if (!emb) return [];
      if (!isOwn && row.visivel_perfil === false) return [];
      return [
        {
          ...emb,
          concedido_em: row.concedido_em as string,
          marco_em: (row.marco_em as string | null) ?? (row.concedido_em as string),
          visivel_perfil: Boolean(row.visivel_perfil),
          ativo_nome: Boolean(row.ativo_nome),
          automatico: Boolean(row.automatico),
          conquistado: true as const,
        },
      ];
    });
  }

  // Perfil próprio: mostra os 3 slots (conquistados + bloqueados)
  if (isOwn) {
    const { data: catalog } = await supabase
      .from("emblemas_marco")
      .select("id, slug, nome, descricao, pa_marco, icone_path, ordem")
      .order("ordem", { ascending: true });
    const bySlug = new Map(owned.map((e) => [e.slug, e]));
    if (catalog && catalog.length > 0) {
      return catalog.map((c) => {
        const hit = bySlug.get(c.slug);
        if (hit) return hit;
        return { ...c, conquistado: false, visivel_perfil: false, ativo_nome: false };
      });
    }
  }

  return owned.sort((a, b) => a.ordem - b.ordem);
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
