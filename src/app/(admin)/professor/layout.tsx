import Link from "next/link";
import { Gamepad2 } from "@/lib/icons/game";
import { redirect } from "next/navigation";
import { createClient, getSessionUser } from "@/lib/supabase/server";
import { canAccessProfessorPanel, isSuperAdminEmail } from "@/lib/auth/super-admin";
import { BackLink } from "@/components/ui/BackLink";

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await getSessionUser();
  if (!user) redirect("/login");

  const supabase = await createClient();
  const { data: profile } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .single();

  if (!canAccessProfessorPanel(profile?.role, user.email)) {
    redirect("/aprender");
  }

  const isDev = isSuperAdminEmail(user.email);

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b border-surface-border px-4 py-4 max-w-2xl mx-auto flex items-center justify-between">
        <h1 className="font-bold text-accent">Área do Professor</h1>
        <nav className="flex gap-4 text-sm">
          {isDev && (
            <Link href="/painel" className="font-semibold text-accent hover:text-accent/80">
              Super Painel
            </Link>
          )}
          <Link href="/professor" className="hover:text-accent">
            Painel
          </Link>
          <Link
            href="/professor/atividades"
            className="font-semibold text-accent hover:text-accent/80"
          >
            Atividades
          </Link>
          <Link href="/professor/turmas" className="hover:text-accent">
            Turmas
          </Link>
          <Link href="/professor/questoes" className="hover:text-accent">
            Perguntas
          </Link>
          <Link
            href="/aprender"
            className="inline-flex items-center gap-1.5 text-muted hover:text-foreground"
          >
            <Gamepad2 size={16} />
            Ir para o jogo
          </Link>
        </nav>
      </header>
      <main className="max-w-4xl mx-auto px-4 py-6 space-y-4">
        <BackLink href="/aprender" label="Voltar ao jogo" />
        {children}
      </main>
    </div>
  );
}
