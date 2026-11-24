"use client";

import { setLendarioAtivo, setLendarioEhAluno } from "@/lib/gamification/patentes";
import { Suspense, useCallback, useEffect, useState } from "react";
import dynamic from "next/dynamic";
import { usePathname } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { isDiaStreakAtRisk, diasStreakAtivos } from "@/lib/gamification/streak";
import { ArenaFocusProvider, useArenaFocus } from "@/contexts/ArenaFocusContext";
import { ArenaMatchmakingProvider } from "@/contexts/ArenaMatchmakingContext";
import { HistoryBackProvider } from "@/contexts/HistoryBackContext";
import { TopStatsBar } from "./TopStatsBar";
import { BottomNav } from "./BottomNav";
import { StreakAlertToast } from "@/components/notifications/StreakAlertToast";
import { AreaTourHost } from "@/components/onboarding/AreaTourHost";
import { InstallAppPrompt } from "@/components/pwa/InstallAppPrompt";
import { OfensivaPerdidaModal } from "@/components/notifications/OfensivaPerdidaModal";
import { usePresenceHeartbeat } from "@/hooks/usePresenceHeartbeat";
import { useCurso } from "@/hooks/useCurso";
import { fetchMeusPontosArena } from "@/lib/data/meus-pontos-arena";
import { scheduleIdle } from "@/lib/idle";
import { useKeepFocusedFieldVisible } from "@/hooks/useKeyboardOpen";

const GlobalSocialOverlays = dynamic(
  () =>
    import("@/components/notifications/GlobalSocialOverlays").then((m) => ({
      default: m.GlobalSocialOverlays,
    })),
  { ssr: false }
);

interface AppShellProps {
  children: React.ReactNode;
  showStats?: boolean;
}

const STATS_CACHE_TTL_MS = 60_000;
let statsLoadedAt = 0;
let statsInflight: Promise<void> | null = null;

