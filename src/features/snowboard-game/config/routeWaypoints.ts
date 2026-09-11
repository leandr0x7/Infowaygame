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
 * Marcos pós-caminhos laterais (glade / azul / bowl powder).
 */
export const ROUTE_WAYPOINTS: RouteWaypoint[] = [
  { id: "summit", label: "Cume", t: 0.02, x: 8 },
  { id: "blue", label: "Pista azul", t: 0.08, x: 20 },
  { id: "glade", label: "Glade", t: 0.12, x: -20 },
  { id: "bowl", label: "Bowl", t: 0.16, x: 12 },
  { id: "alt-face", label: "Face aberta", t: 0.25, x: 14 },
  { id: "ridge", label: "Crista", t: 0.26, x: -14 },
  { id: "alt-face-2", label: "Face 2", t: 0.3, x: 18 },
  { id: "cliff", label: "Penhasco", t: 0.35, x: -18 },
  { id: "park", label: "Park", t: 0.39, x: 10 },
  { id: "hub", label: "Bancada", t: 0.44, x: 9 },
  { id: "forest", label: "Mata", t: 0.45, x: 16 },
  { id: "steeps", label: "Íngreme", t: 0.5, x: -9 },
  { id: "pow-bowl", label: "Bowl de pó", t: 0.55, x: 22 },
  { id: "breather", label: "Respiro", t: 0.87, x: 6 },
  { id: "base-lift", label: "Base / lift", t: 0.94, x: 10 },
  { id: "town", label: "Cidadizinha", t: 0.96, x: -8 },
  { id: "lake", label: "Lago", t: 0.94, x: 18 },
];

/** Labels mostrados no SVG do lobby / HUD (subconjunto legível). */
export const MAP_LABEL_IDS = [
  "summit",
  "blue",
  "glade",
  "alt-face",
  "ridge",
  "cliff",
  "park",
  "pow-bowl",
  "steeps",
  "breather",
  "base-lift",
  "town",
  "lake",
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
