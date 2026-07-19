import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { fetchGestorPainelAtividades } from "@/lib/data/gestor-painel";
import { Card } from "@/components/ui/Card";

export default async function GestorProfessoresPage() {
  const supabase = await createClient();
  const data = await fetchGestorPainelAtividades(supabase, null);

  const porProfessor = data.professores.map((nome) => {
    const turmas = data.turmas.filter(
      (t) =>
        (t.professor_nome ?? "").trim().toLowerCase() === nome.trim().toLowerCase()
    );
    const totalAlunos = turmas.reduce((s, t) => s + t.total_alunos, 0);
    const alunosResp = turmas.reduce((s, t) => s + t.alunos_responderam, 0);
    const entregas = turmas.reduce((s, t) => s + t.total_entregas, 0);
    const comEntrega = turmas.filter((t) => t.status_entrega === "entregando")
      .length;

    return {
      nome,
      turmas: turmas.length,
      turmasComEntrega: comEntrega,
      totalAlunos,
      alunosResp,
      entregas,
    };
  });

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold">Professores</h2>
        <p className="text-sm text-muted mt-1">
          Resumo de entrega de atividades por professor. Clique para filtrar o
          painel.
        </p>
      </div>

      {porProfessor.length === 0 ? (
        <Card className="p-6 text-center text-sm text-muted">
          Nenhum professor encontrado.
        </Card>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2">
          {porProfessor.map((p) => (
            <Link key={p.nome} href={`/gestor?professor=${encodeURIComponent(p.nome)}`}>
              <Card className="p-4 h-full hover:border-accent/50 transition-colors space-y-2">
                <p className="font-semibold">Professor {p.nome}</p>
                <p className="text-xs text-muted">
                  {p.turmas} turmas · {p.turmasComEntrega} entregando
                </p>
                <p className="text-sm tabular-nums">
                  {p.alunosResp} de {p.totalAlunos} alunos · {p.entregas}{" "}
                  entregas
                </p>
              </Card>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
