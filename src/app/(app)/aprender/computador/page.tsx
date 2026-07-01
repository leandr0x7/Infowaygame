"use client";

import { AprenderBackLink } from "@/components/learn/AprenderModeSelector";
import { ComputadorAssuntosGrid } from "@/components/learn/ComputadorAssuntosGrid";
import { LearnSkeleton } from "@/components/learn/LearnSkeleton";
import { Card } from "@/components/ui/Card";
import { useModoComputadorHome } from "@/hooks/useModoComputador";

export default function ComputadorPage() {
  const { assuntos, loading, error, concluidas, totalSessoes, percentualGeral } =
    useModoComputadorHome();

  if (loading) {
    return <LearnSkeleton />;
  }

  if (error) {
    return (
      <Card className="space-y-4 text-center py-8">
        <p className="text-muted">{error}</p>
        <AprenderBackLink />
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      <AprenderBackLink />
      <div>
        <h1 className="text-xl font-bold flex items-center gap-2">
          <span>🖥️</span> Computador Online
        </h1>
        <p className="text-sm text-muted mt-1">
          Pratique Windows e teclado no celular — assuntos de todas as trilhas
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
              className="h-full rounded-full bg-gradient-to-r from-sky-500 to-indigo-400 transition-all duration-500"
              style={{ width: `${percentualGeral}%` }}
            />
          </div>
        </div>
      )}

      <ComputadorAssuntosGrid assuntos={assuntos} />
    </div>
  );
}
