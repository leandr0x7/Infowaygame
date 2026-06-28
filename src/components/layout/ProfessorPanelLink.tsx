"use client";

import Link from "next/link";
import { LayoutDashboard } from "lucide-react";
import { useProfile } from "@/hooks/useProfile";

export function ProfessorPanelLink() {
  const { profile, loading } = useProfile();

  if (loading) return null;
  if (profile?.role !== "teacher" && profile?.role !== "admin") return null;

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
