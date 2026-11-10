import type { SupabaseClient } from "@supabase/supabase-js";

export type AreaAppChave =
  | "loja"
  | "computador_atividades"
  | "computador_online"
  | "snowboard"
  | "clan"
  | "impostor";

export type PainelAreaModo = "todos" | "bloqueado" | "selecionados";

export interface AreaApp {
  chave: AreaAppChave;
  titulo: string;
  descricao: string;
  bloqueado: boolean;
  modo_liberacao?: PainelAreaModo;
  ordem: number;
  atualizado_em: string;
}

export type PainelAreaUsuario = {
  profile_id: string;
  username: string;
  display_name: string;
  liberado_em: string;
};

export type PainelAreaConfig = AreaApp & {
  usuarios_liberados: number;
  usuarios: PainelAreaUsuario[];
};

/** Fallback se o banco não responder — área bloqueada por padrão. */
export const DEFAULT_AREA_BLOQUEADA: Record<AreaAppChave, boolean> = {
  loja: true,
  computador_atividades: true,
  computador_online: false,
  snowboard: true,
  clan: false,
  impostor: true, // escondido até a migração do Impostor criar a área no banco
};

const CHAVES: AreaAppChave[] = [
  "loja",
  "computador_atividades",
  "computador_online",
  "snowboard",
  "clan",
  "impostor",
];

export function isAreaAppChave(value: string): value is AreaAppChave {
  return CHAVES.includes(value as AreaAppChave);
}

export function mapaBloqueio(
  rows: Pick<AreaApp, "chave" | "bloqueado">[]
): Record<AreaAppChave, boolean> {
  const map = { ...DEFAULT_AREA_BLOQUEADA };
  for (const row of rows) {
    if (isAreaAppChave(row.chave)) map[row.chave] = Boolean(row.bloqueado);
  }
  return map;
}

/** Estado efetivo por usuário (RPC). */
export async function listarAreasApp(
  supabase: SupabaseClient
): Promise<AreaApp[]> {
  const { data, error } = await supabase.rpc("listar_areas_app_usuario");
  if (error) throw new Error(error.message);
  const rows = (data as AreaApp[]) ?? [];
  return rows.filter((r) => isAreaAppChave(String(r.chave)));
}

export async function definirAreaBloqueada(
  supabase: SupabaseClient,
  chave: AreaAppChave,
  bloqueado: boolean
): Promise<AreaApp> {
  const { data, error } = await supabase.rpc("definir_area_bloqueada", {
    p_chave: chave,
    p_bloqueado: bloqueado,
  });
  if (error) throw new Error(error.message);
  return data as AreaApp;
}

export async function painelListarAreasConfig(
  supabase: SupabaseClient
): Promise<PainelAreaConfig[]> {
  const { data, error } = await supabase.rpc("painel_listar_areas_config");
  if (error) throw new Error(error.message);
  return ((data as PainelAreaConfig[]) ?? []).filter((r) =>
    isAreaAppChave(String(r.chave))
  );
}

export async function painelDefinirAreaModo(
  supabase: SupabaseClient,
  chave: AreaAppChave,
  modo: PainelAreaModo
) {
  const { data, error } = await supabase.rpc("painel_definir_area_modo", {
    p_chave: chave,
    p_modo: modo,
  });
  if (error) throw new Error(error.message);
  return data as AreaApp;
}

export async function painelAreaLiberarUsuario(
  supabase: SupabaseClient,
  chave: AreaAppChave,
  profileId: string
) {
  const { data, error } = await supabase.rpc("painel_area_liberar_usuario", {
    p_chave: chave,
    p_profile_id: profileId,
  });
  if (error) throw new Error(error.message);
  return data;
}

export async function painelAreaRevogarUsuario(
  supabase: SupabaseClient,
  chave: AreaAppChave,
  profileId: string
) {
  const { data, error } = await supabase.rpc("painel_area_revogar_usuario", {
    p_chave: chave,
    p_profile_id: profileId,
  });
  if (error) throw new Error(error.message);
  return data;
}

export async function painelListarAlunos(
  supabase: SupabaseClient,
  opts?: { busca?: string; limit?: number }
) {
  const { data, error } = await supabase.rpc("painel_listar_alunos", {
    p_busca: opts?.busca ?? null,
    p_turma_id: null,
    p_limit: opts?.limit ?? 20,
  });
  if (error) throw new Error(error.message);
  return (data as {
    id: string;
    username: string;
    display_name: string;
  }[]) ?? [];
}

/** Busca todos os perfis (aluno, professor, admin) para whitelist de áreas. */
export async function painelBuscarUsuariosLiberacao(
  supabase: SupabaseClient,
  opts?: { busca?: string; limit?: number }
) {
  const { data, error } = await supabase.rpc("painel_buscar_usuarios_liberacao", {
    p_busca: opts?.busca ?? null,
    p_limit: opts?.limit ?? 20,
  });
  if (error) throw new Error(error.message);
  return (data as {
    id: string;
    username: string;
    display_name: string;
    role: string;
  }[]) ?? [];
}
