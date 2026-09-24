import { describe, expect, it } from "vitest";
import type { ArenaLeaderboardEntry } from "@/hooks/useArenaLeaderboard";
import type { ProfessorLiberarTurma } from "@/lib/data/professor-liberar";
import {
  entryMatchesTurma,
  labelTurmaRanking,
  rerankArenaEntries,
  turmaGroupKey,
} from "@/lib/ranking/professor-turmas";

function entry(
  partial: Partial<ArenaLeaderboardEntry> & { profile_id: string }
): ArenaLeaderboardEntry {
  return {
    posicao: 0,
    username: partial.profile_id,
    display_name: partial.profile_id,
    avatar_url: null,
    pontos_temporada: 0,
    patente_slug: null,
    eu: false,
    ...partial,
  };
}

const turmaA: ProfessorLiberarTurma = {
  id: "turma-a",
  professor_nome: "Ana",
  dia_semana: "Segunda",
  turno: "noite",
  alunos: 2,
};

const turmaB: ProfessorLiberarTurma = {
  id: "turma-b",
  professor_nome: "Ana",
  dia_semana: "Quarta",
  turno: "tarde",
  alunos: 1,
};

describe("ranking Meus alunos por turma", () => {
  it("monta o rótulo da turma", () => {
    expect(labelTurmaRanking("Segunda", "noite")).toBe("Segunda · Noite");
    expect(labelTurmaRanking(null, null)).toBe("Sem turma");
  });

  it("reordena posições só com os alunos do grupo", () => {
    const ranked = rerankArenaEntries([
      entry({ profile_id: "c", pontos_temporada: 10 }),
      entry({ profile_id: "a", pontos_temporada: 40 }),
      entry({ profile_id: "b", pontos_temporada: 20 }),
    ]);
    expect(ranked.map((e) => e.profile_id)).toEqual(["a", "b", "c"]);
    expect(ranked.map((e) => e.posicao)).toEqual([1, 2, 3]);
  });

  it("casa por turma_id e não mistura com outro dia/turno", () => {
    const aluno = entry({
      profile_id: "x",
      turma_id: "turma-a",
      dia_semana: "Quarta",
      turno: "tarde",
    });
    expect(entryMatchesTurma(aluno, turmaA)).toBe(true);
    expect(entryMatchesTurma(aluno, turmaB)).toBe(false);
  });

  it("agrupa sem turma_id pelo dia e turno", () => {
    const aluno = entry({
      profile_id: "y",
      dia_semana: "Quarta",
      turno: "tarde",
    });
    expect(turmaGroupKey(aluno, [turmaA, turmaB])).toBe("turma-b");
  });

  it("manda aluno sem turma para o grupo extra", () => {
    const aluno = entry({ profile_id: "z" });
    expect(turmaGroupKey(aluno, [turmaA, turmaB])).toBe("sem-turma");
  });
});
