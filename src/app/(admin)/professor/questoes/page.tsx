import { createClient } from "@/lib/supabase/server";
import { ProfessorQuestoesPanel } from "@/components/professor/ProfessorQuestoesPanel";
import { mapTrilhasConteudo } from "@/lib/data/professor-questoes";

export default async function ProfessorQuestoesPage() {
  const supabase = await createClient();

  const { data: trilhasRaw } = await supabase
    .from("trilhas")
    .select(
      `
      id, slug, nome, ordem,
      modulos (
        id, titulo, ordem,
        licoes (
          id, titulo, ordem, tipo,
          quizzes ( id )
        )
      )
    `
    )
    .order("ordem", { ascending: true });

  const trilhas = mapTrilhasConteudo(trilhasRaw ?? []);

  const { data: quizzes } = await supabase
    .from("quizzes")
    .select("id, licao_id, licoes(titulo, modulos(titulo, trilhas(nome)))");

  const quizOptions = (quizzes ?? []).map((q) => {
    const raw = q.licoes as unknown;
    const licao = (Array.isArray(raw) ? raw[0] : raw) as {
      titulo: string;
      modulos:
        | { titulo: string; trilhas: { nome: string } | { nome: string }[] }
        | { titulo: string; trilhas: { nome: string } | { nome: string }[] }[];
    } | null;
    const modulo = Array.isArray(licao?.modulos)
      ? licao.modulos[0]
      : licao?.modulos;
    const trilha = Array.isArray(modulo?.trilhas)
      ? modulo.trilhas[0]
      : modulo?.trilhas;
    return {
      id: q.id,
      label: `${trilha?.nome ?? "Trilha"} · ${modulo?.titulo ?? "Módulo"} — ${licao?.titulo ?? "Lição"}`,
    };
  });

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold">Gerenciar Perguntas</h2>
        <p className="text-sm text-muted mt-1">
          Visualize o banco de questões por trilha e módulo, exclua ou adicione
          novas perguntas.
        </p>
      </div>
      <ProfessorQuestoesPanel trilhas={trilhas} quizOptions={quizOptions} />
    </div>
  );
}
