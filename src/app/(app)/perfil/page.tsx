"use client";

import { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Settings, LogOut, LifeBuoy } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import {
  ProfileHeader,
  StatsGrid,
  CertList,
  ProfileTurmaInfo,
  CodigoAlunoCard,
} from "@/components/profile/ProfileSections";
import type { Profile, Streak, ProgressoTrilha, Turma } from "@/types/database";
import { buildTurmaDisplayInfo } from "@/lib/data/turma";
import { useArenaRanking } from "@/hooks/useArenaRanking";

export default function PerfilPage() {
  const router = useRouter();
  const { data: arenaRanking } = useArenaRanking();
  const [userId, setUserId] = useState<string | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [streak, setStreak] = useState<Streak | null>(null);
  const [trilhas, setTrilhas] = useState<ProgressoTrilha[]>([]);
  const [turmaData, setTurmaData] = useState<Turma | null>(null);
  const [loading, setLoading] = useState(true);

  const handleAvatarChange = useCallback((url: string) => {
    setProfile((p) => (p ? { ...p, avatar_url: url } : p));
  }, []);

  useEffect(() => {
    let cancelled = false;
    const supabase = createClient();

    async function load() {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) {
        router.replace("/login");
        return;
      }

      if (cancelled) return;
      setUserId(user.id);

      const { data: p } = await supabase
        .from("profiles")
        .select("*")
        .eq("id", user.id)
        .single();

      const { data: s } = await supabase
        .from("streaks")
        .select("*")
        .eq("profile_id", user.id)
        .single();

      const { data: prog } = await supabase
        .from("progresso_trilhas")
        .select("*")
        .eq("profile_id", user.id);

      let turma: Turma | null = null;
      if (p?.turma_id) {
        const { data: t } = await supabase
          .from("turmas")
          .select("*")
          .eq("id", p.turma_id)
          .single();
        turma = (t as Turma | null) ?? null;
      }

      if (cancelled) return;

      setProfile(p as Profile | null);
      setStreak(s as Streak | null);
      setTrilhas((prog as ProgressoTrilha[]) ?? []);
      setTurmaData(turma);
      setLoading(false);
    }

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!session?.user) {
        router.replace("/login");
        return;
      }
      setLoading(true);
      void load();
    });

    return () => {
      cancelled = true;
      subscription.unsubscribe();
    };
  }, [router]);

  if (loading) {
    return (
      <div className="space-y-4 py-8 animate-pulse">
        <div className="h-24 w-24 rounded-full bg-surface-elevated mx-auto" />
        <div className="h-4 bg-surface-elevated rounded w-32 mx-auto" />
        <div className="grid grid-cols-3 gap-2 mt-6">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-20 bg-surface-elevated rounded-2xl" />
          ))}
        </div>
      </div>
    );
  }

  const isTeacher =
    profile?.role === "teacher" || profile?.role === "admin";

  if (!profile) {
    return (
      <div>
        <h1 className="text-xl font-bold mb-4">Perfil</h1>
        <div className="rounded-2xl border border-surface-border bg-surface p-6 space-y-3">
          <p className="font-medium">Perfil ainda não configurado</p>
          <p className="text-sm text-muted">
            Você está logado, mas falta criar o registro em{" "}
            <code className="text-accent">profiles</code> no Supabase. Isso é
            normal quando o usuário foi criado direto no Dashboard.
          </p>
          <ol className="text-sm text-muted list-decimal list-inside space-y-1">
            <li>Supabase → Authentication → Users → copie o UUID do seu usuário</li>
            <li>Supabase → SQL Editor → rode o script{" "}
              <code className="text-accent">supabase/manual_user_setup.sql</code>
            </li>
            <li>Troque <code className="text-accent">COLE_O_UUID_AQUI</code> pelo UUID</li>
          </ol>
          {userId && (
            <p className="text-xs text-muted">
              Seu ID: <code className="text-accent">{userId}</code>
            </p>
          )}
        </div>
      </div>
    );
  }

  const turmaInfo = buildTurmaDisplayInfo(profile, turmaData);

  return (
    <div>
      <div className="flex items-center justify-between mb-2">
        <h1 className="text-xl font-bold">Perfil</h1>
        <div className="flex gap-2">
          <Link
            href="/suporte"
            className="p-2 rounded-xl hover:bg-surface-elevated"
            title="Suporte"
          >
            <LifeBuoy size={20} className="text-muted" />
          </Link>
          {isTeacher && (
            <Link
              href="/professor"
              className="p-2 rounded-xl hover:bg-surface-elevated"
            >
              <Settings size={20} className="text-muted" />
            </Link>
          )}
          <form action="/auth/signout" method="post">
            <button
              type="submit"
              className="p-2 rounded-xl hover:bg-surface-elevated"
            >
              <LogOut size={20} className="text-muted" />
            </button>
          </form>
        </div>
      </div>

      <ProfileHeader
        profile={profile}
        isOwn
        turmaLabel={turmaInfo.turmaLabel}
        onAvatarChange={handleAvatarChange}
      />
      {profile.codigo_aluno && <CodigoAlunoCard codigo={profile.codigo_aluno} />}
      <ProfileTurmaInfo
        profile={profile}
        turmaInfo={turmaInfo}
        isTeacher={isTeacher}
      />
      <StatsGrid
        streak={streak}
        xpTotal={profile.xp_total ?? 0}
        pontosArena={arenaRanking?.pontos_temporada ?? 0}
        isTop3Global={(arenaRanking?.posicao ?? 99) <= 3}
      />
      <Link
        href={`/perfil/${encodeURIComponent(profile.username)}`}
        className="mb-4 inline-flex text-sm text-accent font-medium hover:underline"
      >
        Ver meu perfil público →
      </Link>
      <CertList trilhas={trilhas} />
    </div>
  );
}
