import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { fetchGestorPainelAtividades } from "@/lib/data/gestor-painel";
import { Card } from "@/components/ui/Card";

export default async function GestorTurmasPage({
  searchParams,
}: {
  searchParams: Promise<{ professor?: string; status?: string }>;
}) {
  const params = await searchParams;
  const professor = params.professor?.trim() || null;
  const status = params.status === "entregando" || params.status === "sem_entrega"
    ? params.status
    : "todas";

  const supabase = await createClient();
  const data = await fetchGestorPainelAtividades(supabase, professor);

  const turmas =
    status === "todas"
      ? data.turmas
      : data.turmas.filter((t) => t.status_entrega === status);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold">Turmas</h2>
        <p className="text-sm text-muted mt-1">
          Todas as turmas com alunos matriculados e status de entrega de
          atividades.{" "}
          <Link href="/gestor/turmas/checklist" className="text-accent hover:underline">
            Ver checklist detalhado por aluno →
          </Link>
        </p>
      </div>

      <div className="flex flex-wrap gap-2 text-xs">
        {(
          [
            ["todas", "Todas"],
            ["entregando", "Entregando"],
            ["sem_entrega", "Sem entrega"],
          ] as const
        ).map(([key, label]) => {
          const qs = new URLSearchParams();
          if (professor) qs.set("professor", professor);
          if (key !== "todas") qs.set("status", key);
          const href = qs.toString()
            ? `/gestor/turmas?${qs}`
            : "/gestor/turmas";
          const active = status === key;
          return (
            <Link
              key={key}
              href={href}
              className={`rounded-full px-3 py-1.5 font-semibold border ${
                active
                  ? "border-accent bg-accent/15 text-accent"
                  : "border-surface-border text-muted hover:text-foreground"
              }`}
            >
              {label}
            </Link>
          );
        })}
      </div>

      {turmas.length === 0 ? (
        <Card className="p-6 text-center text-sm text-muted">
          Nenhuma turma neste filtro.
        </Card>
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-surface-border">
          <table className="w-full min-w-[640px] text-left text-sm">
            <thead className="bg-surface-elevated text-xs uppercase tracking-wide text-muted">
              <tr>
                <th className="px-4 py-3 font-semibold">Turma</th>
                <th className="px-4 py-3 font-semibold">Professor</th>
                <th className="px-4 py-3 font-semibold">Alunos</th>
                <th className="px-4 py-3 font-semibold">Atividades</th>
                <th className="px-4 py-3 font-semibold">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-surface-border">
              {turmas.map((t) => (
                <tr key={t.turma_key || t.turma_id}>
                  <td className="px-4 py-3 font-medium">{t.label}</td>
                  <td className="px-4 py-3 text-muted">
                    {t.professor_nome
                      ? `Professor ${t.professor_nome}`
                      : "—"}
                  </td>
                  <td className="px-4 py-3 tabular-nums">
                    {t.alunos_responderam} de {t.total_alunos}
                  </td>
                  <td className="px-4 py-3 tabular-nums">
                    {t.atividades_com_entrega}/{t.total_atividades} (
                    {t.pct_atividades}%)
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className={`text-[10px] font-bold uppercase tracking-wide px-2 py-1 rounded-full ${
                        t.status_entrega === "entregando"
                          ? "bg-emerald-500/15 text-emerald-400"
                          : "bg-amber-500/15 text-amber-400"
                      }`}
                    >
                      {t.status_entrega === "entregando"
                        ? "Entregando"
                        : "Sem entrega"}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
