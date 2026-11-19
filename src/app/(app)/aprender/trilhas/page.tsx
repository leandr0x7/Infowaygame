"use client";

import { Suspense, useCallback, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { useLearnHome } from "@/hooks/useLearnHome";
import { TrilhaList } from "@/components/learn/TrilhaList";
import { TrilhaPathView } from "@/components/learn/TrilhaPathView";
import { AprenderStreakCard } from "@/components/learn/AprenderStreakCard";
import { AprenderBackLink } from "@/components/learn/AprenderModeSelector";
import { LearnSkeleton, LearnPathSkeleton } from "@/components/learn/LearnSkeleton";
import { Card } from "@/components/ui/Card";
import { CursoEmPreparacao } from "@/components/cursos/CursoEmPreparacao";
import { diasStreakAtivos, estudouHoje } from "@/lib/gamification/streak";
import type { Streak } from "@/types/database";

function TrilhasContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const slugFromUrl = searchParams.get("trilha") ?? undefined;

  const [activeSlug, setActiveSlug] = useState<string | undefined>(slugFromUrl);
  const [streak, setStreak] = useState<Streak | null>(null);

  useEffect(() => {
    setActiveSlug(slugFromUrl);
  }, [slugFromUrl]);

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

  const { home, loading, pathLoading, error } = useLearnHome(activeSlug);

  const selectTrilha = useCallback(
    (slug: string) => {
      setActiveSlug(slug);
      router.push(`/aprender/trilhas?trilha=${encodeURIComponent(slug)}`);
    },
    [router]
  );

  const exitTrilha = useCallback(() => {
    setActiveSlug(undefined);
    router.push("/aprender/trilhas");
  }, [router]);

  if (loading) {
    return <LearnSkeleton />;
  }

  if (error && !home) {
    return (
      <Card className="space-y-4 text-center py-8">
        <p className="text-muted">{error}</p>
        <a
          href="/auth/signout"
          className="inline-flex rounded-xl bg-accent px-5 py-2.5 text-sm font-semibold text-white"
        >
          Fazer login
        </a>
      </Card>
    );
  }

  if (!home || home.trilhas.length === 0) {
    return (
      <div className="space-y-4">
        <AprenderBackLink />
        <CursoEmPreparacao />
      </div>
    );
  }

  const { trilhas, ativa } = home;

  if (!activeSlug) {
    return (
      <div className="space-y-4">
        <AprenderBackLink />
        <AprenderStreakCard
          diasConsecutivos={diasStreakAtivos(streak)}
          estudouHoje={estudouHoje(streak?.ultimo_dia_ativo)}
          ultimoDiaAtivo={streak?.ultimo_dia_ativo}
          ultimoGapDias={streak?.ultimo_gap_dias ?? 0}
          ofensivaPerdidaDias={streak?.ofensiva_perdida_dias ?? 0}
        />
        <TrilhaList trilhas={trilhas} onSelect={selectTrilha} focoConcurso={searchParams.get("foco") === "concurso"} />
      </div>
    );
  }

  if (pathLoading) {
    return (
      <div className="space-y-4">
        <AprenderBackLink />
        <AprenderStreakCard
          diasConsecutivos={diasStreakAtivos(streak)}
          estudouHoje={estudouHoje(streak?.ultimo_dia_ativo)}
          ultimoDiaAtivo={streak?.ultimo_dia_ativo}
          ultimoGapDias={streak?.ultimo_gap_dias ?? 0}
          ofensivaPerdidaDias={streak?.ofensiva_perdida_dias ?? 0}
        />
        <button
          type="button"
          onClick={exitTrilha}
          className="text-sm text-muted hover:text-foreground"
        >
          ← Trilhas
        </button>
        <LearnPathSkeleton />
      </div>
    );
  }

  if (error || !ativa || ativa.trilha.slug !== activeSlug) {
    return (
      <div className="space-y-4">
        <AprenderBackLink />
        <button
          type="button"
          onClick={exitTrilha}
          className="text-sm text-muted hover:text-foreground"
        >
          ← Trilhas
        </button>
        <Card className="text-center py-8">
          <p className="text-muted">
            {error ?? "Não foi possível carregar esta trilha."}
          </p>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <AprenderBackLink />
      <AprenderStreakCard
        diasConsecutivos={diasStreakAtivos(streak)}
        estudouHoje={estudouHoje(streak?.ultimo_dia_ativo)}
        ultimoDiaAtivo={streak?.ultimo_dia_ativo}
        ultimoGapDias={streak?.ultimo_gap_dias ?? 0}
        ofensivaPerdidaDias={streak?.ofensiva_perdida_dias ?? 0}
      />
      <TrilhaPathView data={ativa} onExit={exitTrilha} />
    </div>
  );
}

export default function TrilhasPage() {
  return (
    <Suspense fallback={<LearnSkeleton />}>
      <TrilhasContent />
    </Suspense>
  );
}
