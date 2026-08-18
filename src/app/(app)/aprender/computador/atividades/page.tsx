"use client";

import { ComputadorBackLink } from "@/components/learn/ComputadorBackLink";
import { ComputadorAssuntosGrid } from "@/components/learn/ComputadorAssuntosGrid";
import { LearnSkeleton } from "@/components/learn/LearnSkeleton";
import { Card } from "@/components/ui/Card";
import { useModoComputadorHome } from "@/hooks/useModoComputador";

export default function AtividadesComputadorPage() {
  const { assuntos, loading, error, concluidas, totalSessoes, percentualGeral } =
    useModoComputadorHome();

  if (loading) {
    return <LearnSkeleton />;
  }

  if (error) {
    return (
      <Card className="space-y-4 text-center py-8">
        <p className="text-muted">{error}</p>
        <ComputadorBackLink />
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      <ComputadorBackLink />
      <div>
        <h1 className="text-xl font-bold">Atividades com computador</h1>
        <p className="text-sm text-muted mt-1">
          Pratique Windows, teclado e Word no simulador — por assunto
        </p>
      </div>

      {totalSessoes > 0 && (
        <div className="rounded-2xl border border-sky-500/30 bg-sky-950/20 p-4">
          <div className="flex items-center justify-between text-sm">
            <span className="text-sky-200/80">Progresso geral</span>
            <span className="font-bold text-sky-300">
              {concluidas}/{totalSessoes} sessões · {percentualGeral}%
            </span>
          </div>
          <div className="mt-2 h-2 overflow-hidden rounded-full bg-sky-950/50">
            <div
              className="h-full rounded-full bg-gradient-to-r from-sky-500 to-indigo-400"
              style={{ width: `${percentualGeral}%` }}
            />
          </div>
        </div>
      )}

      <ComputadorAssuntosGrid assuntos={assuntos} />
    </div>
  );
}
