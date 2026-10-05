/**
 * Chaveamento do mini campeonato (puro, sem I/O — testado em
 * tests/unit/campeonato-chave.test.ts).
 *
 * Fluxo: [grupos (todos contra todos no grupo, passam 2)] → mata-mata
 * (16avos/oitavas/quartas/semi/final). Quando o número de equipes não é
 * potência de 2, os melhores cabeças de chave ganham folga (bye).
 * O app do professor chama `proximoPasso` sempre que a rodada fecha.
 */

export type Fase = "grupos" | "16avos" | "oitavas" | "quartas" | "semi" | "final";
export type Formato = "mata_mata" | "grupos";

export type Confronto = {
  rodada: number;
  fase: Fase;
  grupo: string | null;
  ordem: number;
  a: string;
  b: string | null;
  pontos_a: number;
  pontos_b: number;
  vencedor: string | null;
  status: "jogando" | "finalizado";
};

export type Plano = { a: string; b: string | null; grupo?: string };

export type Passo =
  | { tipo: "rodada"; fase: Fase; confrontos: Plano[] }
  | { tipo: "campeao"; campeao: string }
  | { tipo: "aguardando" };

export const FASE_LABEL: Record<Fase, string> = {
  grupos: "Fase de grupos",
  "16avos": "16 avos de final",
  oitavas: "Oitavas de final",
  quartas: "Quartas de final",
  semi: "Semifinal",
  final: "Final",
};

export const ORDEM_FASES: Fase[] = ["grupos", "16avos", "oitavas", "quartas", "semi", "final"];

/** Grupos só valem a pena a partir de 6 equipes. */
export const MIN_EQUIPES_GRUPOS = 6;

export function potenciaDe2(n: number) {
  let p = 1;
  while (p < n) p *= 2;
  return p;
}

/** Fase pelo tamanho da chave (nº de vagas na rodada). */
export function faseDoTamanho(vagas: number): Fase {
  if (vagas <= 2) return "final";
  if (vagas <= 4) return "semi";
  if (vagas <= 8) return "quartas";
  if (vagas <= 16) return "oitavas";
  return "16avos";
}

export const letraGrupo = (i: number) => String.fromCharCode(65 + i);

/** Divide em grupos de ~4 (mín. 3), em serpentina pela ordem de seed. */
export function dividirGrupos(ids: readonly string[]): string[][] {
  const g = Math.max(2, Math.round(ids.length / 4));
  const grupos: string[][] = Array.from({ length: g }, () => []);
  ids.forEach((id, i) => {
    const volta = Math.floor(i / g);
    const k = i % g;
    grupos[volta % 2 === 0 ? k : g - 1 - k]!.push(id);
  });
  return grupos;
}

/** Rodadas para todos se enfrentarem uma vez no grupo. */
export function rodadasNoGrupo(n: number) {
  return n % 2 === 0 ? n - 1 : n;
}

/** Método do círculo: pares da rodada r (null = folga). */
export function rodadaRoundRobin(ids: readonly string[], r: number): [string | null, string | null][] {
  const arr: (string | null)[] = [...ids];
  if (arr.length % 2) arr.push(null);
  const n = arr.length;
  const fixo = arr[0]!;
  const roda = arr.slice(1);
  for (let k = 0; k < r % (n - 1); k++) roda.unshift(roda.pop()!);
  const todos = [fixo, ...roda];
  const pares: [string | null, string | null][] = [];
  for (let i = 0; i < n / 2; i++) pares.push([todos[i]!, todos[n - 1 - i]!]);
  return pares;
}

export type Linha = { id: string; pts: number; v: number; e: number; d: number; pro: number; contra: number; jogos: number };

/** Tabela do grupo: vitória 3, empate 1; desempate saldo → pontos feitos → seed. */
export function tabelaGrupo(ids: readonly string[], confrontos: readonly Confronto[]): Linha[] {
  const t = new Map<string, Linha>(
    ids.map((id) => [id, { id, pts: 0, v: 0, e: 0, d: 0, pro: 0, contra: 0, jogos: 0 }])
  );
  for (const c of confrontos) {
    if (c.fase !== "grupos" || c.status !== "finalizado" || !c.b) continue;
    const A = t.get(c.a);
    const B = t.get(c.b);
    if (!A || !B) continue;
    A.jogos++;
    B.jogos++;
    A.pro += c.pontos_a;
    A.contra += c.pontos_b;
    B.pro += c.pontos_b;
    B.contra += c.pontos_a;
    if (!c.vencedor) {
      A.e++;
      B.e++;
      A.pts++;
      B.pts++;
    } else {
      const [W, L] = c.vencedor === c.a ? [A, B] : [B, A];
      W.v++;
      W.pts += 3;
      L.d++;
    }
  }
  const seed = new Map(ids.map((id, i) => [id, i]));
  return [...t.values()].sort(
    (x, y) =>
      y.pts - x.pts ||
      y.pro - y.contra - (x.pro - x.contra) ||
      y.pro - x.pro ||
      seed.get(x.id)! - seed.get(y.id)!
  );
}

