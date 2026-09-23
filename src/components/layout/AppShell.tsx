"use client";

import { Suspense, useCallback, useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { isDiaStreakAtRisk, diasStreakAtivos } from "@/lib/gamification/streak";
import { ArenaFocusProvider, useArenaFocus } from "@/contexts/ArenaFocusContext";
import { ArenaMatchmakingProvider } from "@/contexts/ArenaMatchmakingContext";
import { TopStatsBar } from "./TopStatsBar";
import { BottomNav } from "./BottomNav";
import { StreakAlertToast } from "@/components/notifications/StreakAlertToast";
import { GlobalSocialOverlays } from "@/components/notifications/GlobalSocialOverlays";
import { AreaTourHost } from "@/components/onboarding/AreaTourHost";
import { InstallAppPrompt } from "@/components/pwa/InstallAppPrompt";
import { usePresenceHeartbeat } from "@/hooks/usePresenceHeartbeat";

interface AppShellProps {
  children: React.ReactNode;
  showStats?: boolean;
}

const STATS_CACHE_TTL_MS = 60_000;
let statsLoadedAt = 0;
let statsInflight: Promise<void> | null = null;

function AppShellInner({ children, showStats = true }: AppShellProps) {
  usePresenceHeartbeat();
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

    // Zera ofensiva laranja se perdeu dia(s); calcula azul antes de exibir
    await Promise.all([
      supabase.rpc("sincronizar_ofensiva"),
      supabase.rpc("sincronizar_notificacoes_conquistas"),
    ]);

    const [{ data: profile }, { data: streakRow }, { data: arenaRaw }] = await Promise.all([
      supabase.from("profiles").select("xp_total, moedas, role").eq("id", user.id).maybeSingle(),
      supabase
        .from("streaks")
        .select(
          "semanas_consecutivas, ultima_semana_ativa, dias_consecutivos, ultimo_dia_ativo, ultimo_gap_dias"
        )
        .eq("profile_id", user.id)
        .maybeSingle(),
      supabase.rpc("obter_ranking_arena"),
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

    const arena = arenaRaw as {
      pontos_temporada?: number;
      posicao?: number;
    } | null;
    setPontosArena(arena?.pontos_temporada ?? 0);
    setPosicaoArena(arena?.posicao ?? null);
    statsLoadedAt = Date.now();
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
  const hideChrome = arenaFocusActive || isGameRoute || isWordEditor;
  const isImmersive = isGameRoute || isWordEditor;

  return (
    <>
      <div
        className={`app-shell-viewport flex flex-col bg-background ${
          isImmersive ? "fixed inset-0 z-30 overflow-hidden" : ""
        }`}
      >
        <Suspense fallback={null}>
          <GlobalSocialOverlays />
        </Suspense>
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
              pontosArena={pontosArena}
              posicaoArena={posicaoArena}
            />
          </header>
        )}
        <main className={isImmersive ? "flex-1 overflow-hidden" : "app-main-scroll flex-1"}>
          <div
            className={
              isImmersive
                ? "h-full w-full"
                : `mx-auto w-full max-w-lg px-4 ${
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
      {!isGameRoute && !isWordEditor && <AreaTourHost />}
    </>
  );
}

export function AppShell(props: AppShellProps) {
  return (
    <ArenaFocusProvider>
      <ArenaMatchmakingProvider>
        <AppShellInner {...props} />
      </ArenaMatchmakingProvider>
    </ArenaFocusProvider>
  );
}
