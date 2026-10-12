"use client";

import Link from "next/link";
import { CheckCircle2, Lock, Circle } from "@/lib/icons/game";
import { ChevronRight } from "lucide-react";
import { Card } from "@/components/ui/Card";
import type { AtividadeComStatus } from "@/types/database";
import { labelLiberacaoAtividade } from "@/lib/gamification/atividade-progresso";

type AtividadeCardProps = {
  atividade: AtividadeComStatus;
  /** É a próxima que o aluno deve fazer (ganha destaque). */
  proxima?: boolean;
};

export function AtividadeCard({ atividade, proxima = false }: AtividadeCardProps) {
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
        proxima ? "border-2 border-accent/70 bg-accent/10 shadow-[0_8px_22px_-10px_rgba(88,204,2,0.7)]" : disponivel ? "hover:border-accent/40" : "opacity-60"
      }`}
    >
      {statusIcon}
      <div className="min-w-0 flex-1">
        {proxima && (
          <span className="mb-1 inline-flex rounded-full bg-accent px-2 py-0.5 text-[10px] font-black uppercase tracking-wide text-[#0f1a08]">
            Próxima
          </span>
        )}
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
