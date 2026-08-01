import { notFound, redirect } from "next/navigation";
import { createClient, getSessionUser } from "@/lib/supabase/server";
import { fetchProfessorAlunoChecklistDetail } from "@/lib/data/professor-alunos-checklist";
import { ProfessorAlunoChecklistDetailView } from "@/components/professor/ProfessorAlunoChecklistDetailView";

export default async function ProfessorAlunoChecklistPage({
  params,
}: {
  params: Promise<{ alunoId: string }>;
}) {
  const { alunoId } = await params;
  const user = await getSessionUser();
  if (!user) redirect("/login");

  const supabase = await createClient();
  const { data: teacherProfile } = await supabase
    .from("profiles")
    .select("display_name")
    .eq("id", user.id)
    .maybeSingle();

  const detail = await fetchProfessorAlunoChecklistDetail(supabase, alunoId, {
    professorUserId: user.id,
    professorNome: teacherProfile?.display_name ?? null,
  });

  if (!detail) notFound();

  return <ProfessorAlunoChecklistDetailView data={detail} />;
}
