import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient, getSessionUser } from "@/lib/supabase/server";
import { canAccessPainelDev } from "@/lib/auth/painel-dev";

export default async function PainelDevLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await getSessionUser();
  if (!user) redirect("/login");

  if (!canAccessPainelDev(user.email)) {
    redirect("/aprender");
  }

  const supabase = await createClient();
  const { data: profile } = await supabase
    .from("profiles")
    .select("display_name")
    .eq("id", user.id)
    .maybeSingle();

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b border-surface-border">
        <div className="mx-auto flex max-w-5xl flex-col gap-3 px-4 py-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wide text-accent">
              InfoPlay · Dev
            </p>
            <h1 className="font-bold text-lg leading-tight">Super Painel</h1>
            <p className="text-xs text-muted">
              {profile?.display_name ?? user.email}
            </p>
          </div>
          <nav className="flex flex-wrap items-center gap-2 text-sm">
            <span className="rounded-full border border-accent/40 bg-accent/10 px-3 py-1 text-xs font-bold text-accent">
              Painel Dev
            </span>
            <Link
              href="/professor"
              className="rounded-full border border-surface-border px-3 py-1 text-xs font-semibold hover:border-accent/40 hover:text-accent"
            >
              Professor
            </Link>
            <Link
              href="/aprender"
              className="rounded-full border border-surface-border px-3 py-1 text-xs font-semibold hover:border-accent/40 hover:text-accent"
            >
              Jogo
            </Link>
            <Link href="/painel" className="hover:text-accent">
              Hub
            </Link>
            <Link href="/painel/alunos" className="hover:text-accent">
              Alunos
            </Link>
            <Link href="/painel/atividades" className="hover:text-accent">
              Atividades
            </Link>
            <Link href="/painel/codigos" className="hover:text-accent">
              Códigos
            </Link>
            <Link href="/gestor" className="hover:text-accent">
              Gestor
            </Link>
            <a href="/auth/signout" className="text-muted hover:text-foreground">
              Sair
            </a>
          </nav>
        </div>
      </header>
      <main className="mx-auto max-w-5xl px-4 py-6">{children}</main>
    </div>
  );
}
