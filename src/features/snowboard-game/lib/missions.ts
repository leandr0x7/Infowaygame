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

export const ITEM_INDEX = Object.fromEntries(ITENS.map((it, i) => [it.id, i])) as Record<string, number>;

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

export type Zona = { tipo: "coleta" | "portoes"; inicio: number; fim: number };

/**
 * Zonas do mapa "Descida Longa" (s do Blender = scroll − START_SCROLL).
 * Coleta fica onde estão as estruturas radicais (estrada, bowl, trilha,
 * mega saltos / park, caverna, halfpipe / penhasco, mata, trilhos);
 * portões nos trechos de pista aberta entre elas.
 */
export const ZONAS_MAPA: Zona[] = [
  { tipo: "portoes", inicio: 150, fim: 420 },
  { tipo: "coleta", inicio: 420, fim: 1300 },
  { tipo: "portoes", inicio: 1300, fim: 1540 },
  { tipo: "coleta", inicio: 1540, fim: 2220 },
  { tipo: "portoes", inicio: 2220, fim: 2500 },
  { tipo: "coleta", inicio: 2500, fim: 3110 },
];

/** Fases da descida a partir das zonas (já em scroll). */
export function planejarDescida(rand: () => number, zonas: Zona[]): Fase[] {
  let nColeta = 0;
  let nPortao = 0;
  return zonas.map((z) => {
    if (z.tipo === "coleta") {
      const bloco = Math.min(COLETA_POR_BLOCO.length - 1, nColeta++);
      return { tipo: "coleta", alvo: pick(rand, COLETA_POR_BLOCO[bloco]!), meta: 4, inicio: z.inicio, fim: z.fim };
    }
    const bloco = Math.min(PORTAO_POR_BLOCO.length - 1, nPortao++);
    const passo = z.fim - z.inicio;
    const nPerg = 3;
    const perguntas: Pergunta[] = [];
    for (let k = 0; k < nPerg; k++) {
      const sc = z.inicio + passo * ((k + 0.7) / (nPerg + 0.4));
      perguntas.push(criarPergunta(rand, pick(rand, PORTAO_POR_BLOCO[bloco]!), sc));
    }
    return { tipo: "portoes", inicio: z.inicio, fim: z.fim, perguntas };
  });
}

/**
 * Coloca um item em cada ponto do mapa dentro das fases de coleta:
 * ~55% do alvo, resto armadilhas. Ajusta a meta da fase para metade dos
 * alvos (o aluno escolhe o caminho; não dá pra passar em todos).
 * Retorna índice do ponto → índice em ITENS.
 */
export function distribuirItens(
  rand: () => number,
  fases: Fase[],
  spots: readonly { scroll: number }[]
): Record<number, number> {
  const out: Record<number, number> = {};
  for (const f of fases) {
    if (f.tipo !== "coleta") continue;
    const ids = spots.flatMap((sp, i) => (sp.scroll >= f.inicio && sp.scroll < f.fim ? [i] : []));
    shuffle(rand, ids);
    const nAlvo = Math.max(2, Math.round(ids.length * 0.55));
    const alvos = shuffle(rand, [...itensDa(f.alvo)]);
    ids.forEach((spotId, k) => {
      const it =
        k < nAlvo ? alvos[k % alvos.length]! : pick(rand, itensDa(pick(rand, DISTRATORES[f.alvo])));
      out[spotId] = ITEM_INDEX[it.id]!;
    });
    f.meta = Math.max(2, Math.ceil(Math.min(nAlvo, ids.length) * 0.5));
  }
  return out;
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
