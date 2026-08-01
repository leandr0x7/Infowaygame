import { redirect } from "next/navigation";
import { createClient, getSessionUser } from "@/lib/supabase/server";
import { canAccessGestorPanel } from "@/lib/auth/gestor-educacao";
import { canAccessPainelDev } from "@/lib/auth/painel-dev";
import {
  PanelSidebarLayout,
  type PanelNavItem,
} from "@/components/admin/PanelSidebarLayout";
import { PanelHubBackLink } from "@/components/admin/PanelHubBackLink";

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

  const isDev = canAccessPainelDev(user.email);

  const footerItems: PanelNavItem[] = [
    { href: "/aprender", label: "Ir para o jogo", icon: "gamepad" },
  ];

  if (isDev) {
    footerItems.unshift({
      href: "/painel",
      label: "Super Painel",
      icon: "sparkles",
      highlight: true,
    });
  }

  return (
    <PanelSidebarLayout
      brand="InfoPlay"
      title="Gestor de Educação"
      subtitle={profile?.display_name ?? user.email ?? undefined}
      items={[
        { href: "/gestor", label: "Painel", icon: "dashboard", exact: true },
        { href: "/gestor/turmas", label: "Turmas", icon: "users" },
        { href: "/gestor/turmas/checklist", label: "Checklist", icon: "clipboard" },
        { href: "/gestor/modulos", label: "Módulos", icon: "layers" },
        { href: "/gestor/questoes", label: "Perguntas", icon: "book" },
        { href: "/gestor/codigos", label: "Códigos", icon: "key" },
        { href: "/gestor/professores", label: "Professores", icon: "graduation" },
      ]}
      footerItems={footerItems}
    >
      <div className="space-y-4">
        <PanelHubBackLink hubHref="/gestor" label="Voltar ao painel" />
        {children}
      </div>
    </PanelSidebarLayout>
  );
}
