"use client";

import Link from "next/link";
import { LayoutDashboard } from "@/lib/icons/game";
import { useProfile } from "@/hooks/useProfile";
import { createClient } from "@/lib/supabase/client";
import { useEffect, useState } from "react";
import { canAccessProfessorPanel } from "@/lib/auth/super-admin";

type ProfessorPanelLinkProps = {
  /** `menu` = linha larga (sheet mobile); default = chip do topo desktop */
  variant?: "chip" | "menu";
  onNavigate?: () => void;
};

export function ProfessorPanelLink({
  variant = "chip",
  onNavigate,
}: ProfessorPanelLinkProps = {}) {
  const { profile, loading } = useProfile();
  const [email, setEmail] = useState<string | null>(null);

  useEffect(() => {
    const supabase = createClient();
    supabase.auth.getUser().then(({ data: { user } }) => {
      setEmail(user?.email ?? null);
    });
  }, []);

  if (loading) return null;
  if (!canAccessProfessorPanel(profile?.role, email)) return null;

  if (variant === "menu") {
    return (
      <Link
        href="/professor"
        onClick={onNavigate}
        className="flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium transition-colors hover:bg-background"
      >
        <span className="flex size-9 items-center justify-center rounded-full bg-accent/15">
          <LayoutDashboard size={18} className="text-accent" />
        </span>
        <span className="flex-1">Painel do professor</span>
      </Link>
    );
  }

  return (
    <Link
      href="/professor"
      onClick={onNavigate}
      className="inline-flex items-center gap-1.5 rounded-full border border-surface-border bg-surface-elevated px-3 py-1.5 text-xs font-medium text-muted transition-colors hover:border-accent/50 hover:text-foreground"
    >
      <LayoutDashboard size={14} className="text-accent" />
      Painel
    </Link>
  );
}
