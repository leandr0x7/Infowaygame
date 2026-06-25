import { createClient } from "@/lib/supabase/server";
import { QuestionForm } from "@/components/admin/AdminForms";

export default async function ProfessorQuestoesPage() {
  const supabase = await createClient();

  const { data: quizzes } = await supabase
    .from("quizzes")
    .select("id, licao_id, licoes(titulo, modulos(titulo))");

  const quizOptions = (quizzes ?? []).map((q) => {
    const raw = q.licoes as unknown;
    const licao = (Array.isArray(raw) ? raw[0] : raw) as {
      titulo: string;
      modulos: { titulo: string } | { titulo: string }[];
    } | null;
    const modulo = Array.isArray(licao?.modulos)
      ? licao.modulos[0]
      : licao?.modulos;
    return {
      id: q.id,
      label: `${modulo?.titulo ?? "Módulo"} — ${licao?.titulo ?? "Lição"}`,
    };
  });

  return (
    <div className="space-y-6">
      <h2 className="text-xl font-bold">Gerenciar Perguntas</h2>
      <QuestionForm quizzes={quizOptions} />
    </div>
  );
}
