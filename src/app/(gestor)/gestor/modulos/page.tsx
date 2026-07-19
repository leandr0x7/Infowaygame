import { createClient } from "@/lib/supabase/server";
import { fetchGestorPainelAtividades } from "@/lib/data/gestor-painel";
import { GestorModulosView } from "@/components/gestor/GestorModulosView";

export default async function GestorModulosPage({
  searchParams,
}: {
  searchParams: Promise<{ professor?: string }>;
}) {
  const params = await searchParams;
  const professor = params.professor?.trim() || null;
  const supabase = await createClient();
  const data = await fetchGestorPainelAtividades(supabase, professor);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold">Módulos</h2>
        <p className="text-sm text-muted mt-1">
          Percentual de atividades com entrega por módulo, turma e professor.
        </p>
      </div>
      <GestorModulosView data={data} />
    </div>
  );
}
