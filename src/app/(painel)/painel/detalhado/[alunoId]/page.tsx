import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { fetchDetalheAluno } from "@/lib/data/painel-detalhado";
import { PainelDetalhadoAlunoView } from "@/components/painel/PainelDetalhadoAlunoView";

type Props = {
  params: Promise<{ alunoId: string }>;
};

export default async function PainelDetalhadoAlunoPage({ params }: Props) {
  const { alunoId } = await params;
  const supabase = await createClient();
  const data = await fetchDetalheAluno(supabase, alunoId);

  if (!data) notFound();

  return <PainelDetalhadoAlunoView data={data} />;
}
