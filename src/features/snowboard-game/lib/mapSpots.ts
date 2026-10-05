/**
 * Pontos de itens do mapa (exportados pelo Blender em `MAP_SPOTS`).
 * Cada ponto exige algo do aluno para ser alcançado:
 * - ar: no alto, depois de uma rampa/penhasco → precisa saltar
 * - trilho: em cima do trilho → grind (ou ollie por cima)
 * - pipe: alto na parede do halfpipe → subir com velocidade
 * - chao: escondido num caminho (caverna, trilha, estrada, mata)
 */

export type SpotKind = "ar" | "trilho" | "pipe" | "chao";

export type MapSpot = { kind: SpotKind; x: number; y: number; scroll: number };

let spots: MapSpot[] = [];

export function setMapSpots(list: MapSpot[]) {
  spots = [...list].sort((a, b) => a.scroll - b.scroll);
}

export function getMapSpots(): readonly MapSpot[] {
  return spots;
}

/** Alcance do gatilho: horizontal e vertical (o "ar" não pega do chão). */
export const SPOT_REACH: Record<SpotKind, { h: number; v: number }> = {
  ar: { h: 2.6, v: 1.4 },
  trilho: { h: 1.8, v: 0.9 },
  pipe: { h: 2.2, v: 1.2 },
  chao: { h: 2.3, v: 1.6 },
};

/** O rider (centro ~0,9 acima dos pés) alcançou o ponto? */
export function alcancou(sp: MapSpot, x: number, feetY: number, scroll: number, extra = 0) {
  const r = SPOT_REACH[sp.kind];
  const dx = sp.x - x;
  const ds = sp.scroll - scroll;
  const h = r.h + extra;
  return dx * dx + ds * ds < h * h && Math.abs(sp.y - (feetY + 0.9)) < r.v + extra * 0.5;
}
