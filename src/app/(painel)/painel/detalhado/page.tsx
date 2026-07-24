import { createClient } from "@/lib/supabase/server";
import { listAlunosParaDetalhado } from "@/lib/data/painel-detalhado";
import { PainelDetalhadoAlunosList } from "@/components/painel/PainelDetalhadoAlunosList";

export default async function PainelDetalhadoPage() {
  const supabase = await createClient();
  const alunos = await listAlunosParaDetalhado(supabase);

  return <PainelDetalhadoAlunosList alunos={alunos} />;
}
