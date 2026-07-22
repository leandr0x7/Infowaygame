"use client";

import { useState } from "react";
import { ChevronDown, ChevronRight, Layers, MessageSquare } from "lucide-react";
import { Card } from "@/components/ui/Card";
import type {
  ProfessorAtividadeItem,
  ProfessorModuloAtividades,
} from "@/lib/data/professor-atividades";

function QuestaoBlock({
  questao,
  index,
}: {
  questao: ProfessorAtividadeItem["questoes"][number];
  index: number;
}) {
  return (
    <div className="rounded-xl border border-surface-border bg-background p-3 space-y-2">
      <p className="text-sm leading-snug">
        <span className="text-[10px] uppercase tracking-wide font-semibold text-muted mr-1.5">
          Q{index + 1}
        </span>
        {questao.enunciado}
      </p>

      {questao.respostas.length === 0 ? (
        <p className="text-xs text-muted italic">Nenhuma resposta de aluno ainda.</p>
      ) : (
        <ul className="space-y-1.5 pl-1 border-l-2 border-accent/30 ml-0.5">
          {questao.respostas.map((r, i) => (
            <li key={`${r.aluno_nome}-${i}`} className="pl-2">
              <p className="text-xs font-semibold text-accent">{r.aluno_nome}</p>
              <p className="text-sm whitespace-pre-wrap text-foreground/90">
                {r.resposta}
              </p>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function AtividadeAccordion({ atividade }: { atividade: ProfessorAtividadeItem }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="rounded-xl border border-surface-border/80 overflow-hidden">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="flex w-full items-center gap-2 px-3 py-2.5 text-left hover:bg-surface-elevated/40 transition-colors"
      >
        {open ? (
          <ChevronDown size={16} className="text-accent shrink-0" />
        ) : (
          <ChevronRight size={16} className="text-muted shrink-0" />
        )}
        <span className="text-sm font-medium flex-1 min-w-0 truncate">
          {atividade.titulo}
        </span>
        <span className="text-xs text-muted shrink-0 flex items-center gap-1">
          <MessageSquare size={12} />
          {atividade.total_respostas}
        </span>
      </button>

      {open && (
        <div className="border-t border-surface-border/60 px-3 pb-3 pt-2 space-y-2">
          {atividade.questoes.length === 0 ? (
            <p className="text-xs text-muted py-1">
              Nenhuma questão cadastrada nesta atividade.
            </p>
          ) : (
            atividade.questoes.map((q, i) => (
              <QuestaoBlock key={q.id} questao={q} index={i} />
            ))
          )}
        </div>
      )}
    </div>
  );
}

type ProfessorModulosAtividadesViewProps = {
  modulos: ProfessorModuloAtividades[];
};

export function ProfessorModulosAtividadesView({
  modulos,
}: ProfessorModulosAtividadesViewProps) {
  const [moduloAberto, setModuloAberto] = useState<string | null>(
    modulos[0]?.modulo_id ?? null
  );

  if (modulos.length === 0) {
    return (
      <Card className="p-6 text-center text-sm text-muted">
        Nenhuma atividade cadastrada nos módulos ainda.
      </Card>
    );
  }

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-2 text-xs text-muted mb-1">
        <MessageSquare size={14} />
        <span>Questões e respostas dos seus alunos, por módulo e atividade.</span>
      </div>

      {modulos.map((modulo) => {
        const open = moduloAberto === modulo.modulo_id;
        const totalRespostas = modulo.atividades.reduce(
          (n, a) => n + a.total_respostas,
          0
        );

        return (
          <Card key={modulo.modulo_id} className="overflow-hidden">
            <button
              type="button"
              onClick={() => setModuloAberto(open ? null : modulo.modulo_id)}
              className="flex w-full items-center gap-3 p-4 text-left hover:bg-surface-elevated/50 transition-colors"
            >
              {open ? (
                <ChevronDown size={18} className="text-accent shrink-0" />
              ) : (
                <ChevronRight size={18} className="text-muted shrink-0" />
              )}
              <Layers size={16} className="text-accent shrink-0" />
              <div className="min-w-0 flex-1">
                <p className="font-semibold">{modulo.titulo}</p>
                <p className="text-xs text-muted mt-0.5">
                  {modulo.atividades.length}{" "}
                  {modulo.atividades.length === 1 ? "atividade" : "atividades"} ·{" "}
                  {totalRespostas} {totalRespostas === 1 ? "resposta" : "respostas"}
                </p>
              </div>
            </button>

            {open && (
              <div className="border-t border-surface-border px-2 pb-3 space-y-2">
                {modulo.atividades.map((atividade) => (
                  <AtividadeAccordion key={atividade.id} atividade={atividade} />
                ))}
              </div>
            )}
          </Card>
        );
      })}
    </div>
  );
}
