import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient, getSessionUser } from "@/lib/supabase/server";
import { canAccessGestorPanel } from "@/lib/auth/gestor-educacao";

export default async function GestorLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await getSessionUser();
  if (!user) redirect("/login");

  const supabase = await createClient();
  const { data: profile } = await supabase
    .from("profiles")
    .select("role, display_name")
    .eq("id", user.id)
    .maybeSingle();

  if (!canAccessGestorPanel(profile?.role, user.email)) {
    redirect("/aprender");
  }

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b border-surface-border">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-4 px-4 py-4">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wide text-accent">
              InfoPlay
            </p>
            <h1 className="font-bold text-lg leading-tight">
              Gestor de Educação
            </h1>
          </div>
          <nav className="flex flex-wrap items-center gap-3 text-sm">
            <Link href="/gestor" className="hover:text-accent">
              Painel
            </Link>
            <Link href="/gestor/turmas" className="hover:text-accent">
              Turmas
            </Link>
            <Link href="/gestor/modulos" className="hover:text-accent">
              Módulos
            </Link>
            <Link href="/gestor/professores" className="hover:text-accent">
              Professores
            </Link>
            <a
              href="/auth/signout"
              className="text-muted hover:text-foreground"
            >
              Sair
            </a>
          </nav>
        </div>
      </header>
      <main className="mx-auto max-w-5xl px-4 py-6">{children}</main>
    </div>
  );
}
