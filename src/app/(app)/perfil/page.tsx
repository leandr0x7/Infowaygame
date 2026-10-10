"use client";

import type { PerfilCosmeticos } from "@/components/profile/ProfileSections";
import { setLendarioAtivo } from "@/lib/gamification/patentes";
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
  CodigoAlunoCard,
  ProfileBioBlock,
  type BadgeDisplay,
} from "@/components/profile/ProfileSections";
import { EditProfileSheet } from "@/components/profile/EditProfileSheet";
import { ProfileFriendsSection } from "@/components/profile/ProfileFriendsSection";
import { ProfileEmblemasMarcoSection } from "@/components/profile/ProfileEmblemasMarcoSection";
import type { Profile, Streak, ProgressoTrilha, Turma } from "@/types/database";
import { buildTurmaDisplayInfo } from "@/lib/data/turma";
import {
  fetchBadgesForProfile,
  coletarMoedasConquista,
  coletarTodasMoedasConquistas,
} from "@/lib/data/badges";
import {
  listarEmblemasMarcoPerfil,
  type EmblemaMarco,
} from "@/lib/data/emblemas-marco";
import type { LojaItem } from "@/types/database";
import { useMainScrollMemory } from "@/lib/page-session";

export default function PerfilPage() {
  useMainScrollMemory("perfil");
  const router = useRouter();
  const [userId, setUserId] = useState<string | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [streak, setStreak] = useState<Streak | null>(null);
  const [trilhas, setTrilhas] = useState<ProgressoTrilha[]>([]);
  const [badges, setBadges] = useState<BadgeDisplay[]>([]);
  const [badgesTotal, setBadgesTotal] = useState(0);
  const [coletando, setColetando] = useState(false);
  const [tagTexto, setTagTexto] = useState<string | null>(null);
  const [tagTone, setTagTone] = useState<string | null>(null);
  const [cosmeticos, setCosmeticos] = useState<PerfilCosmeticos | null>(null);
  const [molduraCss, setMolduraCss] = useState<string | null>(null);
  const [turmaData, setTurmaData] = useState<Turma | null>(null);
  const [pontosArena, setPontosArena] = useState(0);
  const [emblemaMarcoAtivo, setEmblemaMarcoAtivo] = useState<EmblemaMarco | null>(
    null
  );
  const [posicaoArena, setPosicaoArena] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);
  const [showEditProfile, setShowEditProfile] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  const handleLogout = useCallback(async () => {
    setLoggingOut(true);
    await signOutAndGoLogin();
  }, []);

  const handleAvatarChange = useCallback((url: string) => {
    setProfile((p) => (p ? { ...p, avatar_url: url } : p));
  }, []);

  const handleNameChange = useCallback((nome: string) => {
    setProfile((p) =>
      p ? { ...p, display_name: nome, nome_completo: nome } : p
    );
  }, []);

  const handleBioChange = useCallback((bio: string | null) => {
    setProfile((p) => (p ? { ...p, bio } : p));
  }, []);

  const handleTokensChange = useCallback((tokens: number) => {
    setProfile((p) => (p ? { ...p, tokens_troca_nome: tokens } : p));
  }, []);

  const refreshCosmetics = useCallback(
    async (p: Profile, supabase: ReturnType<typeof createClient>) => {
      const ids = [
        p.tag_equipada_id,
        p.moldura_equipada_id,
        p.banner_equipado_id,
        p.efeito_nome_equipado_id,
        p.medalha_equipada_id,
      ].filter(Boolean) as string[];
      if (ids.length === 0) {
        setTagTexto(null);
        setTagTone(null);
        setMolduraCss(null);
        setCosmeticos(null);
        return;
      }
      const { data } = await supabase
        .from("loja_itens")
        .select("id, tipo, payload")
        .in("id", ids);
      const rows = (data as Pick<LojaItem, "id" | "tipo" | "payload">[] | null) ?? [];
      const tag = rows.find((r) => r.tipo === "tag");
      const moldura = rows.find((r) => r.tipo === "moldura");
      setTagTexto((tag?.payload?.texto as string) ?? null);
      setTagTone((tag?.payload?.tone as string) ?? null);
      setMolduraCss((moldura?.payload?.cssClass as string) ?? null);
      setCosmeticos({
        bannerEstilo: (rows.find((r) => r.tipo === "banner")?.payload?.estilo as string) ?? null,
        efeitoNome: (rows.find((r) => r.tipo === "efeito_nome")?.payload?.classe as string) ?? null,
        medalha: rows.find((r) => r.tipo === "medalha")?.payload ?? null,
      });
    },
    []
  );

  const handleColetar = useCallback(
    async (badgeId: string) => {
      const supabase = createClient();
      setColetando(true);
      try {
        const res = await coletarMoedasConquista(supabase, badgeId);
        setBadges((prev) =>
          prev.map((b) =>
            b.id === badgeId ? { ...b, moedas_coletadas: true } : b
          )
        );
        setProfile((p) => (p ? { ...p, moedas: res.moedas } : p));
        window.dispatchEvent(new Event("profile-stats-changed"));
      } catch (e) {
        console.error("[perfil] coletar moedas:", e);
      } finally {
        setColetando(false);
      }
    },
    []
  );

  const handleColetarTodas = useCallback(async () => {
    const supabase = createClient();
    setColetando(true);
    try {
      const res = await coletarTodasMoedasConquistas(supabase);
      setBadges((prev) =>
        prev.map((b) => ({ ...b, moedas_coletadas: true }))
      );
      setProfile((p) => (p ? { ...p, moedas: res.moedas } : p));
      window.dispatchEvent(new Event("profile-stats-changed"));
    } catch (e) {
      console.error("[perfil] coletar todas:", e);
    } finally {
      setColetando(false);
    }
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

      await supabase.rpc("sincronizar_ofensiva");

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
        emblemasMarco,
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
        listarEmblemasMarcoPerfil(supabase, user.id).catch(() => [] as EmblemaMarco[]),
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

        const [{ data: posicaoRpc }, { data: lend }] = await Promise.all([
          supabase.rpc("obter_posicao_ranking_arena", { p_profile_id: user.id }),
          supabase.rpc("arena_lendario_ativo"),
        ]);
        setLendarioAtivo(lend === true);
        if (typeof posicaoRpc === "number") posicao = posicaoRpc;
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
      setBadges(badgesList.all);
      setBadgesTotal(badgesList.totalCount);
      setTurmaData(turma);
      setPontosArena(pa);
      setPosicaoArena(posicao);
      setEmblemaMarcoAtivo(
        emblemasMarco.find((e) => e.ativo_nome) ?? null
      );
      if (p) await refreshCosmetics(p as Profile, supabase);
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
  }, [router, reloadKey, refreshCosmetics]);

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
        onEditProfile={() => setShowEditProfile(true)}
        pontosArena={pontosArena}
        isTop3Global={posicaoArena}
        tagTexto={tagTexto}
        tagTone={tagTone}
        molduraCssClass={molduraCss}
        cosmeticos={cosmeticos}
        emblemaMarco={emblemaMarcoAtivo}
      />
      <ProfileBioBlock bio={profile.bio} />
      <EditProfileSheet
        open={showEditProfile}
        profile={profile}
        onClose={() => setShowEditProfile(false)}
        onAvatarChange={handleAvatarChange}
        onNameChange={handleNameChange}
        onBioChange={handleBioChange}
        onTokensChange={handleTokensChange}
      />
      {profile.codigo_aluno && (
        <CodigoAlunoCard codigo={profile.codigo_aluno} isOwn />
      )}

      <ProfileFriendsSection profileId={profile.id} isOwn />
      <ProfileEmblemasMarcoSection
        profileId={profile.id}
        isOwn
        onAtivoChange={setEmblemaMarcoAtivo}
      />
      <StatsGrid
        streak={streak}
        xpTotal={profile.xp_total ?? 0}
        pontosArena={pontosArena}
        isTop3Global={posicaoArena}
      />
      <CertList trilhas={trilhas} />
      <BadgesList
        badges={badges}
        totalCount={badgesTotal}
        isOwn
        coletando={coletando}
        onColetar={handleColetar}
        onColetarTodas={handleColetarTodas}
      />
    </div>
  );
}
