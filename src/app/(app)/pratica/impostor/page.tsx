"use client";

import { ImpostorGame } from "@/components/impostor/ImpostorGame";
import { useAreaBloqueada } from "@/hooks/useAreasApp";

export default function PraticaImpostorPage() {
  const bloqueado = useAreaBloqueada("impostor");
  if (bloqueado) {
    return <p className="py-16 text-center text-sm text-muted">O Jogo do Impostor está indisponível no momento.</p>;
  }
  return <ImpostorGame />;
}
