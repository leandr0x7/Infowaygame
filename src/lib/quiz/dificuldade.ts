import type { Dificuldade, Questao } from "@/types/database";

const DIFICULDADE_RANK: Record<Dificuldade, number> = {
  basico: 0,
  intermediario: 1,
  avancado: 2,
};

/** Ordena questões: básico → intermediário → avançado, depois por ordem original. */
export function sortQuestoesPorDificuldade<T extends Pick<Questao, "dificuldade" | "ordem">>(
  questoes: T[]
): T[] {
  return [...questoes].sort((a, b) => {
    const da = DIFICULDADE_RANK[a.dificuldade ?? "basico"];
    const db = DIFICULDADE_RANK[b.dificuldade ?? "basico"];
    if (da !== db) return da - db;
    return a.ordem - b.ordem;
  });
}

export function labelDificuldade(d: Dificuldade): string {
  const labels: Record<Dificuldade, string> = {
    basico: "Básico",
    intermediario: "Intermediário",
    avancado: "Avançado",
  };
  return labels[d];
}
