import { redirect } from "next/navigation";
import {
  LayoutDashboard,
  ClipboardList,
  Users2,
  BookOpen,
  Sparkles,
  Gamepad2,
} from "lucide-react";
import { createClient, getSessionUser } from "@/lib/supabase/server";
import { canAccessProfessorPanel, isSuperAdminEmail } from "@/lib/auth/super-admin";
import { PanelSidebarLayout, type PanelNavItem } from "@/components/admin/PanelSidebarLayout";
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
    .select("role, display_name")
    .eq("id", user.id)
    .single();

  if (!canAccessProfessorPanel(profile?.role, user.email)) {
    redirect("/aprender");
  }

  const isDev = isSuperAdminEmail(user.email);

  const items: PanelNavItem[] = [
    { href: "/professor", label: "Painel", icon: LayoutDashboard, exact: true },
    { href: "/professor/atividades", label: "Atividades", icon: ClipboardList },
    { href: "/professor/turmas", label: "Turmas", icon: Users2 },
    { href: "/professor/questoes", label: "Perguntas", icon: BookOpen },
  ];

  if (isDev) {
    items.unshift({
      href: "/painel",
      label: "Super Painel",
      icon: Sparkles,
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
        { href: "/aprender", label: "Ir para o jogo", icon: Gamepad2 },
      ]}
    >
      <div className="space-y-4">
        <BackLink href="/aprender" label="Voltar ao jogo" />
        {children}
      </div>
    </PanelSidebarLayout>
  );
}
