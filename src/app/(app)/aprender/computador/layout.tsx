"use client";

import { ComputadorLockedNotice } from "@/components/learn/ComputadorLockedNotice";
import { useAreaBloqueada } from "@/hooks/useAreasApp";

export default function ComputadorLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const bloqueado = useAreaBloqueada("computador_online");
  if (bloqueado) return <ComputadorLockedNotice />;
  return children;
}
