"use client";

import { useMemo, useState } from "react";
import { TurmaManager } from "@/components/admin/AdminForms";
import { Card } from "@/components/ui/Card";
import type { AtividadeCheckinResumo, AlunoCheckins } from "@/lib/data/turma-checkins";
import type { Turma } from "@/types/database";

type AdminTurmasChecklistViewProps = {
  turmas: Turma[];
  codes: { id: string; turma_id: string; code: string; uses_count: number; max_uses: number }[];
  alunosPorTurma: Record<
    string,
    { id: string; display_name: string; username: string }[]
  >;
  atividades: AtividadeCheckinResumo[];
  checkinsPorAluno: Record<string, AlunoCheckins>;
  /** Permite criar/excluir turmas (Painel Dev). */
  canManageTurmas?: boolean;
  currentUserId?: string | null;
  title?: string;
  subtitle?: string;
  /** Prefixo para link Detalhado por aluno (ex.: /painel/detalhado). */
  detalhadoBasePath?: string | null;
};

export function AdminTurmasChecklistView({
  turmas,
  codes,
  alunosPorTurma,
  atividades,
  checkinsPorAluno,
  canManageTurmas = true,
  currentUserId = null,
  title = "Turmas e checklists",
  subtitle = "Filtre por turma, veja alunos matriculados e quantas atividades cada um entregou.",
  detalhadoBasePath = null,
}: AdminTurmasChecklistViewProps) {
  const [turmaId, setTurmaId] = useState("");

  const professores = useMemo(() => {
    const set = new Set<string>();
    for (const t of turmas) {
      if (t.professor_nome?.trim()) set.add(t.professor_nome.trim());
    }
    return [...set].sort((a, b) => a.localeCompare(b, "pt-BR"));
  }, [turmas]);

  const [professorFiltro, setProfessorFiltro] = useState("");

  const turmasFiltradas = useMemo(() => {
    let list = turmas;
    if (professorFiltro) {
      list = list.filter((t) => t.professor_nome === professorFiltro);
    }
    if (turmaId) {
      list = list.filter((t) => t.id === turmaId);
    }
    return list;
  }, [turmas, professorFiltro, turmaId]);

  const totalAlunos = useMemo(
    () =>
      turmasFiltradas.reduce(
        (acc, t) => acc + (alunosPorTurma[t.id]?.length ?? 0),
        0
      ),
    [turmasFiltradas, alunosPorTurma]
  );

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold">{title}</h2>
        <p className="text-sm text-muted mt-1">{subtitle}</p>
      </div>

      <Card className="flex flex-wrap gap-3 p-4">
        {professores.length > 1 && (
          <label className="text-xs flex flex-col gap-1 min-w-[160px]">
            Professor
            <select
              className="rounded-lg border border-surface-border bg-background px-3 py-2 text-sm"
              value={professorFiltro}
              onChange={(e) => {
                setProfessorFiltro(e.target.value);
                setTurmaId("");
              }}
            >
              <option value="">Todos</option>
              {professores.map((p) => (
                <option key={p} value={p}>
                  {p}
                </option>
              ))}
            </select>
          </label>
        )}
        <label className="text-xs flex flex-col gap-1 min-w-[200px] flex-1">
          Turma
          <select
            className="rounded-lg border border-surface-border bg-background px-3 py-2 text-sm"
            value={turmaId}
            onChange={(e) => setTurmaId(e.target.value)}
          >
            <option value="">Todas ({turmasFiltradas.length})</option>
            {turmasFiltradas.map((t) => (
              <option key={t.id} value={t.id}>
                {t.nome} · {alunosPorTurma[t.id]?.length ?? 0} aluno(s)
              </option>
            ))}
          </select>
        </label>
        <div className="self-end text-xs text-muted tabular-nums">
          {totalAlunos} aluno(s) · {atividades.length} atividades ativas
        </div>
      </Card>

      <TurmaManager
        turmas={turmasFiltradas}
        codes={codes}
        alunosPorTurma={alunosPorTurma}
        atividades={atividades}
        checkinsPorAluno={checkinsPorAluno}
        canCreateTurma={canManageTurmas}
        canDeleteTurma={canManageTurmas}
        currentUserId={currentUserId}
        detalhadoBasePath={detalhadoBasePath}
      />
    </div>
  );
}
