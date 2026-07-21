"use client";

import { Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { AprenderModeSelector } from "@/components/learn/AprenderModeSelector";
import { AprenderStreakCard } from "@/components/learn/AprenderStreakCard";
import { LearnSkeleton } from "@/components/learn/LearnSkeleton";
import { diasStreakAtivos, estudouHoje } from "@/lib/gamification/streak";
import type { Streak } from "@/types/database";

function AprenderHubContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const trilhaLegacy = searchParams.get("trilha");
  const [streak, setStreak] = useState<Streak | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (trilhaLegacy) {
      router.replace(
        `/aprender/trilhas?trilha=${encodeURIComponent(trilhaLegacy)}`
      );
    }
  }, [trilhaLegacy, router]);

  useEffect(() => {
    const supabase = createClient();
    void (async () => {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) {
        setLoading(false);
        return;
      }
      await supabase.rpc("sincronizar_ofensiva");
      const { data } = await supabase
        .from("streaks")
        .select("*")
        .eq("profile_id", user.id)
        .maybeSingle();
      setStreak(data as Streak | null);
      setLoading(false);
    })();
  }, []);

  if (trilhaLegacy) {
    return <LearnSkeleton />;
  }

  if (loading) {
    return <LearnSkeleton />;
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-bold">Aprender</h1>
        <p className="text-sm text-muted mt-1">
          Trilhas sequenciais — simulador de computador em breve
        </p>
      </div>

      <AprenderStreakCard
        diasConsecutivos={diasStreakAtivos(streak)}
        estudouHoje={estudouHoje(streak?.ultimo_dia_ativo)}
        ultimoDiaAtivo={streak?.ultimo_dia_ativo}
        ultimoGapDias={streak?.ultimo_gap_dias ?? 0}
        ofensivaPerdidaDias={streak?.ofensiva_perdida_dias ?? 0}
      />

      <div className="space-y-2">
        <p className="text-[11px] font-semibold uppercase tracking-wide text-muted px-0.5">
          Modos
        </p>
        <AprenderModeSelector />
      </div>
    </div>
  );
}

export default function AprenderPage() {
  return (
    <Suspense fallback={<LearnSkeleton />}>
      <AprenderHubContent />
    </Suspense>
  );
}
