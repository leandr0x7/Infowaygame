"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useMemo, useState } from "react";
import { Card } from "@/components/ui/Card";
import type {
  GestorPainelData,
  GestorTurmaStats,
} from "@/lib/data/gestor-painel";

function PctBar({ value, tone = "accent" }: { value: number; tone?: "accent" | "ok" | "warn" }) {
  const clamped = Math.max(0, Math.min(100, value));
  const color =
    tone === "ok"
      ? "bg-emerald-500"
      : tone === "warn"
        ? "bg-amber-500"
        : "bg-accent";
  return (
    <div className="h-1.5 w-full overflow-hidden rounded-full bg-surface-border">
      <div
        className={`h-full rounded-full ${color} transition-all`}
        style={{ width: `${clamped}%` }}
      />
    </div>
  );
}

function StatTile({
  label,
  value,
  hint,
}: {
  label: string;
  value: string | number;
  hint?: string;
}) {
  return (
    <Card className="p-4 space-y-1">
      <p className="text-[11px] uppercase tracking-wide text-muted font-semibold">
        {label}
      </p>
      <p className="text-2xl font-bold tabular-nums">{value}</p>
      {hint ? <p className="text-xs text-muted">{hint}</p> : null}
    </Card>
  );
}

function TurmaRow({ turma }: { turma: GestorTurmaStats }) {
  const entregando = turma.status_entrega === "entregando";
  return (
    <Card className="p-4 space-y-3">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="font-semibold text-sm leading-snug">{turma.label}</p>
          <p className="text-xs text-muted mt-1">
            {turma.alunos_responderam} de {turma.total_alunos} alunos responderam
            {" · "}
            {turma.atividades_com_entrega} de {turma.total_atividades} atividades
            com entrega
          </p>
        </div>
        <span
          className={`shrink-0 text-[10px] font-bold uppercase tracking-wide px-2 py-1 rounded-full ${
            entregando
              ? "bg-emerald-500/15 text-emerald-400"
              : "bg-amber-500/15 text-amber-400"
          }`}
        >
          {entregando ? "Entregando" : "Sem entrega"}
        </span>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <div className="space-y-1.5">
          <div className="flex justify-between text-xs">
            <span className="text-muted">Participação</span>
            <span className="font-semibold tabular-nums">{turma.pct_alunos}%</span>
          </div>
          <PctBar
            value={Number(turma.pct_alunos)}
            tone={turma.pct_alunos > 0 ? "ok" : "warn"}
          />
        </div>
        <div className="space-y-1.5">
          <div className="flex justify-between text-xs">
            <span className="text-muted">Atividades cobertas</span>
            <span className="font-semibold tabular-nums">
              {turma.pct_atividades}%
            </span>
          </div>
          <PctBar value={Number(turma.pct_atividades)} />
        </div>
      </div>

      {turma.modulos.length > 0 && (
        <div className="border-t border-surface-border pt-3 space-y-2">
          <p className="text-[11px] uppercase tracking-wide text-muted font-semibold">
            Por módulo
          </p>
          <ul className="space-y-2">
            {turma.modulos.map((m) => (
              <li key={m.modulo_id} className="space-y-1">
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="truncate">{m.titulo}</span>
                  <span className="shrink-0 tabular-nums text-muted">
                    {m.atividades_com_entrega}/{m.atividades_total} ·{" "}
                    {m.alunos_responderam}/{m.total_alunos} alunos ·{" "}
                    {m.pct_enviadas}%
                  </span>
                </div>
                <PctBar value={Number(m.pct_enviadas)} />
              </li>
            ))}
          </ul>
        </div>
      )}
    </Card>
  );
}

interface GestorDashboardProps {
  data: GestorPainelData;
  professorFiltro: string | null;
}

export function GestorDashboard({
  data,
  professorFiltro,
}: GestorDashboardProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [statusFiltro, setStatusFiltro] = useState<"todas" | "entregando" | "sem_entrega">(
    "todas"
  );

  const turmasFiltradas = useMemo(() => {
    if (statusFiltro === "todas") return data.turmas;
    return data.turmas.filter((t) => t.status_entrega === statusFiltro);
  }, [data.turmas, statusFiltro]);

  function onProfessorChange(value: string) {
    const params = new URLSearchParams(searchParams.toString());
    if (value) params.set("professor", value);
    else params.delete("professor");
    const qs = params.toString();
    router.push(qs ? `/gestor?${qs}` : "/gestor");
  }

  const { resumo } = data;

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold">Visão geral</h2>
        <p className="text-sm text-muted mt-1">
          Monitoramento de entregas de atividades por turma e professor.
        </p>
      </div>

      <section className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <StatTile
          label="Turmas"
          value={resumo.total_turmas}
          hint={`${resumo.turmas_com_entrega} entregando · ${resumo.turmas_sem_entrega} sem entrega`}
        />
        <StatTile
          label="Alunos"
          value={`${resumo.alunos_que_responderam} de ${resumo.total_alunos}`}
          hint="Responderam ao menos uma atividade"
        />
        <StatTile
          label="Entregas"
          value={resumo.total_entregas}
          hint={`${resumo.total_atividades} atividades ativas no catálogo`}
        />
        <StatTile
          label="Professores"
          value={data.professores.length}
          hint="Com turmas vinculadas"
        />
      </section>

      <section className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-1.5 min-w-0 flex-1 max-w-sm">
          <label htmlFor="gestor-professor" className="text-xs font-semibold text-muted">
            Filtrar por professor
          </label>
          <select
            id="gestor-professor"
            value={professorFiltro ?? ""}
            onChange={(e) => onProfessorChange(e.target.value)}
            className="w-full rounded-xl border border-surface-border bg-surface-elevated px-3 py-2.5 text-sm outline-none focus:border-accent"
          >
            <option value="">Todos os professores</option>
            {data.professores.map((p) => (
              <option key={p} value={p}>
                Professor {p}
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-wrap gap-2">
          {(
            [
              ["todas", "Todas"],
              ["entregando", "Entregando"],
              ["sem_entrega", "Sem entrega"],
            ] as const
          ).map(([key, label]) => (
            <button
              key={key}
              type="button"
              onClick={() => setStatusFiltro(key)}
              className={`rounded-full px-3 py-1.5 text-xs font-semibold border transition-colors ${
                statusFiltro === key
                  ? "border-accent bg-accent/15 text-accent"
                  : "border-surface-border text-muted hover:text-foreground"
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </section>

      <section className="space-y-3">
        <div className="flex items-center justify-between gap-2">
          <h3 className="text-lg font-bold">Turmas</h3>
          <Link
            href="/gestor/modulos"
            className="text-xs font-semibold text-accent hover:underline"
          >
            Ver por módulo →
          </Link>
        </div>

        {turmasFiltradas.length === 0 ? (
          <Card className="p-6 text-center text-sm text-muted">
            Nenhuma turma encontrada com os filtros atuais.
          </Card>
        ) : (
          <div className="space-y-3">
            {turmasFiltradas.map((turma) => (
              <TurmaRow key={turma.turma_key || turma.turma_id} turma={turma} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
