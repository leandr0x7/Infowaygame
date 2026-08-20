"use client";

import { ComputadorAtividadesLockedNotice } from "@/components/learn/ComputadorAtividadesLockedNotice";
import { useAreaBloqueada } from "@/hooks/useAreasApp";

export function ComputadorAtividadesGate({
  children,
}: {
  children: React.ReactNode;
}) {
  const bloqueado = useAreaBloqueada("computador_atividades");
  if (bloqueado) return <ComputadorAtividadesLockedNotice />;
  return children;
}
