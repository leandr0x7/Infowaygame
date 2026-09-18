"use client";

import { useState } from "react";
import Link from "next/link";
import { Check, ChevronDown, ChevronRight, X } from "lucide-react";
import { Card } from "@/components/ui/Card";
import type { ProfessorAlunoChecklistDetail } from "@/lib/data/professor-alunos-checklist";

type Props = {
  data: ProfessorAlunoChecklistDetail;
  initialAtividadeId?: string;
};

export function ProfessorAlunoChecklistDetailView({
  data,
  initialAtividadeId,
}: Props) {
  const { aluno, gruposPorMateria, respostasPorAtividade } = data;
  const nome = aluno.display_name?.trim() || aluno.username || "Aluno";
  const initial = (nome[0] ?? "?").toUpperCase();
  const [abertaId, setAbertaId] = useState<string | null>(
    initialAtividadeId && aluno.porAtividade[initialAtividadeId]
      ? initialAtividadeId
      : null
  );

  return (
    <div className="space-y-6">
      <div className="flex items-start gap-4">
        <span
          className="flex size-14 shrink-0 items-center justify-center rounded-full bg-accent/15 text-xl font-bold text-accent"
          aria-hidden
        >
          {initial}
        </span>
        <div className="min-w-0">
          <h2 className="text-2xl font-bold truncate">{nome}</h2>
          <p className="text-sm text-muted">
            @{aluno.username}
            {aluno.turma_nome ? ` · ${aluno.turma_nome}` : ""}
            {aluno.dia_semana || aluno.turno
              ? ` · ${[aluno.dia_semana, aluno.turno].filter(Boolean).join(" · ")}`
              : ""}
          </p>
        </div>
      </div>

      <Card className="p-4 space-y-3">
        <div className="flex items-center justify-between gap-3">
          <div>
            <p className="text-sm font-semibold">Progresso em atividades</p>
            <p className="text-xs text-muted">
              {aluno.entregues} de {aluno.total} atividades entregues
            </p>
          </div>
          <span className="text-lg font-bold tabular-nums text-accent">
            {aluno.percentual}%
          </span>
        </div>
        <div className="h-2.5 rounded-full bg-surface-border overflow-hidden">
          <div
            className="h-full bg-accent transition-all"
            style={{ width: `${aluno.percentual}%` }}
          />
        </div>
      </Card>

      <div>
        <h3 className="text-lg font-bold mb-1">Checklist de Atividades</h3>
        <p className="text-sm text-muted mb-4">
          Verde = concluída · vazio = pendente (somente atividades, sem Arena).
          Toque numa atividade feita para ver as respostas.
        </p>

        {gruposPorMateria.length === 0 ? (
          <Card className="p-4">
            <p className="text-sm text-muted">Nenhuma atividade ativa no sistema.</p>
          </Card>
        ) : (
          <div className="space-y-5">
            {gruposPorMateria.map((grupo, gi) => (
              <section key={grupo.key} className="space-y-2">
                {gi > 0 ? (
                  <div
                    className="h-px w-full bg-accent/40"
                    role="separator"
                    aria-hidden
                  />
                ) : null}
                <div className="flex items-center gap-2 pt-1">
                  <span className="inline-flex rounded-md border border-accent/40 bg-accent/10 px-2 py-0.5 text-[11px] font-bold uppercase tracking-wide text-accent">
                    {grupo.label}
                  </span>
                  <span className="text-[11px] text-muted tabular-nums">
                    {grupo.atividades.length} aula
                    {grupo.atividades.length !== 1 ? "s" : ""}
                  </span>
                </div>
                <ul className="space-y-2">
                  {grupo.atividades.map((a) => {
                    const ok = aluno.porAtividade[a.id];
                    const aberta = abertaId === a.id;
                    const respostas = respostasPorAtividade[a.id] ?? [];

                    return (
                      <li key={a.id}>
                        <Card
                          className={`p-0 overflow-hidden ${
                            ok ? "border-green-500/30" : ""
                          }`}
                        >
                          {ok ? (
                            <button
                              type="button"
                              onClick={() =>
                                setAbertaId(aberta ? null : a.id)
                              }
                              className="flex w-full items-center gap-3 p-3 text-left hover:bg-surface-border/20 transition-colors"
                              aria-expanded={aberta}
                            >
                              <span
                                className="inline-flex size-9 shrink-0 items-center justify-center rounded-lg bg-green-500/20 text-green-400"
                                title="Concluída"
                              >
                                <Check size={18} strokeWidth={3} />
                              </span>
                              <div className="min-w-0 flex-1">
                                <p className="text-sm font-semibold">
                                  ATV {a.aula_na_materia}
                                  <span className="font-normal text-muted">
                                    {" "}
                                    · {a.titulo}
                                  </span>
                                </p>
                                <p className="text-[11px] text-muted">
                                  {a.total_questoes} questão
                                  {a.total_questoes !== 1 ? "ões" : ""}
                                  {" · entregue · ver respostas"}
                                </p>
                              </div>
                              {aberta ? (
                                <ChevronDown
                                  size={16}
                                  className="shrink-0 text-green-400"
                                />
                              ) : (
                                <ChevronRight
                                  size={16}
                                  className="shrink-0 text-muted"
                                />
                              )}
                              <span className="text-[10px] font-bold uppercase tracking-wide px-2 py-0.5 rounded-full bg-green-500/15 text-green-400">
                                Feito
                              </span>
                            </button>
                          ) : (
                            <div className="flex items-center gap-3 p-3">
                              <span
                                className="inline-flex size-9 shrink-0 items-center justify-center rounded-lg bg-surface-elevated text-muted/50 border border-surface-border"
                                title="Pendente"
                              >
                                <X size={16} />
                              </span>
                              <div className="min-w-0 flex-1">
                                <p className="text-sm font-semibold">
                                  ATV {a.aula_na_materia}
                                  <span className="font-normal text-muted">
                                    {" "}
                                    · {a.titulo}
                                  </span>
                                </p>
                                <p className="text-[11px] text-muted">
                                  {a.total_questoes} questão
                                  {a.total_questoes !== 1 ? "ões" : ""}
                                  {" · não entregue"}
                                </p>
                              </div>
                              <span className="text-[10px] font-bold uppercase tracking-wide px-2 py-0.5 rounded-full bg-surface-border/60 text-muted">
                                Pendente
                              </span>
                            </div>
                          )}

                          {ok && aberta && (
                            <div className="border-t border-surface-border px-3 pb-3 pt-3 space-y-3">
                              {respostas.length === 0 ? (
                                <p className="text-sm text-muted">
                                  Esta entrega não tem texto de resposta.
                                </p>
                              ) : (
                                respostas.map((r, i) => (
                                  <div
                                    key={`${a.id}-${i}`}
                                    className="rounded-xl border border-surface-border bg-background/40 p-3"
                                  >
                                    <p className="text-xs font-medium text-muted mb-1">
                                      {r.enunciado}
                                    </p>
                                    <p className="text-sm whitespace-pre-wrap">
                                      {r.resposta || "—"}
                                    </p>
                                  </div>
                                ))
                              )}
                            </div>
                          )}
                        </Card>
                      </li>
                    );
                  })}
                </ul>
              </section>
            ))}
          </div>
        )}
      </div>

      <p className="text-xs text-muted">
        <Link href="/professor/atividades" className="text-accent hover:underline">
          Ver entregas e respostas
        </Link>{" "}
        na aba Atividades.
      </p>
    </div>
  );
}
