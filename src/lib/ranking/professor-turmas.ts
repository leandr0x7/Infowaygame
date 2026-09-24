import { formatTurno } from "@/lib/data/turma";
import { normalizeTurmaField } from "@/lib/data/normalizeTurma";
import type { ProfessorLiberarTurma } from "@/lib/data/professor-liberar";
import type { ArenaLeaderboardEntry } from "@/hooks/useArenaLeaderboard";

export function labelTurmaRanking(
  dia?: string | null,
  turno?: string | null
): string {
  const d = dia?.trim() || "";
  const t = formatTurno(turno);
  if (d && t) return `${d} · ${t}`;
  return d || t || "Sem turma";
}

export function rerankArenaEntries(
  entries: ArenaLeaderboardEntry[]
): ArenaLeaderboardEntry[] {
  return [...entries]
    .sort((a, b) => b.pontos_temporada - a.pontos_temporada)
    .map((e, i) => ({ ...e, posicao: i + 1 }));
}

export function entryMatchesTurma(
  entry: ArenaLeaderboardEntry,
  turma: ProfessorLiberarTurma
): boolean {
  if (entry.turma_id) return entry.turma_id === turma.id;
  return (
    normalizeTurmaField(entry.dia_semana ?? "") ===
      normalizeTurmaField(turma.dia_semana) &&
    normalizeTurmaField(entry.turno ?? "") ===
      normalizeTurmaField(turma.turno)
  );
}

export function turmaGroupKey(
  entry: ArenaLeaderboardEntry,
  turmas: ProfessorLiberarTurma[]
): string {
  const byId = turmas.find((t) => t.id === entry.turma_id);
  if (byId) return byId.id;
  const byFields = turmas.find((t) => entryMatchesTurma(entry, t));
  if (byFields) return byFields.id;
  return "sem-turma";
}

export function labelTurmaFromId(
  id: string,
  turmas: ProfessorLiberarTurma[]
): string {
  if (id === "sem-turma") return "Sem turma";
  const t = turmas.find((x) => x.id === id);
  if (!t) return "Turma";
  return labelTurmaRanking(t.dia_semana, t.turno);
}
