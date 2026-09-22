"use client";

import { Fragment, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Check, X } from "lucide-react";
import { Card } from "@/components/ui/Card";
import {
  ProfessorMarcarEntregaDialog,
  type ProfessorMarcarEntregaTarget,
} from "@/components/professor/ProfessorMarcarEntregaDialog";
import type {
  AtividadeEnviadaRecente,
  ProfessorAlunoChecklistItem,
  ProfessorMateriaGrupo,
  ProfessorTurmaResumo,
} from "@/lib/data/professor-alunos-checklist";

type Props = {
  turmas: ProfessorTurmaResumo[];
  gruposPorMateria: ProfessorMateriaGrupo[];
  alunos: ProfessorAlunoChecklistItem[];
  recentes: AtividadeEnviadaRecente[];
};

function alunoNome(aluno: ProfessorAlunoChecklistItem): string {
  return aluno.display_name?.trim() || aluno.username || "Aluno";
}

function initialLetter(aluno: ProfessorAlunoChecklistItem): string {
  return (alunoNome(aluno)[0] ?? "?").toUpperCase();
}

function turmaTag(t: ProfessorTurmaResumo): string {
  return [t.nome, t.dia_semana, t.turno].filter(Boolean).join(" · ");
}

function formatTempoRelativo(iso: string): string {
  const then = new Date(iso).getTime();
  if (Number.isNaN(then)) return "—";
  const diffSec = Math.round((Date.now() - then) / 1000);
  if (diffSec < 60) return "agora";
  const diffMin = Math.round(diffSec / 60);
  if (diffMin < 60) return `há ${diffMin} min`;
  const diffH = Math.round(diffMin / 60);
  if (diffH < 24) return `há ${diffH} h`;
  const diffD = Math.round(diffH / 24);
  if (diffD < 7) return `há ${diffD} d`;
  return new Date(iso).toLocaleDateString("pt-BR", {
    day: "2-digit",
    month: "short",
  });
}

function tituloCurto(titulo: string): string {
  return (
    titulo.replace(/^(?:Aula|ATV)\s+\d+\s*[—–-]?\s*/i, "").trim() || titulo
  );
}

