/**
 * Missões da descida: a pista é dividida em fases que alternam
 * COLETA ("pegue só navegadores") e PORTÕES ("passe pelo portão do navegador").
 * Tudo sorteado por descida — puro e testável (rand injetado).
 */

import {
  CATEGORIA_ALVO,
  DISTRATORES,
  ITENS,
  itensDa,
  type Categoria,
  type Item,
} from "./knowledge";

export const PONTOS = {
  certo: 20,
  errado: -15,
  portaoCerto: 60,
  portaoErrado: -30,
  faseCompleta: 100,
  avalanche: -60,
} as const;

/** Pontuação máxima aceita pela RPC do ranking. */
export const PONTOS_TETO = 5000;

export type FaseColeta = {
  tipo: "coleta";
  alvo: Categoria;
  meta: number;
  inicio: number;
  fim: number;
};

export type Pergunta = {
  alvo: Categoria;
  /** ids das opções, na ordem esquerda → direita */
  opcoes: string[];
  correta: string;
  scroll: number;
};

export type FasePortoes = {
  tipo: "portoes";
  inicio: number;
  fim: number;
  perguntas: Pergunta[];
};

export type Fase = FaseColeta | FasePortoes;

/** Alvos de coleta por bloco: hardware primeiro, depois software, depois misto. */
const COLETA_POR_BLOCO: Categoria[][] = [
  ["entrada", "saida"],
  ["navegador", "sistema", "aplicativo"],
  ["armazenamento", "entrada_saida"],
];
const PORTAO_POR_BLOCO: Categoria[][] = [
  ["entrada", "saida", "entrada_saida"],
  ["navegador", "sistema", "aplicativo", "buscador"],
  ["entrada", "saida", "entrada_saida", "armazenamento", "navegador", "sistema"],
];

export const PERGUNTA_TEXTO: Record<Categoria, string> = {
  entrada: "Passe pelo periférico de ENTRADA",
  saida: "Passe pelo periférico de SAÍDA",
  entrada_saida: "Passe pelo de ENTRADA E SAÍDA",
  armazenamento: "Passe pelo ARMAZENAMENTO",
  navegador: "Passe pelo NAVEGADOR",
  sistema: "Passe pelo SISTEMA OPERACIONAL",
  aplicativo: "Passe pelo APLICATIVO",
  buscador: "Passe pelo SITE DE BUSCA",
};

export function missaoTexto(f: Fase) {
  return f.tipo === "coleta"
    ? `Pegue só ${CATEGORIA_ALVO[f.alvo]}`
    : "Portões: escolha o certo";
}

const pick = <T>(rand: () => number, arr: readonly T[]) =>
  arr[Math.floor(rand() * arr.length) % arr.length]!;

function shuffle<T>(rand: () => number, arr: T[]) {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [arr[i], arr[j]] = [arr[j]!, arr[i]!];
  }
  return arr;
}

export function criarPergunta(rand: () => number, alvo: Categoria, scroll: number): Pergunta {
  const certo = pick(rand, itensDa(alvo));
  const n = rand() < 0.5 ? 2 : 3;
  const usados = new Set([certo.id]);
  const opcoes: Item[] = [certo];
  let guard = 0;
  while (opcoes.length < n && guard++ < 50) {
    const cat = pick(rand, DISTRATORES[alvo]);
    const it = pick(rand, itensDa(cat));
    if (usados.has(it.id)) continue;
    usados.add(it.id);
    opcoes.push(it);
  }
  return { alvo, opcoes: shuffle(rand, opcoes).map((o) => o.id), correta: certo.id, scroll };
}

/** 6 fases: coleta, portões, coleta, portões, coleta, portões. */
export function planejarDescida(rand: () => number, inicio: number, fim: number): Fase[] {
  const total = 6;
  const passo = (fim - inicio) / total;
  const fases: Fase[] = [];
  for (let i = 0; i < total; i++) {
    const a = inicio + i * passo;
    const b = a + passo;
    const bloco = Math.floor(i / 2);
    if (i % 2 === 0) {
      fases.push({ tipo: "coleta", alvo: pick(rand, COLETA_POR_BLOCO[bloco]!), meta: 6, inicio: a, fim: b });
    } else {
      const nPerg = 4;
      const perguntas: Pergunta[] = [];
      for (let k = 0; k < nPerg; k++) {
        const s = a + passo * ((k + 0.7) / (nPerg + 0.4));
        perguntas.push(criarPergunta(rand, pick(rand, PORTAO_POR_BLOCO[bloco]!), s));
      }
      fases.push({ tipo: "portoes", inicio: a, fim: b, perguntas });
    }
  }
  return fases;
}

export function faseEm(fases: Fase[], scroll: number) {
  for (let i = 0; i < fases.length; i++) {
    if (scroll < fases[i]!.fim) return i;
  }
  return fases.length - 1;
}

/** Item a nascer numa fase de coleta: ~55% do alvo, resto armadilhas. */
export function sortearItem(rand: () => number, f: FaseColeta): Item {
  if (rand() < 0.55) return pick(rand, itensDa(f.alvo));
  return pick(rand, itensDa(pick(rand, DISTRATORES[f.alvo])));
}

export const ITEM_INDEX = Object.fromEntries(ITENS.map((it, i) => [it.id, i])) as Record<string, number>;

/** Largura de cada abertura de portão e centros relativos (esq → dir). */
export const PORTAO_LARGURA = 11;
export function centrosOpcoes(n: number) {
  return Array.from({ length: n }, (_, i) => (i - (n - 1) / 2) * PORTAO_LARGURA);
}

/** Qual opção o rider escolheu ao cruzar (null = passou por fora). */
export function opcaoEscolhida(n: number, dx: number): number | null {
  const meia = (n * PORTAO_LARGURA) / 2;
  if (dx < -meia || dx > meia) return null;
  return Math.min(n - 1, Math.floor((dx + meia) / PORTAO_LARGURA));
}

export function aplicarCombo(base: number, combo: number) {
  return base > 0 ? Math.round(base * (1 + Math.min(combo, 10) * 0.1)) : base;
}
