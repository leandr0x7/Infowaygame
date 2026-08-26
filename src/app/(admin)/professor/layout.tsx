import { redirect } from "next/navigation";
import { createClient, getSessionUser } from "@/lib/supabase/server";
import { canAccessProfessorPanel, isSuperAdminEmail } from "@/lib/auth/super-admin";
import {
  PanelSidebarLayout,
  type PanelNavItem,
} from "@/components/admin/PanelSidebarLayout";
import { PanelHubBackLink } from "@/components/admin/PanelHubBackLink";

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
    .select("role, display_name")
    .eq("id", user.id)
    .single();

  if (!canAccessProfessorPanel(profile?.role, user.email)) {
    redirect("/aprender");
  }

  const isDev = isSuperAdminEmail(user.email);

  const items: PanelNavItem[] = [
    { href: "/professor", label: "Painel", icon: "dashboard", exact: true },
    { href: "/professor/atividades", label: "Atividades", icon: "clipboard" },
    { href: "/professor/liberar", label: "Liberar aulas", icon: "key" },
    { href: "/professor/turmas", label: "Turmas", icon: "users" },
  ];

  if (isDev) {
    items.unshift({
      href: "/painel",
      label: "Super Painel",
      icon: "sparkles",
      highlight: true,
    });
  }

  return (
    <PanelSidebarLayout
      brand="InfoPlay"
      title="Área do Professor"
      subtitle={profile?.display_name ?? user.email ?? undefined}
      items={items}
      footerItems={[
        { href: "/aprender", label: "Ir para o jogo", icon: "gamepad" },
      ]}
    >
      <div className="space-y-4">
        <PanelHubBackLink hubHref="/professor" label="Voltar ao painel" />
        {children}
      </div>
    </PanelSidebarLayout>
  );
}
