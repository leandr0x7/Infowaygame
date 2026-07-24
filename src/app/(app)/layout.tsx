"use client";

import { AuthGuard } from "@/components/auth/AuthGuard";
import { AppShell } from "@/components/layout/AppShell";
import { EntrySplash } from "@/components/layout/SplashScreen";

export default function AppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      <EntrySplash />
      <AppShell>
        <AuthGuard>{children}</AuthGuard>
      </AppShell>
    </>
  );
}
