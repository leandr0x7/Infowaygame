import { redirect } from "next/navigation";
import {
  LayoutDashboard,
  Users2,
  ClipboardList,
  KeyRound,
  ShieldCheck,
  GraduationCap,
  Gamepad2,
} from "lucide-react";
import { createClient, getSessionUser } from "@/lib/supabase/server";
import { canAccessPainelDev } from "@/lib/auth/painel-dev";
import { PanelSidebarLayout } from "@/components/admin/PanelSidebarLayout";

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
        { href: "/painel", label: "Hub", icon: LayoutDashboard, exact: true },
        { href: "/painel/alunos", label: "Alunos", icon: Users2 },
        { href: "/painel/atividades", label: "Atividades", icon: ClipboardList },
        { href: "/painel/codigos", label: "Códigos", icon: KeyRound },
        { href: "/gestor", label: "Gestor", icon: ShieldCheck },
        { href: "/professor", label: "Professor", icon: GraduationCap },
      ]}
      footerItems={[{ href: "/aprender", label: "Ir para o jogo", icon: Gamepad2 }]}
    >
      {children}
    </PanelSidebarLayout>
  );
}