/** Ordem padrão de cabeças de chave: 1×8, 4×5, 2×7, 3×6 … (1 e 2 só na final). */
function ordemSeeds(p: number): number[] {
  let o = [1, 2];
  while (o.length < p) {
    const m = o.length * 2 + 1;
    o = o.flatMap((s) => [s, m - s]);
  }
  return o;
}

/** Primeira rodada do mata-mata; quem não tem adversário ganha folga (b = null). */
export function chaveInicial(seeds: readonly string[]): Plano[] {
  const p = potenciaDe2(Math.max(2, seeds.length));
  const o = ordemSeeds(p);
  const out: Plano[] = [];
  for (let i = 0; i < p; i += 2) {
    const x = seeds[o[i]! - 1] ?? null;
    const y = seeds[o[i + 1]! - 1] ?? null;
    if (!x && !y) continue;
    out.push(x ? { a: x, b: y } : { a: y!, b: null });
  }
  return out;
}

/** Cruzamento pós-grupos: A1×B2 e C1×D2 numa metade, B1×A2 e D1×C2 na outra. */
function cruzamento(tabelas: Linha[][]): Plano[] {
  if (tabelas.length % 2) {
    const primeiros = tabelas.map((t) => t[0]!.id);
    const segundos = tabelas.map((t) => t[1]?.id).filter((x): x is string => !!x).reverse();
    return chaveInicial([...primeiros, ...segundos]);
  }
  const metade1: Plano[] = [];
  const metade2: Plano[] = [];
  for (let i = 0; i < tabelas.length; i += 2) {
    const [X, Y] = [tabelas[i]!, tabelas[i + 1]!];
    metade1.push({ a: X[0]!.id, b: Y[1]?.id ?? null });
    metade2.push({ a: Y[0]!.id, b: X[1]?.id ?? null });
  }
  return [...metade1, ...metade2];
}

/**
 * O que fazer agora: abrir a próxima rodada, declarar o campeão ou esperar.
 * `entradas` em ordem de seed (o sorteio de equipes já embaralhou).
 */
export function proximoPasso(formato: Formato, entradas: readonly string[], confrontos: readonly Confronto[]): Passo {
  if (confrontos.length === 0) {
    if (formato === "grupos" && entradas.length >= MIN_EQUIPES_GRUPOS) {
      const grupos = dividirGrupos(entradas);
      return { tipo: "rodada", fase: "grupos", confrontos: paresDoGrupo(grupos, 0) };
    }
    return { tipo: "rodada", fase: faseDoTamanho(potenciaDe2(entradas.length)), confrontos: chaveInicial(entradas) };
  }

  const ultima = Math.max(...confrontos.map((c) => c.rodada));
  const daRodada = confrontos.filter((c) => c.rodada === ultima).sort((x, y) => x.ordem - y.ordem);
  if (daRodada.some((c) => c.status !== "finalizado")) return { tipo: "aguardando" };
  const fase = daRodada[0]!.fase;

  if (fase === "grupos") {
    const grupos = dividirGrupos(entradas);
    const feitas = new Set(confrontos.filter((c) => c.fase === "grupos").map((c) => c.rodada)).size;
    const total = Math.max(...grupos.map((g) => rodadasNoGrupo(g.length)));
    if (feitas < total) return { tipo: "rodada", fase: "grupos", confrontos: paresDoGrupo(grupos, feitas) };
    const tabelas = grupos.map((g) => tabelaGrupo(g, confrontos));
    const planos = cruzamento(tabelas);
    return { tipo: "rodada", fase: faseDoTamanho(potenciaDe2(planos.length * 2)), confrontos: planos };
  }

  const vencedores = daRodada.map((c) => c.vencedor).filter((v): v is string => !!v);
  if (fase === "final" || vencedores.length === 1) return { tipo: "campeao", campeao: vencedores[0]! };
  const planos: Plano[] = [];
  for (let i = 0; i < vencedores.length; i += 2) planos.push({ a: vencedores[i]!, b: vencedores[i + 1] ?? null });
  return { tipo: "rodada", fase: faseDoTamanho(vencedores.length), confrontos: planos };
}

function paresDoGrupo(grupos: string[][], r: number): Plano[] {
  return grupos.flatMap((g, gi) =>
    r >= rodadasNoGrupo(g.length)
      ? []
      : rodadaRoundRobin(g, r)
          .filter((p): p is [string, string] => !!p[0] && !!p[1]) // folga no grupo = descanso, não vitória
          .map(([a, b]) => ({ a, b, grupo: letraGrupo(gi) }))
  );
}

/** Fases que ainda vão acontecer depois da atual (para desenhar "a definir"). */
export function fasesFuturas(fase: Fase, confrontosNaFase: number): { fase: Fase; jogos: number }[] {
  if (fase === "grupos") return [];
  const out: { fase: Fase; jogos: number }[] = [];
  let jogos = confrontosNaFase;
  while (jogos > 1) {
    jogos = Math.ceil(jogos / 2);
    out.push({ fase: faseDoTamanho(jogos * 2), jogos });
  }
  return out;
}
