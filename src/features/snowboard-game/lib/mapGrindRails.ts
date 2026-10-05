import * as THREE from "three";

/**
 * Trilhos/boxes/kickers do park no mapa Blender
 * (`RE_ParkBox_*`, `RE_ParkRail_*`, `RE_ParkKicker_*`).
 * Espaço de jogo: x lateral, scroll = −z, y altura.
 */

export type MapGrindSample = {
  x: number;
  y: number;
  t: number;
  kind: "box" | "rail";
};

export type MapGrindSeg = {
  id: string;
  kind: "box" | "rail";
  x: number;
  scroll0: number;
  scroll1: number;
  /** Topo da superfície de grind no começo (scroll0) e no fim (scroll1) */
  y: number;
  y1: number;
};

export type MapKickerSeg = {
  id: string;
  x: number;
  scroll0: number;
  scroll1: number;
};

const segs: MapGrindSeg[] = [];
const kickers: MapKickerSeg[] = [];

export function clearMapGrindRails() {
  segs.length = 0;
  kickers.length = 0;
}

export function mapGrindRailCount() {
  return segs.length;
}

export function mapKickerCount() {
  return kickers.length;
}

export function getMapGrindRails(): readonly MapGrindSeg[] {
  return segs;
}

export function getMapKickers(): readonly MapKickerSeg[] {
  return kickers;
}

function classifyParkGrind(name: string): "box" | "rail" | null {
  if (/ParkBox/i.test(name)) return "box";
  if (/ParkRail/i.test(name)) return "rail";
  return null;
}

function isParkKicker(name: string): boolean {
  return /ParkKicker/i.test(name);
}

function meshLabel(mesh: THREE.Mesh): string {
  // Peças do park têm nome próprio (o pai no GLB é o mesmo para todas)
  if (/Park(Box|Rail|Kicker)/i.test(mesh.name)) return mesh.name;
  return mesh.parent &&
    mesh.parent.name &&
    !/^Cube|^Cylinder|^Cone|^Icosphere/i.test(mesh.parent.name)
    ? mesh.parent.name
    : mesh.name;
}

/**
 * Registra grind + kickers a partir da hierarquia já transformada.
 */
export function registerMapGrindFromObject3D(root: THREE.Object3D) {
  clearMapGrindRails();
  const seen = new Set<string>();
  const box = new THREE.Box3();
  const center = new THREE.Vector3();
  const v = new THREE.Vector3();

  root.updateMatrixWorld(true);
  root.traverse((obj) => {
    const mesh = obj as THREE.Mesh;
    if (!mesh.isMesh) return;
    const label = meshLabel(mesh);
    const id = label || mesh.uuid;
    if (seen.has(id)) return;

    box.setFromObject(mesh);
    if (box.isEmpty()) return;
    box.getCenter(center);
    const sA = -box.min.z;
    const sB = -box.max.z;
    const scroll0 = Math.min(sA, sB);
    const scroll1 = Math.max(sA, sB);

    if (isParkKicker(label) || isParkKicker(mesh.name)) {
      seen.add(id);
      if (scroll1 - scroll0 < 0.8) return;
      kickers.push({
        id,
        x: center.x,
        scroll0,
        scroll1,
      });
      return;
    }

    const kind = classifyParkGrind(label) ?? classifyParkGrind(mesh.name);
    if (!kind) return;
    seen.add(id);
    // Precisa comprimento mínimo ao longo da descida
    if (scroll1 - scroll0 < 1.2) return;

    // Trilho acompanha a encosta: topo em cada ponta (não o máximo da caixa)
    let y0 = -Infinity;
    let y1 = -Infinity;
    const pos = mesh.geometry.attributes.position;
    if (pos) {
      for (let i = 0; i < pos.count; i++) {
        v.fromBufferAttribute(pos, i).applyMatrix4(mesh.matrixWorld);
        const sc = -v.z;
        if (sc - scroll0 < 0.6) y0 = Math.max(y0, v.y);
        if (scroll1 - sc < 0.6) y1 = Math.max(y1, v.y);
      }
    }
    segs.push({
      id,
      kind,
      x: center.x,
      scroll0,
      scroll1,
      y: Number.isFinite(y0) ? y0 : box.max.y,
      y1: Number.isFinite(y1) ? y1 : box.max.y,
    });
  });
}

/** Amostra o grind do mapa no scroll atual (ou null). */
export function sampleMapGrindRail(worldScroll: number): MapGrindSample | null {
  let best: MapGrindSample | null = null;
  let bestSpan = 0;
  for (const s of segs) {
    if (worldScroll < s.scroll0 || worldScroll > s.scroll1) continue;
    const span = s.scroll1 - s.scroll0;
    const t = (worldScroll - s.scroll0) / Math.max(0.4, span);
    if (!best || span > bestSpan) {
      bestSpan = span;
      best = { x: s.x, y: s.y + (s.y1 - s.y) * Math.min(1, Math.max(0, t)), t, kind: s.kind };
    }
  }
  return best;
}

/**
 * Impulso leve do kicker do mapa (0 = fora; ~0.55–0.75 = lip).
 * Usado por `sampleRampBoost` quando `RESORT_MAP_GLB`.
 */
export function sampleMapRampBoost(x: number, worldScroll: number): number {
  let best = 0;
  for (const k of kickers) {
    if (worldScroll < k.scroll0 || worldScroll > k.scroll1) continue;
    const span = Math.max(0.4, k.scroll1 - k.scroll0);
    const u = (worldScroll - k.scroll0) / span;
    if (Math.abs(x - k.x) > 3.6) continue;
    if (u < 0.35 || u > 0.95) continue;
    // Pico no terço final do lip
    const lip = Math.sin(((u - 0.35) / 0.6) * Math.PI);
    best = Math.max(best, 0.55 + lip * 0.2);
  }
  return best;
}
