"use client";

import Link from "next/link";
import { CheckCircle2, Lock, Circle } from "@/lib/icons/game";
import { ChevronRight } from "lucide-react";
import { Card } from "@/components/ui/Card";
import type { AtividadeComStatus } from "@/types/database";
import { labelLiberacaoAtividade } from "@/lib/gamification/atividade-progresso";

type AtividadeCardProps = {
  atividade: AtividadeComStatus;
};

export function AtividadeCard({ atividade }: AtividadeCardProps) {
  const disponivel = atividade.disponivel ?? false;
  const concluida = atividade.concluida;
  const questaoCount = atividade.total_questoes ?? atividade.questoes?.length ?? 0;

  const statusIcon = concluida ? (
    <CheckCircle2 size={20} className="text-green-400 shrink-0" />
  ) : disponivel ? (
    <Circle size={20} className="text-accent shrink-0" />
  ) : (
    <Lock size={20} className="text-muted shrink-0" />
  );

  const lockedHint = labelLiberacaoAtividade(atividade.dias_restantes);

  const inner = (
    <Card
      className={`flex items-center gap-3 p-3 transition-colors ${
        disponivel ? "hover:border-accent/40" : "opacity-60"
      }`}
    >
      {statusIcon}
      <div className="min-w-0 flex-1">
        <p className="font-semibold text-sm leading-snug">{atividade.titulo}</p>
        <p className="text-xs text-muted mt-0.5">
          {questaoCount} {questaoCount === 1 ? "questão" : "questões"} abertas
        </p>
        {concluida && (
          <p className="text-xs text-green-400 mt-0.5">Enviada</p>
        )}
        {!disponivel && !concluida && (
          <p className="text-xs text-muted mt-0.5">{lockedHint}</p>
        )}
      </div>
      {disponivel && <ChevronRight size={18} className="text-muted shrink-0" />}
    </Card>
  );

  if (!disponivel) {
    return inner;
  }

  return (
    <Link href={`/atividades/${atividade.id}`} className="block">
      {inner}
    </Link>
  );
}
