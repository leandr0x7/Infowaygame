/**
 * Títulos da trilha não devem citar o professor que enviou o material.
 * Ex.: "5. Windows na prática (Hebert)" → "5. Windows na prática"
 */
import { PROFESSORES_CADASTRO } from "@/lib/data/signup-turma";

const AUTHOR_NAMES = [...PROFESSORES_CADASTRO, "Herbert"]
  .map((n) => n.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"))
  .join("|");

const AUTHOR_SUFFIX = new RegExp(`\\s*\\((${AUTHOR_NAMES})\\)\\s*$`, "i");

export function stripTeacherAttribution(title: string): string {
  return title.replace(AUTHOR_SUFFIX, "").trim();
}

/** Placeholders internos da reorg — não entram na trilha do aluno. */
export function isInternalPlaceholderLesson(titulo: string): boolean {
  return /^\s*reserva\b/i.test(titulo);
}
