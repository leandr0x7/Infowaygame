import { createClient } from "@/lib/supabase/server";
import {
  fetchAtividadesPorModuloProfessor,
  fetchEntregasProfessor,
} from "@/lib/data/professor-atividades";
import { ProfessorAtividadesTabs } from "@/components/professor/ProfessorAtividadesTabs";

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
  const [turmas, modulos] = professorNome
    ? await Promise.all([
        fetchEntregasProfessor(supabase, professorNome),
        fetchAtividadesPorModuloProfessor(supabase, professorNome),
      ])
    : [[], []];

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold">Entregas de atividades</h2>
        <p className="text-sm text-muted mt-1">
          Veja as respostas por turma ou navegue por módulo (as 7 trilhas
          essenciais) → atividade → questão, com as respostas dos alunos.
        </p>
      </div>

      <ProfessorAtividadesTabs turmas={turmas} modulos={modulos} />
    </div>
  );
}
