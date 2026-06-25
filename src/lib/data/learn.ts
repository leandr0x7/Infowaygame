import { createClient, getSessionUser } from "@/lib/supabase/server";
import type { Profile, Streak } from "@/types/database";
import {
  fetchLearnHome,
  fetchLearnPathData,
  type LearnHome,
  type LearnPathData,
  type TrilhaResumo,
} from "@/lib/data/learn-core";

export type { LearnHome, LearnPathData, TrilhaResumo };

export async function getCurrentUserProfile(): Promise<{
  profile: Profile | null;
  streak: Streak | null;
}> {
  const user = await getSessionUser();

  if (!user) return { profile: null, streak: null };

  const supabase = await createClient();

  const { data: profile } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .single();

  const { data: streak } = await supabase
    .from("streaks")
    .select("*")
    .eq("profile_id", user.id)
    .single();

  return {
    profile: profile as Profile | null,
    streak: streak as Streak | null,
  };
}

/** Home do "Aprender" via server client (pode falhar no Edge/Windows). */
export async function getLearnHome(userId: string, trilhaSlug?: string) {
  const supabase = await createClient();
  return fetchLearnHome(supabase, userId, trilhaSlug);
}

export async function getLearnPathData(userId: string, trilhaId?: string) {
  const supabase = await createClient();
  return fetchLearnPathData(supabase, userId, trilhaId);
}
