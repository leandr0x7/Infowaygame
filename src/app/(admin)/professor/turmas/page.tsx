import { createClient } from "@/lib/supabase/server";
import { TurmaManager } from "@/components/admin/AdminForms";

export default async function ProfessorTurmasPage() {
  const supabase = await createClient();

  const { data: turmas } = await supabase.from("turmas").select("*");
  const { data: codes } = await supabase.from("invite_codes").select("*");

  return (
    <div className="space-y-6">
      <h2 className="text-xl font-bold">Gerenciar Turmas</h2>
      <TurmaManager
        turmas={turmas ?? []}
        codes={codes ?? []}
      />
    </div>
  );
}
