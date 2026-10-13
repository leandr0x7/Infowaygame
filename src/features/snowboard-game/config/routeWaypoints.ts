import { RUN_FINISH_SCROLL, START_SCROLL } from "../constants";

/**
 * Referências de rota (orientação espacial) — não são metas de pontuação.
 * `t` alinhado às empties ZONE_* do Blender (deck Y 145 → −592).
 * scroll = START_SCROLL + t * (RUN_FINISH − START).
 */
export type RouteWaypoint = {
  id: string;
  label: string;
  /** 0 = cume, 1 = base / cidadizinha */
  t: number;
  /** desvio lateral em metros de pista (sempre na lateral) */
  x: number;
};

/**
 * Zonas do mapa "Descida Longa" (mesmos t do gen_descida_longa_blender.py).
 * x = lado do marco no jogo (Blender X invertido).
 */
export const ROUTE_WAYPOINTS: RouteWaypoint[] = [
  { id: "summit", label: "Cume", t: 0.01, x: 28 },
  { id: "face", label: "Face aberta", t: 0.07, x: -28 },
  { id: "bowl", label: "Bowl", t: 0.16, x: 60 },
  { id: "glade", label: "Floresta", t: 0.25, x: 28 },
  { id: "cabana", label: "Cabana na floresta", t: 0.262, x: -70 },
  { id: "steeps", label: "Íngreme", t: 0.33, x: -28 },
  { id: "lake", label: "Lago congelado", t: 0.41, x: 50 },
  { id: "park", label: "Park", t: 0.46, x: -28 },
  { id: "gully", label: "Canal", t: 0.59, x: 28 },
  { id: "hills", label: "Colinas", t: 0.7, x: -28 },
  { id: "forest", label: "Mata baixa", t: 0.8, x: 28 },
  { id: "base-lift", label: "Base / lift", t: 0.955, x: 45 },
  { id: "town", label: "Vila", t: 0.97, x: -30 },
  { id: "finish", label: "Chegada", t: 0.988, x: 0 },
];

/** Labels mostrados no SVG do lobby / HUD (subconjunto legível). */
export const MAP_LABEL_IDS = [
  "summit",
  "bowl",
  "glade",
  "steeps",
  "lake",
  "park",
  "gully",
  "forest",
  "finish",
  "town",
] as const;

export function waypointScroll(wp: RouteWaypoint): number {
  return START_SCROLL + wp.t * (RUN_FINISH_SCROLL - START_SCROLL);
}

/** Próximo marco à frente do scroll atual (descida = scroll aumenta). */
export function nextWaypoint(scroll: number): RouteWaypoint | null {
  for (const wp of ROUTE_WAYPOINTS) {
    if (waypointScroll(wp) > scroll + 4) return wp;
  }
  return ROUTE_WAYPOINTS[ROUTE_WAYPOINTS.length - 1] ?? null;
}
