import { redirect } from "next/navigation";
import { createClient, getSessionUser } from "@/lib/supabase/server";
import { canAccessPainelDev } from "@/lib/auth/painel-dev";
import { PanelSidebarLayout } from "@/components/admin/PanelSidebarLayout";
import { PanelHubBackLink } from "@/components/admin/PanelHubBackLink";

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
    <PanelSidebarLayout
      brand="InfoPlay · Dev"
      title="Super Painel"
      subtitle={profile?.display_name ?? user.email ?? undefined}
      badge="Painel Dev"
      items={[
        { href: "/painel", label: "Hub", icon: "dashboard", exact: true },
        { href: "/painel/engajamento", label: "Engajamento", icon: "layers" },
        { href: "/painel/cursos", label: "Cursos", icon: "graduation" },
        { href: "/painel/turmas", label: "Turmas", icon: "users" },
        { href: "/painel/alunos", label: "Alunos e professores", icon: "users" },
        { href: "/painel/detalhado", label: "Detalhado", icon: "layers" },
        { href: "/painel/atividades", label: "Atividades", icon: "clipboard" },
        { href: "/painel/questoes", label: "Perguntas", icon: "book" },
        { href: "/painel/codigos", label: "Códigos", icon: "key" },
        { href: "/painel/ranking", label: "Ranking Arena", icon: "users" },
        { href: "/painel/liberacoes", label: "Liberações Concurso", icon: "shield" },
        { href: "/painel/notificacoes", label: "Push / avisos", icon: "bell" },
        { href: "/painel/emblemas", label: "Emblemas marco", icon: "shield" },
        { href: "/painel/presentes", label: "Presentes", icon: "gift" },
        { href: "/gestor", label: "Gestor", icon: "shield" },
        { href: "/professor", label: "Professor", icon: "graduation" },
      ]}
      footerItems={[{ href: "/aprender", label: "Ir para o jogo", icon: "gamepad" }]}
    >
      <div className="space-y-4">
        <PanelHubBackLink hubHref="/painel" label="Voltar ao painel" />
        {children}
      </div>
    </PanelSidebarLayout>
  );
}
