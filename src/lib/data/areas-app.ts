import type { SupabaseClient } from "@supabase/supabase-js";

export type AreaAppChave =
  | "loja"
  | "computador_atividades"
  | "computador_online"
  | "snowboard";

export interface AreaApp {
  chave: AreaAppChave;
  titulo: string;
  descricao: string;
  bloqueado: boolean;
  ordem: number;
  atualizado_em: string;
}

/** Fallback se o banco não responder — igual ao estado atual do código. */
export const DEFAULT_AREA_BLOQUEADA: Record<AreaAppChave, boolean> = {
  loja: true,
  computador_atividades: true,
  computador_online: false,
  snowboard: false,
};

const CHAVES: AreaAppChave[] = [
  "loja",
  "computador_atividades",
  "computador_online",
  "snowboard",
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

export async function listarAreasApp(
  supabase: SupabaseClient
): Promise<AreaApp[]> {
  const { data, error } = await supabase
    .from("areas_app")
    .select("chave, titulo, descricao, bloqueado, ordem, atualizado_em")
    .order("ordem", { ascending: true });
  if (error) throw new Error(error.message);
  return (data ?? []).filter((r) => isAreaAppChave(String(r.chave))) as AreaApp[];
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
