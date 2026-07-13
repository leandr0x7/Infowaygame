import type { SupabaseClient } from "@supabase/supabase-js";
import type { Badge } from "@/types/database";
import type { BadgeDisplay } from "@/components/profile/ProfileSections";

export type BadgesProfilePayload = {
  /** Só as desbloqueadas — leve para a UI. */
  unlocked: BadgeDisplay[];
  unlockedCount: number;
  totalCount: number;
};

/**
 * Carrega apenas conquistas desbloqueadas + contagem total do catálogo.
 * Não baixa as ~200+ bloqueadas (evita peso no perfil).
 */
export async function fetchBadgesForProfile(
  supabase: SupabaseClient,
  profileId: string
): Promise<BadgesProfilePayload> {
  const [{ count: totalCount }, { data: unlockedRows }] = await Promise.all([
    supabase.from("badges").select("*", { count: "exact", head: true }),
    supabase
      .from("badges_usuario")
      .select("badge_id, desbloqueado_em, badges(id, slug, nome, icone, criterio, created_at)")
      .eq("profile_id", profileId)
      .order("desbloqueado_em", { ascending: false }),
  ]);

  const unlocked: BadgeDisplay[] = [];
  for (const row of (unlockedRows as
    | {
        badge_id: string;
        desbloqueado_em: string;
        badges: Badge | Badge[] | null;
      }[]
    | null) ?? []) {
    const badge = Array.isArray(row.badges) ? row.badges[0] : row.badges;
    if (!badge) continue;
    unlocked.push({
      ...badge,
      desbloqueado: true,
      desbloqueado_em: row.desbloqueado_em,
    });
  }

  return {
    unlocked,
    unlockedCount: unlocked.length,
    totalCount: totalCount ?? 0,
  };
}