export function ProfessorAlunosChecklistHub({
  turmas,
  gruposPorMateria,
  alunos,
  recentes,
}: Props) {
  const router = useRouter();
  const [turmaId, setTurmaId] = useState("");
  const [marcados, setMarcados] = useState<Record<string, true>>({});
  const [pendente, setPendente] =
    useState<ProfessorMarcarEntregaTarget | null>(null);

  function chaveMarca(alunoId: string, atividadeId: string) {
    return `${alunoId}:${atividadeId}`;
  }

  function estaEntregue(
    aluno: ProfessorAlunoChecklistItem,
    atividadeId: string
  ) {
    return (
      Boolean(aluno.porAtividade[atividadeId]) ||
      Boolean(marcados[chaveMarca(aluno.id, atividadeId)])
    );
  }

  function statsAluno(aluno: ProfessorAlunoChecklistItem) {
    let extra = 0;
    for (const g of gruposPorMateria) {
      for (const a of g.atividades) {
        if (marcados[chaveMarca(aluno.id, a.id)] && !aluno.porAtividade[a.id]) {
          extra += 1;
        }
      }
    }
    const entregues = aluno.entregues + extra;
    const percentual = aluno.total
      ? Math.round((entregues / aluno.total) * 100)
      : 0;
    return { entregues, percentual };
  }

  const totalAtividades = useMemo(
    () => gruposPorMateria.reduce((n, g) => n + g.atividades.length, 0),
    [gruposPorMateria]
  );

  const checkCols = useMemo(
    () =>
      gruposPorMateria.reduce(
        (n, g, i) =>
          n + Math.max(g.atividades.length, 1) + (i > 0 ? 1 : 0),
        0
      ),
    [gruposPorMateria]
  );

  const alunosFiltrados = useMemo(() => {
    if (!turmaId) return alunos;
    return alunos.filter((a) => a.turma_id === turmaId);
  }, [alunos, turmaId]);

  const recentesFiltrados = useMemo(() => {
    if (!turmaId) return recentes;
    return recentes.filter((r) => r.turma_id === turmaId);
  }, [recentes, turmaId]);

  const grupos = useMemo(() => {
    const map = new Map<
      string,
      { turma: ProfessorTurmaResumo; alunos: ProfessorAlunoChecklistItem[] }
    >();
    for (const a of alunosFiltrados) {
      const t =
        turmas.find((x) => x.id === a.turma_id) ??
        ({
          id: a.turma_id,
          nome: a.turma_nome,
          dia_semana: a.dia_semana,
          turno: a.turno,
          professor_nome: null,
        } satisfies ProfessorTurmaResumo);
      const existing = map.get(a.turma_id);
      if (existing) {
        existing.alunos.push(a);
      } else {
        map.set(a.turma_id, { turma: t, alunos: [a] });
      }
    }
    return [...map.values()];
  }, [alunosFiltrados, turmas]);

  return (
    <div className="space-y-6">
      <section className="space-y-3">
        <div>
          <h2 className="text-xl font-bold">Atividades enviadas recentemente</h2>
          <p className="text-sm text-muted mt-1">
            Últimas entregas dos alunos das suas turmas.
          </p>
        </div>
        {recentesFiltrados.length === 0 ? (
          <Card className="p-4 text-sm text-muted">
            Nenhuma atividade enviada recentemente.
          </Card>
        ) : (
          <Card className="p-0 overflow-hidden">
            <ul className="divide-y divide-surface-border">
              {recentesFiltrados.map((r) => (
                <li key={r.id}>
                  <Link
                    href={`/professor/alunos/${r.aluno_id}?atividade=${r.atividade_id}`}
                    className="flex flex-wrap items-center gap-x-3 gap-y-1 px-4 py-3 hover:bg-surface-border/30 transition-colors"
                  >
                    <span className="font-semibold text-sm min-w-0 truncate">
                      {r.aluno_nome}
                    </span>
                    <span className="text-sm text-muted min-w-0 truncate">
                      {r.materia_label ? `${r.materia_label} · ` : ""}
                      {r.aula_label}
                      {r.atividade_titulo
                        ? ` — ${tituloCurto(r.atividade_titulo)}`
                        : ""}
                    </span>
                    {r.turma_nome ? (
                      <span className="text-[11px] text-muted/80 rounded-md border border-surface-border px-1.5 py-0.5">
                        {r.turma_nome}
                      </span>
                    ) : null}
                    <span className="ml-auto text-[11px] text-muted tabular-nums whitespace-nowrap">
                      {formatTempoRelativo(r.concluida_em)}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </Card>
        )}
      </section>

      <div>
        <h2 className="text-2xl font-bold">Checklist de Atividades</h2>
        <p className="text-sm text-muted mt-1">
          Acompanhe as atividades concluídas por aluno. O nome fica na faixa
          acima dos checks. Clique no X cinza para confirmar que o aluno
          entregou aquela atividade. Check verde já está entregue.
        </p>
      </div>

      <Card className="flex flex-wrap gap-3 p-4">
        <label className="text-xs flex flex-col gap-1 min-w-[200px] flex-1">
          Turma
          <select
            className="rounded-lg border border-surface-border bg-background px-3 py-2 text-sm"
            value={turmaId}
            onChange={(e) => setTurmaId(e.target.value)}
          >
            <option value="">Todas ({turmas.length})</option>
            {turmas.map((t) => (
              <option key={t.id} value={t.id}>
                {turmaTag(t)} ·{" "}
                {alunos.filter((a) => a.turma_id === t.id).length} aluno(s)
              </option>
            ))}
          </select>
        </label>
        <div className="self-end text-xs text-muted tabular-nums">
          {alunosFiltrados.length} aluno(s) · {totalAtividades} atividades
          ativas
        </div>
      </Card>

      {grupos.length === 0 ? (
        <Card className="p-6 text-center text-sm text-muted">
          Nenhum aluno nas suas turmas ainda.
        </Card>
      ) : (
        grupos.map(({ turma, alunos: lista }) => (
          <section key={turma.id} className="space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex rounded-full border border-accent/40 bg-accent/10 px-3 py-1 text-xs font-bold text-accent">
                {turma.nome}
              </span>
              {turma.dia_semana || turma.turno ? (
                <span className="text-xs text-muted">
                  {[turma.dia_semana, turma.turno].filter(Boolean).join(" · ")}
                </span>
              ) : null}
            </div>

            <Card className="p-0 overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full min-w-[640px] text-sm border-collapse">
                  <thead>
                    <tr className="border-b border-surface-border bg-surface-elevated/80 text-left text-[11px] uppercase tracking-wide text-muted">
                      {gruposPorMateria.map((grupo, gi) => (
                        <Fragment key={`mh-${grupo.key}`}>
                          {gi > 0 ? (
                            <th
                              rowSpan={2}
                              className="w-3 p-0 align-stretch"
                              aria-hidden
                            >
                              <span className="block h-full min-h-[3.5rem] w-px mx-auto bg-accent/40" />
                            </th>
                          ) : null}
                          <th
                            colSpan={Math.max(grupo.atividades.length, 1)}
                            className="px-2 pt-2 pb-0 font-bold text-center text-accent normal-case tracking-normal"
                          >
                            {grupo.label}
                          </th>
                        </Fragment>
                      ))}
                    </tr>
                    <tr className="border-b border-surface-border bg-surface-elevated/80 text-left text-[11px] uppercase tracking-wide text-muted">
                      {gruposPorMateria.map((grupo) => (
                        <Fragment key={`ah-${grupo.key}`}>
                          {grupo.atividades.map((a) => (
                            <th
                              key={a.id}
                              className="px-2 py-2 font-semibold text-center whitespace-nowrap"
                              title={a.titulo}
                            >
                              ATV {a.aula_na_materia}
                            </th>
                          ))}
                        </Fragment>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {lista.map((aluno) => {
                      const stats = statsAluno(aluno);
                      return (
                        <Fragment key={aluno.id}>
                          <tr>
                            <td
                              colSpan={Math.max(checkCols, 1)}
                              className="bg-accent/12 px-3 py-2.5 border-t border-surface-border"
                            >
                              <Link
                                href={`/professor/alunos/${aluno.id}`}
                                className="flex items-center gap-2.5 min-w-0 group"
                                title={`${alunoNome(aluno)} (@${aluno.username})`}
                              >
                                <span
                                  className="flex size-8 shrink-0 items-center justify-center rounded-full bg-accent/20 text-xs font-bold text-accent"
                                  aria-hidden
                                >
                                  {initialLetter(aluno)}
                                </span>
                                <span className="min-w-0 flex-1 flex items-center gap-2 overflow-hidden">
                                  <span className="font-semibold leading-none whitespace-nowrap truncate group-hover:text-accent transition-colors">
                                    {alunoNome(aluno)}
                                  </span>
                                  <span className="text-[11px] text-muted whitespace-nowrap shrink-0">
                                    @{aluno.username}
                                  </span>
                                </span>
                                <span className="shrink-0 flex items-center gap-2">
                                  <span className="h-1.5 w-16 rounded-full bg-surface-border overflow-hidden">
                                    <span
                                      className="block h-full bg-accent"
                                      style={{ width: `${stats.percentual}%` }}
                                    />
                                  </span>
                                  <span className="text-[11px] font-semibold tabular-nums text-muted whitespace-nowrap">
                                    {stats.percentual}% · {stats.entregues}/
                                    {aluno.total}
                                  </span>
                                </span>
                              </Link>
                            </td>
                          </tr>
                          <tr className="hover:bg-surface-border/20 transition-colors">
                            {gruposPorMateria.map((grupo, gi) => (
                              <Fragment key={`row-${aluno.id}-${grupo.key}`}>
                                {gi > 0 ? (
                                  <td className="w-3 p-0" aria-hidden>
                                    <span className="block h-full min-h-[2.5rem] w-px mx-auto bg-accent/40" />
                                  </td>
                                ) : null}
                                {grupo.atividades.map((a) => {
                                  const ok = estaEntregue(aluno, a.id);
                                  const label = `${grupo.label} · ATV ${a.aula_na_materia} — ${a.titulo}`;
                                  return (
                                    <td
                                      key={a.id}
                                      className="px-2 py-2.5 text-center"
                                    >
                                      {ok ? (
                                        <span
                                          title={`${label} — entregue`}
                                          className="inline-flex size-7 items-center justify-center rounded-md bg-green-500/20 text-green-400"
                                        >
                                          <Check size={14} strokeWidth={3} />
                                        </span>
                                      ) : (
                                        <button
                                          type="button"
                                          title={`${label} — pendente. Clique para confirmar entrega`}
                                          aria-label={`Marcar entrega de ${alunoNome(aluno)} em ${label}`}
                                          className="inline-flex size-7 items-center justify-center rounded-md bg-surface-elevated text-muted/50 border border-surface-border/80 hover:border-accent hover:text-accent hover:bg-accent/10 transition-colors"
                                          onClick={() =>
                                            setPendente({
                                              alunoId: aluno.id,
                                              alunoNome: alunoNome(aluno),
                                              atividadeId: a.id,
                                              atividadeLabel: label,
                                            })
                                          }
                                        >
                                          <X size={12} />
                                        </button>
                                      )}
                                    </td>
                                  );
                                })}
                              </Fragment>
                            ))}
                          </tr>
                        </Fragment>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </Card>
          </section>
        ))
      )}

      <ProfessorMarcarEntregaDialog
        target={pendente}
        onClose={() => setPendente(null)}
        onMarked={(t) => {
          setMarcados((prev) => ({
            ...prev,
            [chaveMarca(t.alunoId, t.atividadeId)]: true,
          }));
          router.refresh();
        }}
      />
    </div>
  );
}
