"use client";

import Link from "next/link";
import { LayoutDashboard } from "lucide-react";
import { useProfile } from "@/hooks/useProfile";
import { createClient } from "@/lib/supabase/client";
import { useEffect, useState } from "react";
import { canAccessProfessorPanel } from "@/lib/auth/super-admin";

export function ProfessorPanelLink() {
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

  return (
    <Link
      href="/professor"
      className="inline-flex items-center gap-1.5 rounded-full border border-surface-border bg-surface-elevated px-3 py-1.5 text-xs font-medium text-muted transition-colors hover:border-accent/50 hover:text-foreground"
    >
      <LayoutDashboard size={14} className="text-accent" />
      Painel do professor
    </Link>
  );
}
