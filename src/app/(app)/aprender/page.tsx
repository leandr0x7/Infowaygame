"use client";

import { Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { AprenderModeSelector } from "@/components/learn/AprenderModeSelector";
import { AprenderStreakCard } from "@/components/learn/AprenderStreakCard";
import { LearnSkeleton } from "@/components/learn/LearnSkeleton";
import { diasStreakAtivos, estudouHoje } from "@/lib/gamification/streak";
import type { Streak } from "@/types/database";
import { useCurso } from "@/hooks/useCurso";

function AprenderHubContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const trilhaLegacy = searchParams.get("trilha");
  const [streak, setStreak] = useState<Streak | null>(null);
  const { curso } = useCurso();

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
      if (!user) return;
      const { data } = await supabase
        .from("streaks")
        .select("*")
        .eq("profile_id", user.id)
        .maybeSingle();
      setStreak(data as Streak | null);
    })();
  }, []);

  if (trilhaLegacy) {
    return <LearnSkeleton />;
  }

  return (
    <div className="space-y-4">
      <div>
        <h1 className="font-game texto-jogo text-3xl uppercase italic leading-none">Aprender</h1>
        <p className="mt-1 text-sm text-muted">
          {curso.areasInformatica
            ? "Trilhas, computador, material digital e atividades"
            : `${curso.emoji} ${curso.nome} · trilhas, material digital e atividades`}
        </p>
      </div>

      <AprenderStreakCard
        diasConsecutivos={diasStreakAtivos(streak)}
        estudouHoje={estudouHoje(streak?.ultimo_dia_ativo)}
        ultimoDiaAtivo={streak?.ultimo_dia_ativo}
        ultimoGapDias={streak?.ultimo_gap_dias ?? 0}
        ofensivaPerdidaDias={streak?.ofensiva_perdida_dias ?? 0}
      />

      <AprenderModeSelector />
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
