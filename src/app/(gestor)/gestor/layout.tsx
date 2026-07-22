import { redirect } from "next/navigation";
import { LayoutDashboard, Layers, Users2, GraduationCap } from "lucide-react";
import { createClient, getSessionUser } from "@/lib/supabase/server";
import { canAccessGestorPanel } from "@/lib/auth/gestor-educacao";
import { PanelSidebarLayout } from "@/components/admin/PanelSidebarLayout";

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
    <PanelSidebarLayout
      brand="InfoPlay"
      title="Gestor de Educação"
      subtitle={profile?.display_name ?? user.email ?? undefined}
      items={[
        { href: "/gestor", label: "Painel", icon: LayoutDashboard, exact: true },
        { href: "/gestor/turmas", label: "Turmas", icon: Users2 },
        { href: "/gestor/modulos", label: "Módulos", icon: Layers },
        { href: "/gestor/professores", label: "Professores", icon: GraduationCap },
      ]}
    >
      {children}
    </PanelSidebarLayout>
  );
}
