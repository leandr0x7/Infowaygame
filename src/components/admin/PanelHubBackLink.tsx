"use client";

import { usePathname } from "next/navigation";
import { BackLink } from "@/components/ui/BackLink";

type PanelHubBackLinkProps = {
  /** Hub do painel atual (ex.: /professor, /gestor, /painel). */
  hubHref: string;
  label?: string;
};

/**
 * Em sub-rotas do painel, mostra "Voltar" para o hub — nunca para o jogo.
 * No hub em si, não renderiza nada (o footer já tem "Ir para o jogo").
 */
export function PanelHubBackLink({
  hubHref,
  label = "Voltar ao painel",
}: PanelHubBackLinkProps) {
  const pathname = usePathname();
  if (pathname === hubHref) return null;
  return <BackLink href={hubHref} label={label} />;
}
