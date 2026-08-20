"use client";

import { AprenderBackLink } from "@/components/learn/AprenderModeSelector";
import { LearnSkeleton } from "@/components/learn/LearnSkeleton";
import { Card } from "@/components/ui/Card";
import { useModoComputadorHome } from "@/hooks/useModoComputador";
import { useAreaBloqueada } from "@/hooks/useAreasApp";
import Link from "next/link";
import { ChevronRight, FileText, Lock, Monitor } from "lucide-react";

export default function ComputadorPage() {
  const { loading, error, concluidas, totalSessoes, percentualGeral } =
    useModoComputadorHome();
  const atividadesBloqueadas = useAreaBloqueada("computador_atividades");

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
          Práticas guiadas e Word Online para criar seus documentos
        </p>
      </div>

      <Link
        href="/aprender/computador/word-online"
        className="flex w-full items-center gap-4 rounded-2xl border border-sky-400/50 bg-gradient-to-br from-[#2b579a]/40 via-sky-950/20 to-surface-elevated p-4"
      >
        <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-white text-xl font-black text-[#2b579a]">
          W
        </span>
        <div className="min-w-0 flex-1">
          <p className="font-bold text-sky-50">Word Online</p>
          <p className="mt-0.5 text-xs text-sky-200/70">
            Criar, editar e salvar documentos
          </p>
        </div>
        <FileText size={20} className="shrink-0 text-sky-300" />
      </Link>

      {atividadesBloqueadas ? (
        <div
          className="flex w-full items-center gap-4 rounded-2xl border border-surface-border/80 bg-surface-elevated/50 p-4 opacity-75"
          aria-disabled
        >
          <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-surface-border/40 text-muted">
            <Lock size={28} />
          </span>
          <div className="min-w-0 flex-1">
            <p className="font-bold text-muted">Atividades com computador</p>
            <p className="mt-0.5 text-xs text-muted/80">
              Temporariamente bloqueadas — Word Online segue liberado
            </p>
          </div>
        </div>
      ) : (
        <Link
          href="/aprender/computador/atividades"
          className="flex w-full items-center gap-4 rounded-2xl border border-sky-500/30 bg-gradient-to-br from-sky-950/20 via-surface-elevated to-indigo-950/10 p-4"
        >
          <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-sky-500/20 text-sky-200">
            <Monitor size={28} />
          </span>
          <div className="min-w-0 flex-1">
            <p className="font-bold text-sky-50">Atividades com computador</p>
            <p className="mt-0.5 text-xs text-sky-200/70">
              Simulador Word, Windows e teclado — sessões guiadas
            </p>
            {totalSessoes > 0 && (
              <p className="mt-1.5 text-xs text-sky-300/80">
                {concluidas}/{totalSessoes} sessões · {percentualGeral}%
              </p>
            )}
          </div>
          <ChevronRight size={20} className="shrink-0 text-sky-400" />
        </Link>
      )}
    </div>
  );
}
