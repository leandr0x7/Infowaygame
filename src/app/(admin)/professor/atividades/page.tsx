import { createClient } from "@/lib/supabase/server";
import { Card } from "@/components/ui/Card";
import { normalizeTurmaField } from "@/lib/data/normalizeTurma";

export default async function ProfessorAtividadesPage() {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { data: teacherProfile } = await supabase
    .from("profiles")
    .select("display_name")
    .eq("id", user?.id ?? "")
    .single();

  const professorNome = teacherProfile?.display_name ?? "";

  const { data: respostas } = await supabase
    .from("atividade_respostas")
    .select(
      `
      id,
      resposta_texto,
      concluida_em,
      profile:profiles(id, display_name, username, professor_nome, turma_id),
      atividade:atividades(id, titulo, semana)
    `
    )
    .order("concluida_em", { ascending: false })
    .limit(50);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold">Entregas de atividades</h2>
        <p className="text-sm text-muted mt-1">
          Respostas recentes dos alunos. Seus alunos aparecem com destaque.
        </p>
      </div>

      {!respostas?.length ? (
        <Card className="p-6 text-center text-sm text-muted">
          Nenhuma entrega registrada ainda.
        </Card>
      ) : (
        <ul className="space-y-2">
          {respostas.map((r) => {
            const profileRaw = r.profile;
            const profile = (Array.isArray(profileRaw) ? profileRaw[0] : profileRaw) as {
              id: string;
              display_name: string;
              username: string;
              professor_nome: string | null;
            } | null;
            const atividadeRaw = r.atividade;
            const atividade = (Array.isArray(atividadeRaw) ? atividadeRaw[0] : atividadeRaw) as {
              titulo: string;
              semana: number;
            } | null;
            const isMeuAluno =
              professorNome &&
              profile?.professor_nome &&
              normalizeTurmaField(profile.professor_nome) ===
                normalizeTurmaField(professorNome);

            return (
              <li key={r.id}>
                <Card
                  className={`p-4 ${
                    isMeuAluno
                      ? "border-yellow-400/40 bg-yellow-400/5 shadow-[0_0_12px_rgba(250,204,21,0.12)]"
                      : ""
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="font-semibold text-sm truncate">
                        {profile?.display_name ?? "Aluno"}
                        {isMeuAluno && (
                          <span className="text-xs text-yellow-400 ml-2">
                            Seu aluno
                          </span>
                        )}
                      </p>
                      <p className="text-xs text-muted">
                        Semana {atividade?.semana} · {atividade?.titulo}
                      </p>
                      <p className="text-sm mt-2 line-clamp-2">{r.resposta_texto}</p>
                    </div>
                    <time className="text-[10px] text-muted shrink-0">
                      {new Date(r.concluida_em).toLocaleDateString("pt-BR")}
                    </time>
                  </div>
                </Card>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