function AppShellInner({ children, showStats = true }: AppShellProps) {
  usePresenceHeartbeat();
  useCurso(); // aplica a cor do curso no app
  useKeepFocusedFieldVisible();
  const pathname = usePathname();
  const { isActive: arenaFocusActive } = useArenaFocus();

  const [xp, setXp] = useState(0);
  const [moedas, setMoedas] = useState(0);
  const [role, setRole] = useState<string | null>(null);
  const [streak, setStreak] = useState(0);
  const [ultimoDiaAtivo, setUltimoDiaAtivo] = useState<string | null>(null);
  const [ultimoGapDias, setUltimoGapDias] = useState(0);
  const [pontosArena, setPontosArena] = useState(0);
  const [posicaoArena, setPosicaoArena] = useState<number | null>(null);
  const [toastDismissed, setToastDismissed] = useState(false);
  const [socialOn, setSocialOn] = useState(false);

  useEffect(() => scheduleIdle(() => setSocialOn(true), 2000), []);

  const loadStats = useCallback(async (force = false) => {
    if (!force && Date.now() - statsLoadedAt < STATS_CACHE_TTL_MS) return;
    if (statsInflight) return statsInflight;

    statsInflight = (async () => {
    const supabase = createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) {
      setXp(0);
      setMoedas(0);
      setRole(null);
      setStreak(0);
      setUltimoDiaAtivo(null);
      setUltimoGapDias(0);
      setPontosArena(0);
      setPosicaoArena(null);
      return;
    }

    const [{ data: profile }, { data: streakRow }, pontos] = await Promise.all([
      supabase.from("profiles").select("xp_total, moedas, role").eq("id", user.id).maybeSingle(),
      supabase
        .from("streaks")
        .select(
          "semanas_consecutivas, ultima_semana_ativa, dias_consecutivos, ultimo_dia_ativo, ultimo_gap_dias"
        )
        .eq("profile_id", user.id)
        .maybeSingle(),
      fetchMeusPontosArena(supabase, user.id),
    ]);

    setXp(profile?.xp_total ?? 0);
    setMoedas(profile?.moedas ?? 0);
    setRole(profile?.role ?? null);
    setStreak(
      diasStreakAtivos(
        streakRow as {
          dias_consecutivos?: number;
          semanas_consecutivas?: number;
          ultimo_dia_ativo?: string | null;
        } | null,
        new Date(),
        profile?.role
      )
    );
    setUltimoDiaAtivo(streakRow?.ultimo_dia_ativo ?? null);
    setUltimoGapDias(streakRow?.ultimo_gap_dias ?? 0);
    setPontosArena(pontos);
    statsLoadedAt = Date.now();

    scheduleIdle(() => {
      void (async () => {
        await Promise.all([
          supabase.rpc("sincronizar_ofensiva"),
          supabase.rpc("sincronizar_notificacoes_conquistas"),
        ]);
        const [{ data: pos }, { data: lend }, { data: lendAluno }] =
          await Promise.all([
            supabase.rpc("obter_posicao_ranking_arena", { p_profile_id: user.id }),
            supabase.rpc("arena_lendario_ativo"),
            supabase.rpc("arena_lendario_eh_aluno"),
          ]);
        setLendarioAtivo(lend === true);
        setLendarioEhAluno(lendAluno === true);
        if (typeof pos === "number") setPosicaoArena(pos);

        const { data: streakFresh } = await supabase
          .from("streaks")
          .select(
            "semanas_consecutivas, ultima_semana_ativa, dias_consecutivos, ultimo_dia_ativo, ultimo_gap_dias"
          )
          .eq("profile_id", user.id)
          .maybeSingle();
        if (streakFresh) {
          setStreak(
            diasStreakAtivos(
              streakFresh as {
                dias_consecutivos?: number;
                semanas_consecutivas?: number;
                ultimo_dia_ativo?: string | null;
              },
              new Date(),
              profile?.role
            )
          );
          setUltimoDiaAtivo(streakFresh.ultimo_dia_ativo ?? null);
          setUltimoGapDias(streakFresh.ultimo_gap_dias ?? 0);
        }
      })();
    }, 2200);
    })().finally(() => {
      statsInflight = null;
    });

    return statsInflight;
  }, []);

  useEffect(() => {
    const supabase = createClient();

    loadStats();

    const onStatsChange = () => {
      void loadStats(true);
    };
    window.addEventListener("profile-stats-changed", onStatsChange);

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      if (session?.user) {
        void loadStats(true);
      } else {
        statsLoadedAt = 0;
        setXp(0);
        setMoedas(0);
        setRole(null);
        setStreak(0);
        setUltimoDiaAtivo(null);
        setUltimoGapDias(0);
        setPontosArena(0);
        setPosicaoArena(null);
      }
    });

    return () => {
      window.removeEventListener("profile-stats-changed", onStatsChange);
      subscription.unsubscribe();
    };
  }, [loadStats]);

  const streakAtRisk =
    !toastDismissed && isDiaStreakAtRisk(streak, ultimoDiaAtivo, new Date(), role);

  const isGameRoute = pathname.startsWith("/jogo/");
  const isWordEditor =
    pathname.startsWith("/aprender/computador/word-online/") &&
    pathname !== "/aprender/computador/word-online";
  // Campeonato e dinâmica usam a tela larga no computador (chave e placar lado a lado)
  const telaLarga = pathname.startsWith("/pratica/campeonato") || pathname.startsWith("/pratica/dinamica");
  // Telas de perguntas (Treino, Kids, trilhas, Competição, Duelo): coluna mais larga em desktop e TV; no celular segue igual
  const telaTreino =
    pathname.startsWith("/pratica/treino") ||
    pathname.startsWith("/pratica/competicao") ||
    pathname.startsWith("/pratica/duelo") ||
    pathname.startsWith("/quiz/");
  const hideChrome = arenaFocusActive || isGameRoute || isWordEditor;
  const isImmersive = isGameRoute || isWordEditor;
  // Foto de fundo muda por área do app (globals.css: .fundo-curso[data-area]).
  const areaFundo = pathname.startsWith("/pratica")
    ? "arena"
    : /^\/(perfil|amigos|cla|ranking|notificacoes|loja|suporte)/.test(pathname)
      ? "social"
      : "aprender";

  return (
    <>
      <div
        data-area={areaFundo}
        className={`app-shell-viewport fundo-curso flex flex-col bg-background ${
          isImmersive ? "fixed inset-0 z-30 overflow-hidden" : ""
        }`}
      >
        {socialOn ? (
          <Suspense fallback={null}>
            <GlobalSocialOverlays />
          </Suspense>
        ) : null}
        <StreakAlertToast
          visible={streakAtRisk && !hideChrome}
          streak={streak}
          onDismiss={() => setToastDismissed(true)}
        />
        {showStats && (
          <header className={`top-stats-bar-slot ${hideChrome ? "hidden" : ""}`}>
            <TopStatsBar
              xp={xp}
              moedas={moedas}
              streak={streak}
              role={role}
              ultimoDiaAtivo={ultimoDiaAtivo}
              ultimoGapDias={ultimoGapDias}
            />
          </header>
        )}
        <main className={isImmersive ? "flex-1 overflow-hidden" : "app-main-scroll flex-1"}>
          <div
            className={
              isImmersive
                ? "h-full w-full"
                : `mx-auto w-full ${telaLarga ? "max-w-lg lg:max-w-6xl" : telaTreino ? "max-w-lg md:max-w-3xl lg:max-w-5xl" : "max-w-lg"} px-4 ${
                    hideChrome ? "pb-4" : "app-main-with-nav"
                  }`
            }
          >
            {children}
          </div>
        </main>
      </div>
      <BottomNav
        hidden={hideChrome}
        pontosArena={pontosArena}
        posicaoArena={posicaoArena}
      />
      <InstallAppPrompt blocked={hideChrome} />
      <OfensivaPerdidaModal bloqueado={hideChrome} />
      {!isGameRoute && !isWordEditor && <AreaTourHost />}
    </>
  );
}

export function AppShell(props: AppShellProps) {
  return (
    <ArenaFocusProvider>
      <HistoryBackProvider>
        <ArenaMatchmakingProvider>
          <AppShellInner {...props} />
        </ArenaMatchmakingProvider>
      </HistoryBackProvider>
    </ArenaFocusProvider>
  );
}
