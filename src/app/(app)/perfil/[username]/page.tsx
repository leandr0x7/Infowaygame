"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { ArrowLeft } from "@/lib/icons/game";
import { createClient } from "@/lib/supabase/client";
import {
  ProfileHeader,
  StatsGrid,
  CertList,
  BadgesList,
  ProfileTurmaInfo,
  CodigoAlunoCard,
  type BadgeDisplay,
} from "@/components/profile/ProfileSections";
import { PublicProfileActions } from "@/components/profile/PublicProfileActions";
import { ProfileFriendsSection } from "@/components/profile/ProfileFriendsSection";
import { Card } from "@/components/ui/Card";
import type { Profile, Streak, ProgressoTrilha, Turma } from "@/types/database";
import { buildTurmaDisplayInfo } from "@/lib/data/turma";
import { isOnlineLastSeen } from "@/lib/presence/online";
import { PRESENCE_HEARTBEAT_MS } from "@/hooks/usePresenceHeartbeat";
import { fetchBadgesForProfile } from "@/lib/data/badges";

export default function PerfilPublicoPage() {
  const params = useParams();
  const router = useRouter();
  const username = decodeURIComponent(String(params.username ?? "")).trim();

  const [profile, setProfile] = useState<Profile | null>(null);
  const [streak, setStreak] = useState<Streak | null>(null);
  const [trilhas, setTrilhas] = useState<ProgressoTrilha[]>([]);
  const [badges, setBadges] = useState<BadgeDisplay[]>([]);
  const [badgesTotal, setBadgesTotal] = useState(0);
  const [turma, setTurma] = useState<Turma | null>(null);
  const [pontosArena, setPontosArena] = useState(0);
  const [posicaoArena, setPosicaoArena] = useState<number | null>(null);
  const [online, setOnline] = useState<boolean | null>(null);
  const [lastSeenAt, setLastSeenAt] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    if (!username) {
      setNotFound(true);
      setLoading(false);
      return;
    }

    let cancelled = false;
    const supabase = createClient();

    async function load(opts?: { silent?: boolean }) {
      if (!opts?.silent) setLoading(true);
      setNotFound(false);

      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) {
        router.replace("/login");
        return;
      }

      const { data: p, error } = await supabase
        .from("profiles")
        .select("*, last_seen_at")
        .ilike("username", username)
        .maybeSingle();

      if (cancelled) return;

      if (error || !p) {
        setNotFound(true);
        setProfile(null);
        setLoading(false);
        return;
      }

      const typed = p as Profile;
      setProfile(typed);
      setLastSeenAt(typed.last_seen_at ?? null);
      setOnline(isOnlineLastSeen(typed.last_seen_at));

      const [{ data: s }, { data: trilhasRpc }, { data: tempAtiva }, badgesList] =
        await Promise.all([
          supabase
            .from("streaks")
            .select("*")
            .eq("profile_id", typed.id)
            .maybeSingle(),
          supabase.rpc("get_progresso_trilhas_aluno", {
            p_profile_id: typed.id,
          }),
          supabase
            .from("arena_temporadas")
            .select("id")
            .eq("ativa", true)
            .maybeSingle(),
          fetchBadgesForProfile(supabase, typed.id),
        ]);

      if (cancelled) return;

      let pa = 0;
      let posicao: number | null = null;
      if (tempAtiva?.id) {
        const { data: ar } = await supabase
          .from("arena_ranking")
          .select("pontos_temporada")
          .eq("profile_id", typed.id)
          .eq("temporada_id", tempAtiva.id)
          .maybeSingle();
        pa = ar?.pontos_temporada ?? 0;

        if (!opts?.silent) {
          const { data: rankingRpc } = await supabase.rpc("listar_ranking_arena", {
            p_escopo: "global",
          });
          if (Array.isArray(rankingRpc)) {
            const row = (
              rankingRpc as { profile_id: string; posicao: number }[]
            ).find((r) => r.profile_id === typed.id);
            posicao = row?.posicao ?? null;
          }
        }
      }

      let turmaRow: Turma | null = null;
      if (typed.turma_id) {
        const { data: t } = await supabase
          .from("turmas")
          .select("*")
          .eq("id", typed.turma_id)
          .maybeSingle();
        turmaRow = (t as Turma | null) ?? null;
      }

      if (cancelled) return;

      setStreak(s as Streak | null);
      setTrilhas(
        ((trilhasRpc as ProgressoTrilha[] | null) ?? []).map((t) => ({
          ...t,
          profile_id: typed.id,
        }))
      );
      setBadges(badgesList.unlocked);
      setBadgesTotal(badgesList.totalCount);
      setTurma(turmaRow);
      setPontosArena(pa);
      if (posicao != null || !opts?.silent) {
        setPosicaoArena(posicao);
      }
      setLoading(false);
    }

    void load();
    const poll = setInterval(() => {
      void load({ silent: true });
    }, PRESENCE_HEARTBEAT_MS);
    return () => {
      cancelled = true;
      clearInterval(poll);
    };
  }, [username, router]);

  if (loading) {
    return (
      <Card className="text-center py-12">
        <p className="text-muted">Carregando perfil...</p>
      </Card>
    );
  }

  if (notFound || !profile) {
    return (
      <div className="space-y-4">
        <Link
          href="/pratica#ranking"
          className="inline-flex items-center gap-1 text-sm text-muted hover:text-foreground"
        >
          <ArrowLeft size={16} />
          Voltar à Arena
        </Link>
        <Card className="text-center py-12">
          <p className="font-semibold mb-1">Perfil não encontrado</p>
          <p className="text-sm text-muted">
            O usuário @{username} não existe ou foi removido.
          </p>
        </Card>
      </div>
    );
  }

  const isTeacher = profile.role === "teacher" || profile.role === "admin";
  const turmaInfo = buildTurmaDisplayInfo(profile, turma);

  return (
    <div>
      <Link
        href="/pratica#ranking"
        className="inline-flex items-center gap-1 text-sm text-muted hover:text-foreground mb-4"
      >
        <ArrowLeft size={16} />
        Voltar à Arena
      </Link>
      <ProfileHeader
        profile={profile}
        turmaLabel={turmaInfo.turmaLabel}
        online={online}
        lastSeenAt={lastSeenAt}
        pontosArena={pontosArena}
        isTop3Global={(posicaoArena ?? 99) <= 3}
      />
      {profile.codigo_aluno && (
        <CodigoAlunoCard codigo={profile.codigo_aluno} isOwn={false} />
      )}
      <PublicProfileActions
        profileId={profile.id}
        username={profile.username}
        displayName={profile.display_name}
        codigoAluno={profile.codigo_aluno}
      />
      <ProfileFriendsSection profileId={profile.id} />
      <ProfileTurmaInfo
        profile={profile}
        turmaInfo={turmaInfo}
        isTeacher={isTeacher}
      />
      <StatsGrid
        streak={streak}
        xpTotal={profile.xp_total}
        pontosArena={pontosArena}
        isTop3Global={(posicaoArena ?? 99) <= 3}
      />
      <CertList trilhas={trilhas} />
      <BadgesList badges={badges} totalCount={badgesTotal} />
    </div>
  );
}
