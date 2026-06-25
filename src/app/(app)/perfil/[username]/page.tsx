import { notFound } from "next/navigation";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import {
  ProfileHeader,
  StatsGrid,
  CertList,
  ProfileTurmaInfo,
} from "@/components/profile/ProfileSections";
import type { Profile, Streak, ProgressoTrilha, Turma } from "@/types/database";
import { buildTurmaDisplayInfo } from "@/lib/data/turma";

interface Props {
  params: Promise<{ username: string }>;
}

export default async function PerfilPublicoPage({ params }: Props) {
  const { username } = await params;
  const supabase = await createClient();

  const { data: profile } = await supabase
    .from("profiles")
    .select("*")
    .eq("username", username)
    .single();

  if (!profile) notFound();

  const { data: streak } = await supabase
    .from("streaks")
    .select("*")
    .eq("profile_id", profile.id)
    .single();

  const { data: trilhas } = await supabase
    .from("progresso_trilhas")
    .select("*")
    .eq("profile_id", profile.id);

  let turma: Turma | null = null;
  if (profile.turma_id) {
    const { data: turmaRow } = await supabase
      .from("turmas")
      .select("*")
      .eq("id", profile.turma_id)
      .single();
    turma = (turmaRow as Turma | null) ?? null;
  }

  const typedProfile = profile as Profile;
  const isTeacher =
    typedProfile.role === "teacher" || typedProfile.role === "admin";
  const turmaInfo = buildTurmaDisplayInfo(typedProfile, turma);

  return (
    <div>
      <Link
        href="/ranking"
        className="inline-flex items-center gap-1 text-sm text-muted hover:text-foreground mb-4"
      >
        <ArrowLeft size={16} />
        Voltar ao ranking
      </Link>
      <ProfileHeader profile={typedProfile} turmaLabel={turmaInfo.turmaLabel} />
      <ProfileTurmaInfo
        profile={typedProfile}
        turmaInfo={turmaInfo}
        isTeacher={isTeacher}
      />
      <StatsGrid
        streak={streak as Streak | null}
        xpTotal={profile.xp_total}
      />
      <CertList trilhas={(trilhas as ProgressoTrilha[]) ?? []} />
    </div>
  );
}
