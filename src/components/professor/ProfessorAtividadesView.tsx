"use client";

import { useState } from "react";
import Link from "next/link";
import { ChevronDown, ChevronRight, Users } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { formatRespostasParaExibicao } from "@/lib/data/atividades";
import type { TurmaEntregasGroup } from "@/lib/data/professor-atividades";

type ProfessorAtividadesViewProps = {
  turmas: TurmaEntregasGroup[];
};

export function ProfessorAtividadesView({ turmas }: ProfessorAtividadesViewProps) {
  const [turmaAberta, setTurmaAberta] = useState<string | null>(
    turmas[0]?.key ?? null
  );
  const [entregaAberta, setEntregaAberta] = useState<string | null>(null);

  if (turmas.length === 0) {
    return (
      <Card className="p-6 text-center text-sm text-muted">
        Nenhuma entrega dos seus alunos ainda.
      </Card>
    );
  }

  return (
    <div className="space-y-3">
      {turmas.map((turma) => {
        const aberta = turmaAberta === turma.key;
        const alunosUnicos = new Set(turma.entregas.map((e) => e.profile.id))
          .size;

        return (
          <Card key={turma.key} className="overflow-hidden">
            <button
              type="button"
              onClick={() => {
                setTurmaAberta(aberta ? null : turma.key);
                setEntregaAberta(null);
              }}
              className="flex w-full items-center gap-3 p-4 text-left hover:bg-surface-elevated/50 transition-colors"
            >
              {aberta ? (
                <ChevronDown size={18} className="text-accent shrink-0" />
              ) : (
                <ChevronRight size={18} className="text-muted shrink-0" />
              )}
              <div className="min-w-0 flex-1">
                <p className="font-semibold text-sm">{turma.label}</p>
                <p className="text-xs text-muted mt-0.5 flex items-center gap-1">
                  <Users size={12} />
                  {alunosUnicos}{" "}
                  {alunosUnicos === 1 ? "aluno" : "alunos"} ·{" "}
                  {turma.entregas.length}{" "}
                  {turma.entregas.length === 1 ? "entrega" : "entregas"}
                </p>
              </div>
            </button>

            {aberta && (
              <ul className="border-t border-surface-border divide-y divide-surface-border">
                {turma.entregas.map((entrega) => {
                  const detalheAberto = entregaAberta === entrega.id;
                  const respostas = formatRespostasParaExibicao(
                    entrega.respostas_json,
                    entrega.atividade.questoes
                  );

                  return (
                    <li key={entrega.id}>
                      <div className="flex w-full items-start gap-2 p-4">
                        <div className="min-w-0 flex-1">
                          <button
                            type="button"
                            onClick={() =>
                              setEntregaAberta(
                                detalheAberto ? null : entrega.id
                              )
                            }
                            className="flex items-center gap-1.5 text-left group"
                          >
                            {detalheAberto ? (
                              <ChevronDown
                                size={14}
                                className="text-accent shrink-0"
                              />
                            ) : (
                              <ChevronRight
                                size={14}
                                className="text-muted shrink-0 group-hover:text-accent"
                              />
                            )}
                            <span className="font-medium text-sm text-accent group-hover:underline">
                              {entrega.profile.display_name}
                            </span>
                          </button>
                          <p className="text-xs text-muted mt-0.5 pl-5">
                            {entrega.atividade.titulo}
                          </p>
                          {!detalheAberto && respostas[0]?.resposta && (
                            <p className="text-sm mt-1 pl-5 line-clamp-2 text-foreground/80">
                              {respostas[0].resposta}
                            </p>
                          )}
                        </div>
                        <time className="text-[10px] text-muted shrink-0 pt-0.5">
                          {new Date(entrega.concluida_em).toLocaleDateString(
                            "pt-BR"
                          )}
                        </time>
                      </div>

                      {detalheAberto && (
                        <div className="px-4 pb-4 pl-9 space-y-3">
                          {respostas.map((r, i) => (
                            <div
                              key={i}
                              className="rounded-xl border border-surface-border bg-surface-elevated/50 p-3"
                            >
                              <p className="text-xs font-medium text-muted mb-1">
                                {r.enunciado}
                              </p>
                              <p className="text-sm whitespace-pre-wrap">
                                {r.resposta || "—"}
                              </p>
                            </div>
                          ))}
                          <Link
                            href={`/atividades/${entrega.atividade.id}`}
                            className="text-xs text-accent hover:underline"
                          >
                            Ver atividade
                          </Link>
                        </div>
                      )}
                    </li>
                  );
                })}
              </ul>
            )}
          </Card>
        );
      })}
    </div>
  );
}
