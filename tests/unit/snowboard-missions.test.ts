import { describe, expect, it } from "vitest";
import { DISTRATORES, ITEM_BY_ID, ITENS } from "@/features/snowboard-game/lib/knowledge";
import {
  aplicarCombo,
  ZONAS_MAPA,
  criarPergunta,
  distribuirItens,
  faseEm,
  opcaoEscolhida,
  planejarDescida,
  sortearItem,
  type FaseColeta,
} from "@/features/snowboard-game/lib/missions";

function seeded(seed: number) {
  let s = seed;
  return () => ((s = (s * 16807) % 2147483647) / 2147483647);
}

describe("missões da descida", () => {
  it("fases seguem as zonas do mapa, alternando portões e coleta", () => {
    const f = planejarDescida(seeded(3), ZONAS_MAPA);
    expect(f.map((x) => x.tipo)).toEqual(["portoes", "coleta", "portoes", "coleta", "portoes", "coleta"]);
    expect(f[0]!.inicio).toBe(ZONAS_MAPA[0]!.inicio);
    expect(faseEm(f, ZONAS_MAPA[1]!.inicio + 1)).toBe(1);
    expect(faseEm(f, 99999)).toBe(5);
  });

  it("itens só nos pontos das fases de coleta, maioria do alvo, meta alcançável", () => {
    const f = planejarDescida(seeded(5), ZONAS_MAPA);
    const spots = Array.from({ length: 60 }, (_, i) => ({ scroll: 150 + i * 50 }));
    const itens = distribuirItens(seeded(9), f, spots);
    for (const [i, idx] of Object.entries(itens)) {
      const fase = f[faseEm(f, spots[Number(i)]!.scroll)]!;
      expect(fase.tipo).toBe("coleta");
      expect(ITENS[idx]).toBeDefined();
    }
    for (const fase of f) {
      if (fase.tipo !== "coleta") continue;
      const nos = spots.flatMap((sp, i) => (sp.scroll >= fase.inicio && sp.scroll < fase.fim ? [itens[i]!] : []));
      const alvos = nos.filter((idx) => ITENS[idx]!.cat === fase.alvo).length;
      expect(alvos).toBeGreaterThan(nos.length / 2 - 1);
      expect(fase.meta).toBeLessThanOrEqual(alvos);
    }
  });

  it("perguntas sempre têm exatamente 1 opção da categoria certa e sem repetir", () => {
    const rand = seeded(7);
    for (let i = 0; i < 300; i++) {
      for (const alvo of Object.keys(DISTRATORES) as (keyof typeof DISTRATORES)[]) {
        const p = criarPergunta(rand, alvo, 0);
        expect(new Set(p.opcoes).size).toBe(p.opcoes.length);
        expect(p.opcoes.filter((id) => ITEM_BY_ID[id]!.cat === alvo)).toEqual([p.correta]);
        expect(p.opcoes.length).toBeGreaterThanOrEqual(2);
      }
    }
  });

  it("coleta sorteia alvo e armadilhas das categorias que confundem", () => {
    const rand = seeded(11);
    const f: FaseColeta = { tipo: "coleta", alvo: "navegador", meta: 6, inicio: 0, fim: 1 };
    const cats = new Set<string>();
    for (let i = 0; i < 500; i++) cats.add(sortearItem(rand, f).cat);
    expect([...cats].sort()).toEqual(["aplicativo", "buscador", "navegador", "sistema"]);
  });

  it("escolha do portão pela posição lateral", () => {
    expect(opcaoEscolhida(2, -3)).toBe(0);
    expect(opcaoEscolhida(2, 3)).toBe(1);
    expect(opcaoEscolhida(3, 0)).toBe(1);
    expect(opcaoEscolhida(3, 40)).toBeNull();
  });

  it("combo só multiplica acerto", () => {
    expect(aplicarCombo(20, 5)).toBe(30);
    expect(aplicarCombo(-15, 5)).toBe(-15);
  });

  it("todo item tem dica e nenhum id repetido", () => {
    expect(new Set(ITENS.map((i) => i.id)).size).toBe(ITENS.length);
    for (const i of ITENS) expect(i.dica.length).toBeGreaterThan(10);
  });
});
