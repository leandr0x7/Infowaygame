"use client";

import { usePathname } from "next/navigation";
import { useArenaFocus } from "@/contexts/ArenaFocusContext";

/** True quando o aluno está em partida / questionário — ocultar convites de duelo. */
export function useIsInGameplay(): boolean {
  const pathname = usePathname();
  const { isActive: arenaFocus } = useArenaFocus();

  if (arenaFocus) return true;
  if (pathname.startsWith("/quiz/")) return true;
  if (/^\/atividades\/[^/]+/.test(pathname)) return true;
  if (pathname.startsWith("/aprender/computador/sessao/")) return true;

  return false;
}
