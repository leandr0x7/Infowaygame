"use client";

import { ClanLockedNotice } from "@/components/clan/ClanLockedNotice";
import { ClanHub } from "@/components/clan/ClanHub";
import { useAreaBloqueada } from "@/hooks/useAreasApp";

export default function ClanPage() {
  const bloqueado = useAreaBloqueada("clan");

  if (bloqueado) {
    return <ClanLockedNotice />;
  }

  return <ClanHub />;
}
