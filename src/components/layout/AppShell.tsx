"use client";



import { useCallback, useEffect, useState } from "react";

import { usePathname } from "next/navigation";

import { createClient } from "@/lib/supabase/client";

import { isDiaStreakAtRisk, diasStreakAtivos } from "@/lib/gamification/streak";

import { TopStatsBar } from "./TopStatsBar";

import { BottomNav } from "./BottomNav";

import { StreakAlertToast } from "@/components/notifications/StreakAlertToast";
import { usePresenceHeartbeat } from "@/hooks/usePresenceHeartbeat";



interface AppShellProps {

  children: React.ReactNode;

  showStats?: boolean;

}



export function AppShell({ children, showStats = true }: AppShellProps) {

  usePresenceHeartbeat();

  const pathname = usePathname();

  const [xp, setXp] = useState(0);

  const [streak, setStreak] = useState(0);

  const [ultimoDiaAtivo, setUltimoDiaAtivo] = useState<string | null>(null);

  const [toastDismissed, setToastDismissed] = useState(false);



  const loadStats = useCallback(async () => {

    const supabase = createClient();

    const {

      data: { user },

    } = await supabase.auth.getUser();

    if (!user) {

      setXp(0);

      setStreak(0);

      setUltimoDiaAtivo(null);

      return;

    }



    const [{ data: profile }, { data: streakRow }] = await Promise.all([

      supabase

        .from("profiles")

        .select("xp_total")

        .eq("id", user.id)

        .maybeSingle(),

      supabase

        .from("streaks")

        .select("semanas_consecutivas, ultima_semana_ativa, dias_consecutivos, ultimo_dia_ativo")

        .eq("profile_id", user.id)

        .maybeSingle(),

    ]);



    setXp(profile?.xp_total ?? 0);

    setStreak(
      diasStreakAtivos(
        streakRow as {
          dias_consecutivos?: number;
          semanas_consecutivas?: number;
        } | null
      )
    );

    setUltimoDiaAtivo(streakRow?.ultimo_dia_ativo ?? null);

  }, []);



  useEffect(() => {

    const supabase = createClient();



    loadStats();



    const onStatsChange = () => {

      void loadStats();

    };

    window.addEventListener("profile-stats-changed", onStatsChange);



    const {

      data: { subscription },

    } = supabase.auth.onAuthStateChange((_event, session) => {

      if (session?.user) {

        void loadStats();

      } else {

        setXp(0);

        setStreak(0);

        setUltimoDiaAtivo(null);

      }

    });



    return () => {

      window.removeEventListener("profile-stats-changed", onStatsChange);

      subscription.unsubscribe();

    };

  }, [loadStats]);



  useEffect(() => {

    void loadStats();

  }, [pathname, loadStats]);



  const streakAtRisk =
    !toastDismissed &&
    isDiaStreakAtRisk(streak, ultimoDiaAtivo);



  return (

    <div className="flex min-h-screen flex-col bg-background">

      <StreakAlertToast

        visible={streakAtRisk}

        streak={streak}

        onDismiss={() => setToastDismissed(true)}

      />

      {showStats && <TopStatsBar xp={xp} streak={streak} ultimoDiaAtivo={ultimoDiaAtivo} />}

      <main className="flex-1 pb-24 px-4 max-w-lg mx-auto w-full">{children}</main>

      <BottomNav />

    </div>

  );

}

