"use client";

import { Suspense, useCallback, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useLearnHome } from "@/hooks/useLearnHome";
import { TrilhaList } from "@/components/learn/TrilhaList";
import { TrilhaPathView } from "@/components/learn/TrilhaPathView";
import { LearnSkeleton, LearnPathSkeleton } from "@/components/learn/LearnSkeleton";
import { Card } from "@/components/ui/Card";

function AprenderContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const slugFromUrl = searchParams.get("trilha") ?? undefined;

  const [activeSlug, setActiveSlug] = useState<string | undefined>(slugFromUrl);

  useEffect(() => {
    setActiveSlug(slugFromUrl);
  }, [slugFromUrl]);

  const { home, loading, pathLoading, error } = useLearnHome(activeSlug);

  const selectTrilha = useCallback(
    (slug: string) => {
      setActiveSlug(slug);
      router.push(`/aprender?trilha=${encodeURIComponent(slug)}`);
    },
    [router]
  );

  const exitTrilha = useCallback(() => {
    setActiveSlug(undefined);
    router.push("/aprender");
  }, [router]);

  if (loading) {
    return <LearnSkeleton />;
  }

  if (error && !home) {
    return (
      <Card className="text-center py-8">
        <p className="text-muted">{error}</p>
      </Card>
    );
  }

  if (!home) {
    return (
      <Card className="text-center py-8">
        <p className="text-muted">Nenhuma trilha disponível ainda.</p>
      </Card>
    );
  }

  const { trilhas, ativa } = home;

  if (!activeSlug) {
    return <TrilhaList trilhas={trilhas} onSelect={selectTrilha} />;
  }

  if (pathLoading) {
    return (
      <div className="space-y-4">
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

  return <TrilhaPathView data={ativa} onExit={exitTrilha} />;
}

export default function AprenderPage() {
  return (
    <Suspense fallback={<LearnSkeleton />}>
      <AprenderContent />
    </Suspense>
  );
}
