import { describe, expect, it } from "vitest";
import {
  chaveInicial,
  dividirGrupos,
  proximoPasso,
  rodadaRoundRobin,
  rodadasNoGrupo,
  tabelaGrupo,
  type Confronto,
  type Formato,
} from "@/lib/campeonato/chave";

function seeded(seed: number) {
  let s = seed;
  return () => ((s = (s * 16807) % 2147483647) / 2147483647);
}

const ids = (n: number) => Array.from({ length: n }, (_, i) => `e${i + 1}`);

/** Joga o campeonato inteiro com placares aleatórios; devolve campeão e confrontos. */
function simular(formato: Formato, n: number, seed = 1) {
  const rand = seeded(seed);
  const entradas = ids(n);
  const confrontos: Confronto[] = [];
  let rodada = 0;
  for (let guard = 0; guard < 50; guard++) {
    const passo = proximoPasso(formato, entradas, confrontos);
    if (passo.tipo === "campeao") return { campeao: passo.campeao, confrontos };
    if (passo.tipo === "aguardando") throw new Error("rodada não fechou");
    rodada++;
    passo.confrontos.forEach((p, i) => {
      const pa = Math.floor(rand() * 100);
      const pb = Math.floor(rand() * 100);
      const vencedor = !p.b ? p.a : pa > pb ? p.a : pb > pa ? p.b : passo.fase === "grupos" ? null : p.a;
      confrontos.push({
        rodada,
        fase: passo.fase,
        grupo: p.grupo ?? null,
        ordem: i + 1,
        a: p.a,
        b: p.b,
        pontos_a: pa,
        pontos_b: pb,
        vencedor,
        status: "finalizado",
      });
    });
  }
  throw new Error("não terminou");
}

describe("chaveamento do campeonato", () => {
  it("chave de 8: 1×8, 4×5, 2×7, 3×6", () => {
    expect(chaveInicial(ids(8)).map((p) => `${p.a}-${p.b}`)).toEqual(["e1-e8", "e4-e5", "e2-e7", "e3-e6"]);
  });

  it("5 equipes: chave de 8 com folga para os 3 melhores", () => {
    const c = chaveInicial(ids(5));
    expect(c).toHaveLength(4);
    expect(c.filter((p) => p.b === null).map((p) => p.a).sort()).toEqual(["e1", "e2", "e3"]);
  });

  it("todos contra todos no grupo: cada par uma vez", () => {
    for (const n of [3, 4, 5]) {
      const g = ids(n);
      const vistos = new Set<string>();
      for (let r = 0; r < rodadasNoGrupo(n); r++) {
        const jogaram = new Set<string>();
        for (const [a, b] of rodadaRoundRobin(g, r)) {
          if (!a || !b) continue;
          expect(jogaram.has(a) || jogaram.has(b)).toBe(false); // ninguém joga 2x na rodada
          jogaram.add(a);
          jogaram.add(b);
          vistos.add([a, b].sort().join("|"));
        }
      }
      expect(vistos.size).toBe((n * (n - 1)) / 2);
    }
  });

  it("grupos de 3 a 4, serpentina equilibrada", () => {
    for (const n of [6, 7, 8, 11, 16]) {
      const g = dividirGrupos(ids(n));
      expect(g.flat().sort()).toEqual(ids(n).sort());
      for (const grupo of g) expect(grupo.length).toBeGreaterThanOrEqual(3);
    }
  });

  it("tabela: vitória 3, empate 1, desempate por saldo", () => {
    const base = { rodada: 1, fase: "grupos" as const, grupo: "A", ordem: 1, status: "finalizado" as const };
    const t = tabelaGrupo(["x", "y", "z"], [
      { ...base, a: "x", b: "y", pontos_a: 50, pontos_b: 10, vencedor: "x" },
      { ...base, a: "y", b: "z", pontos_a: 30, pontos_b: 30, vencedor: null },
      { ...base, a: "z", b: "x", pontos_a: 40, pontos_b: 20, vencedor: "z" },
    ]);
    expect(t.map((l) => [l.id, l.pts])).toEqual([["z", 4], ["x", 3], ["y", 1]]);
  });

  it("mata-mata termina com campeão saído da final, ninguém joga 2x na rodada", () => {
    for (const n of [2, 3, 5, 8, 13, 20]) {
      const { campeao, confrontos } = simular("mata_mata", n, n);
      const final = confrontos.find((c) => c.fase === "final")!;
      expect(final.vencedor).toBe(campeao);
      const porRodada = new Map<number, string[]>();
      for (const c of confrontos) porRodada.set(c.rodada, [...(porRodada.get(c.rodada) ?? []), c.a, ...(c.b ? [c.b] : [])]);
      for (const jog of porRodada.values()) expect(new Set(jog).size).toBe(jog.length);
    }
  });

  it("grupos + mata-mata: 8 equipes → 3 rodadas de grupo, semi e final", () => {
    const { confrontos } = simular("grupos", 8, 3);
    const fases = [...new Set(confrontos.map((c) => c.fase))];
    expect(fases).toEqual(["grupos", "semi", "final"]);
    expect(new Set(confrontos.filter((c) => c.fase === "grupos").map((c) => c.rodada)).size).toBe(3);
    // Semi cruza grupos: líder de um contra 2º do outro
    const semi = confrontos.filter((c) => c.fase === "semi");
    for (const s of semi) {
      const ga = confrontos.find((c) => c.fase === "grupos" && (c.a === s.a || c.b === s.a))!.grupo;
      const gb = confrontos.find((c) => c.fase === "grupos" && (c.a === s.b || c.b === s.b))!.grupo;
      expect(ga).not.toBe(gb);
    }
  });

  it("grupos com 16 equipes → quartas; com 5 cai para mata-mata direto", () => {
    expect([...new Set(simular("grupos", 16, 9).confrontos.map((c) => c.fase))]).toEqual(["grupos", "quartas", "semi", "final"]);
    expect(simular("grupos", 5, 2).confrontos[0]!.fase).toBe("quartas");
  });

  it("espera a rodada fechar antes de chavear", () => {
    const passo = proximoPasso("mata_mata", ids(4), [
      { rodada: 1, fase: "semi", grupo: null, ordem: 1, a: "e1", b: "e4", pontos_a: 10, pontos_b: 0, vencedor: "e1", status: "finalizado" },
      { rodada: 1, fase: "semi", grupo: null, ordem: 2, a: "e2", b: "e3", pontos_a: 0, pontos_b: 0, vencedor: null, status: "jogando" },
    ]);
    expect(passo.tipo).toBe("aguardando");
  });
});
