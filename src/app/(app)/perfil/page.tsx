"use client";

import { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { Settings, LogOut, LifeBuoy } from "@/lib/icons/game";
import { createClient } from "@/lib/supabase/client";
import { signOutAndGoLogin } from "@/lib/auth/sign-out-client";
import { Button } from "@/components/ui/Button";
import { feedbackSpring } from "@/lib/motion/presets";
import {
  ProfileHeader,
  StatsGrid,
  CertList,
  BadgesList,
  ProfileTurmaInfo,
  CodigoAlunoCard,
  type BadgeDisplay,
} from "@/components/profile/ProfileSections";
import { ProfileFriendsSection } from "@/components/profile/ProfileFriendsSection";
import type { Profile, Streak, ProgressoTrilha, Turma } from "@/types/database";
import { buildTurmaDisplayInfo } from "@/lib/data/turma";
import { fetchBadgesForProfile } from "@/lib/data/badges";

export default function PerfilPage() {
  const router = useRouter();
  const [userId, setUserId] = useState<string | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [streak, setStreak] = useState<Streak | null>(null);
  const [trilhas, setTrilhas] = useState<ProgressoTrilha[]>([]);
  const [badges, setBadges] = useState<BadgeDisplay[]>([]);
  const [badgesTotal, setBadgesTotal] = useState(0);
  const [turmaData, setTurmaData] = useState<Turma | null>(null);
  const [pontosArena, setPontosArena] = useState(0);
  const [posicaoArena, setPosicaoArena] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  const handleLogout = useCallback(async () => {
    setLoggingOut(true);
    await signOutAndGoLogin();
  }, []);

  const handleAvatarChange = useCallback((url: string) => {
    setProfile((p) => (p ? { ...p, avatar_url: url } : p));
  }, []);

  useEffect(() => {
    let cancelled = false;
    const supabase = createClient();

    async function load() {
      setLoadError(null);

      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) {
        router.replace("/login");
        return;
      }

      if (cancelled) return;
      setUserId(user.id);

      const { data: p, error: profileError } = await supabase
        .from("profiles")
        .select("*")
        .eq("id", user.id)
        .maybeSingle();

      if (cancelled) return;

      if (profileError) {
        console.error("[perfil] erro ao carregar profile:", profileError);
        setLoadError("Não foi possível carregar seu perfil. Tente novamente.");
        setLoading(false);
        return;
      }

      const [
        { data: s },
        { data: trilhasRpc },
        { data: tempAtiva },
        badgesList,
      ] = await Promise.all([
        supabase
          .from("streaks")
          .select("*")
          .eq("profile_id", user.id)
          .maybeSingle(),
        supabase.rpc("get_progresso_trilhas_aluno", {
          p_profile_id: user.id,
        }),
        supabase
          .from("arena_temporadas")
          .select("id")
          .eq("ativa", true)
          .maybeSingle(),
        fetchBadgesForProfile(supabase, user.id),
      ]);

      let pa = 0;
      let posicao: number | null = null;
      if (tempAtiva?.id) {
        const { data: ar } = await supabase
          .from("arena_ranking")
          .select("pontos_temporada")
          .eq("profile_id", user.id)
          .eq("temporada_id", tempAtiva.id)
          .maybeSingle();
        pa = ar?.pontos_temporada ?? 0;

        const { data: rankingRpc } = await supabase.rpc("listar_ranking_arena", {
          p_escopo: "global",
        });
        if (Array.isArray(rankingRpc)) {
          const me = (
            rankingRpc as { profile_id: string; posicao: number }[]
          ).find((row) => row.profile_id === user.id);
          posicao = me?.posicao ?? null;
        }
      }

      let turma: Turma | null = null;
      if (p?.turma_id) {
        const { data: t } = await supabase
          .from("turmas")
          .select("*")
          .eq("id", p.turma_id)
          .maybeSingle();
        turma = (t as Turma | null) ?? null;
      }

      if (cancelled) return;

      setProfile(p as Profile | null);
      setStreak(s as Streak | null);
      setTrilhas(
        ((trilhasRpc as ProgressoTrilha[] | null) ?? []).map((t) => ({
          ...t,
          profile_id: user.id,
        }))
      );
      setBadges(badgesList.unlocked);
      setBadgesTotal(badgesList.totalCount);
      setTurmaData(turma);
      setPontosArena(pa);
      setPosicaoArena(posicao);
      setLoading(false);
    }

    void load();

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
  }, [router, reloadKey]);

  if (loadError) {
    return (
      <div className="space-y-4 py-8 text-center">
        <p className="font-semibold">{loadError}</p>
        <Button
          type="button"
          variant="duolingo"
          onClick={() => {
            setLoadError(null);
            setLoading(true);
            setReloadKey((k) => k + 1);
          }}
        >
          Tentar de novo
        </Button>
      </div>
    );
  }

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
          <button
            type="button"
            onClick={() => setShowLogoutConfirm(true)}
            className="p-2 rounded-xl hover:bg-surface-elevated"
            title="Sair"
            aria-label="Sair da conta"
          >
            <LogOut size={20} className="text-muted" />
          </button>
        </div>
      </div>

      <AnimatePresence>
        {showLogoutConfirm && (
          <>
            <motion.button
              type="button"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="bottom-sheet-backdrop bg-black/50"
              aria-label="Fechar"
              onClick={() => !loggingOut && setShowLogoutConfirm(false)}
            />
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-labelledby="logout-dialog-title"
              initial={{ y: "100%" }}
              animate={{ y: 0 }}
              exit={{ y: "100%" }}
              transition={feedbackSpring}
              className="bottom-sheet mx-auto max-w-lg rounded-t-3xl border border-surface-border bg-surface-elevated p-6 pb-10 shadow-2xl"
            >
              <div className="mx-auto mb-4 h-1 w-12 rounded-full bg-surface-border" />
              <div className="flex flex-col items-center gap-3 text-center">
                <div className="flex h-14 w-14 items-center justify-center rounded-full bg-surface-border/60">
                  <LogOut size={28} className="text-muted" />
                </div>
                <h2 id="logout-dialog-title" className="text-xl font-bold">
                  Sair da conta?
                </h2>
                <p className="text-sm text-muted">
                  Tem certeza que deseja sair? Você precisará fazer login
                  novamente para continuar.
                </p>
                <div className="mt-2 flex w-full gap-3">
                  <Button
                    fullWidth
                    variant="ghost"
                    onClick={() => setShowLogoutConfirm(false)}
                    disabled={loggingOut}
                  >
                    Cancelar
                  </Button>
                  <Button
                    fullWidth
                    variant="duolingo"
                    onClick={() => void handleLogout()}
                    disabled={loggingOut}
                  >
                    {loggingOut ? "Saindo…" : "Sair"}
                  </Button>
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      <ProfileHeader
        profile={profile}
        isOwn
        turmaLabel={turmaInfo.turmaLabel}
        onAvatarChange={handleAvatarChange}
        pontosArena={pontosArena}
        isTop3Global={(posicaoArena ?? 99) <= 3}
      />
      {profile.codigo_aluno && <CodigoAlunoCard codigo={profile.codigo_aluno} />}

      <ProfileFriendsSection profileId={profile.id} isOwn />
      <ProfileTurmaInfo
        profile={profile}
        turmaInfo={turmaInfo}
        isTeacher={isTeacher}
      />
      <StatsGrid
        streak={streak}
        xpTotal={profile.xp_total ?? 0}
        pontosArena={pontosArena}
        isTop3Global={(posicaoArena ?? 99) <= 3}
      />
      <Link
        href={`/perfil/${encodeURIComponent(profile.username)}`}
        className="mb-4 inline-flex text-sm text-accent font-medium hover:underline"
      >
        Ver meu perfil público →
      </Link>
      <CertList trilhas={trilhas} />
      <BadgesList badges={badges} totalCount={badgesTotal} />
    </div>
  );
}
