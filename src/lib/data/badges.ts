import type { SupabaseClient } from "@supabase/supabase-js";
import type { Badge } from "@/types/database";
import type { BadgeDisplay } from "@/components/profile/ProfileSections";

export type BadgesProfilePayload = {
  /** Catálogo completo com flag `desbloqueado` por badge. */
  all: BadgeDisplay[];
  unlocked: BadgeDisplay[];
  unlockedCount: number;
  totalCount: number;
  pendentesColetar: number;
};

/**
 * Carrega catálogo completo de conquistas + estado de desbloqueio do perfil.
 */
export async function fetchBadgesForProfile(
  supabase: SupabaseClient,
  profileId: string
): Promise<BadgesProfilePayload> {
  const [{ count: totalCount }, { data: catalogRows }, { data: unlockedRows }] =
    await Promise.all([
      supabase.from("badges").select("*", { count: "exact", head: true }),
      supabase.from("badges").select("*").order("created_at", { ascending: true }),
      supabase
        .from("badges_usuario")
        .select(
          "badge_id, desbloqueado_em, moedas_coletadas, badges(id, slug, nome, icone, criterio, recompensa_moedas, created_at)"
        )
        .eq("profile_id", profileId)
        .order("desbloqueado_em", { ascending: false }),
    ]);

  const unlockedById = new Map<string, BadgeDisplay>();
  let pendentesColetar = 0;
  for (const row of (unlockedRows as
    | {
        badge_id: string;
        desbloqueado_em: string;
        moedas_coletadas: boolean | null;
        badges: Badge | Badge[] | null;
      }[]
    | null) ?? []) {
    const badge = Array.isArray(row.badges) ? row.badges[0] : row.badges;
    if (!badge) continue;
    const coletada = Boolean(row.moedas_coletadas);
    if (!coletada) pendentesColetar += 1;
    unlockedById.set(badge.id, {
      ...badge,
      desbloqueado: true,
      desbloqueado_em: row.desbloqueado_em,
      moedas_coletadas: coletada,
      recompensa_moedas: badge.recompensa_moedas ?? 10,
    });
  }

  const catalog = (catalogRows as Badge[] | null) ?? [];
  const all: BadgeDisplay[] = catalog.map((badge) => {
    const unlocked = unlockedById.get(badge.id);
    if (unlocked) return unlocked;
    return {
      ...badge,
      desbloqueado: false,
      desbloqueado_em: null,
      moedas_coletadas: false,
      recompensa_moedas: badge.recompensa_moedas ?? 10,
    };
  });

  const unlocked = all.filter((b) => b.desbloqueado);

  return {
    all,
    unlocked,
    unlockedCount: unlocked.length,
    totalCount: totalCount ?? catalog.length,
    pendentesColetar,
  };
}

export async function coletarMoedasConquista(
  supabase: SupabaseClient,
  badgeId: string
) {
  const { data, error } = await supabase.rpc("coletar_moedas_conquista", {
    p_badge_id: badgeId,
  });
  if (error) throw error;
  return data as { ok: boolean; moedas_ganhas: number; moedas: number };
}

export async function coletarTodasMoedasConquistas(supabase: SupabaseClient) {
  const { data, error } = await supabase.rpc("coletar_todas_moedas_conquistas");
  if (error) throw error;
  return data as {
    ok: boolean;
    conquistas: number;
    moedas_ganhas: number;
    moedas: number;
  };
}
