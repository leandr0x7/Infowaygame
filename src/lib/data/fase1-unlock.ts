import type { SupabaseClient } from "@supabase/supabase-js";

/** Verifica se o aluno concluiu 100% das 7 trilhas essenciais (RPC). */
export async function fetchFase1Concluida(
  supabase: SupabaseClient,
  profileId: string
): Promise<boolean> {
  const { data, error } = await supabase.rpc("aluno_concluiu_fase1", {
    p_profile_id: profileId,
  });

  if (error) {
    console.error("[aluno_concluiu_fase1]", error.message);
    return false;
  }

  return data === true;
}

/** Informática Concurso liberada: concluiu as essenciais OU teve o pedido aprovado. */
export async function fetchAvancadaLiberada(
  supabase: SupabaseClient,
  profileId: string
): Promise<boolean> {
  const { data, error } = await supabase.rpc("avancada_liberada", {
    p_profile_id: profileId,
  });
  if (error) {
    console.error("[avancada_liberada]", error.message);
    return false;
  }
  return data === true;
}
