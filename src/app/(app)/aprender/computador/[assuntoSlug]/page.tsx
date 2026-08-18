"use client";

import { use } from "react";
import { ComputadorBackLink } from "@/components/learn/ComputadorBackLink";
import { ComputadorSessoesList } from "@/components/learn/ComputadorSessoesList";
import { LearnSkeleton } from "@/components/learn/LearnSkeleton";
import { Card } from "@/components/ui/Card";
import { useModoComputadorAssunto } from "@/hooks/useModoComputador";
import { MODO_COMPUTADOR_ASSUNTOS } from "@/lib/quiz/fase1-slugs";

interface PageProps {
  params: Promise<{ assuntoSlug: string }>;
}

export default function AssuntoComputadorPage({ params }: PageProps) {
  const { assuntoSlug } = use(params);
  const meta = MODO_COMPUTADOR_ASSUNTOS.find(
    (a) => a.trilha_slug === assuntoSlug || a.slug === assuntoSlug
  );
  const { sessoes, loading, error } = useModoComputadorAssunto(assuntoSlug);

  if (loading) {
    return <LearnSkeleton />;
  }

  const nome = meta?.nome ?? assuntoSlug;
  const icone = meta?.icone ?? "🖥️";

  if (error) {
    return (
      <Card className="space-y-4 text-center py-8">
        <p className="text-muted">{error}</p>
        <ComputadorBackLink
          href="/aprender/computador/atividades"
          label="Atividades"
        />
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      <ComputadorBackLink
        href="/aprender/computador/atividades"
        label="Atividades"
      />
      <div>
        <h1 className="text-xl font-bold flex items-center gap-2">
          <span>{icone}</span> {nome}
        </h1>
        <p className="text-sm text-muted mt-1">
          Sessões de prática no simulador — todas abertas
        </p>
      </div>

      <ComputadorSessoesList sessoes={sessoes} assuntoNome={nome} />
    </div>
  );
}
