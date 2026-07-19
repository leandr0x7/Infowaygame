import { Suspense } from "react";
import { createClient } from "@/lib/supabase/server";
import { fetchGestorPainelAtividades } from "@/lib/data/gestor-painel";
import { GestorDashboard } from "@/components/gestor/GestorDashboard";
import { Card } from "@/components/ui/Card";

export default async function GestorPage({
  searchParams,
}: {
  searchParams: Promise<{ professor?: string }>;
}) {
  const params = await searchParams;
  const professor = params.professor?.trim() || null;
  const supabase = await createClient();

  try {
    const data = await fetchGestorPainelAtividades(supabase, professor);
    return (
      <Suspense fallback={<p className="text-sm text-muted">Carregando…</p>}>
        <GestorDashboard data={data} professorFiltro={professor} />
      </Suspense>
    );
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Não foi possível carregar o painel.";
    return (
      <Card className="p-6 text-center text-sm text-muted">{message}</Card>
    );
  }
}
