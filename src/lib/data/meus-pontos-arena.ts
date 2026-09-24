import type { SupabaseClient } from "@supabase/supabase-js";

/** PA da temporada ativa — uma linha, sem montar o ranking. */
export async function fetchMeusPontosArena(
  supabase: SupabaseClient,
  userId: string
): Promise<number> {
  const { data: temp } = await supabase
    .from("arena_temporadas")
    .select("id")
    .eq("ativa", true)
    .maybeSingle();
  if (!temp?.id) return 0;

  const { data } = await supabase
    .from("arena_ranking")
    .select("pontos_temporada")
    .eq("profile_id", userId)
    .eq("temporada_id", temp.id)
    .maybeSingle();

  return data?.pontos_temporada ?? 0;
}
