import * as THREE from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import type { HardwareMesh } from "./knowledge";

/**
 * Periféricos low-poly procedurais. Cada tipo vira UMA geometria com cor por
 * vértice → todos dividem o mesmo material (papel do atlas de textura) e
 * cada tipo é um InstancedMesh (1 draw call por tipo, qualquer quantidade).
 * Escala: ~1.2u de largura — lê bem na câmera isométrica alta.
 */

type V3 = [number, number, number];

function part(
  geo: THREE.BufferGeometry,
  color: string,
  pos: V3,
  rot: V3 = [0, 0, 0]
) {
  const g = geo.index ? geo.toNonIndexed() : geo;
  g.rotateX(rot[0]).rotateY(rot[1]).rotateZ(rot[2]);
  g.translate(pos[0], pos[1], pos[2]);
  const c = new THREE.Color(color);
  const n = g.attributes.position!.count;
  const col = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) col.set([c.r, c.g, c.b], i * 3);
  g.setAttribute("color", new THREE.BufferAttribute(col, 3));
  g.deleteAttribute("uv");
  return g;
}

const box = (w: number, h: number, d: number) => new THREE.BoxGeometry(w, h, d);
const cyl = (r: number, h: number, seg = 8) =>
  new THREE.CylinderGeometry(r, r, h, seg);
const ball = (r: number) => new THREE.IcosahedronGeometry(r, 0);

const DARK = "#1e293b";
const SLATE = "#475569";
const LIGHT = "#e2e8f0";
const WHITE = "#f8fafc";

const BUILDERS: Record<HardwareMesh, () => THREE.BufferGeometry[]> = {
  keyboard: () => [
    part(box(1.3, 0.14, 0.5), DARK, [0, 0.07, 0], [0.12, 0, 0]),
    part(box(1.14, 0.06, 0.1), LIGHT, [0, 0.17, -0.14], [0.12, 0, 0]),
    part(box(1.14, 0.06, 0.1), LIGHT, [0, 0.16, -0.01], [0.12, 0, 0]),
    part(box(0.8, 0.06, 0.1), "#38bdf8", [-0.12, 0.15, 0.12], [0.12, 0, 0]),
    part(box(0.26, 0.06, 0.1), "#f97316", [0.44, 0.15, 0.12], [0.12, 0, 0]),
  ],
  mouse: () => {
    const body = new THREE.SphereGeometry(0.34, 7, 5);
    body.scale(0.85, 0.55, 1.2);
    return [
      part(body, WHITE, [0, 0.17, 0]),
      part(box(0.04, 0.08, 0.3), SLATE, [0, 0.35, -0.2]),
      part(box(0.07, 0.06, 0.12), "#ef4444", [0, 0.37, -0.18]),
    ];
  },
  webcam: () => [
    part(ball(0.34), DARK, [0, 0.72, 0]),
    part(cyl(0.18, 0.12, 10), "#0ea5e9", [0, 0.72, -0.3], [Math.PI / 2, 0, 0]),
    part(cyl(0.09, 0.14, 8), "#0f172a", [0, 0.72, -0.34], [Math.PI / 2, 0, 0]),
    part(box(0.07, 0.4, 0.07), SLATE, [0, 0.3, 0]),
    part(box(0.5, 0.08, 0.4), SLATE, [0, 0.04, 0]),
  ],
  microphone: () => [
    part(new THREE.SphereGeometry(0.22, 7, 5), "#cbd5e1", [0, 1.02, 0]),
    part(cyl(0.23, 0.05, 8), DARK, [0, 0.86, 0]),
    part(cyl(0.08, 0.55, 7), DARK, [0, 0.55, 0]),
    part(box(0.12, 0.04, 0.04), "#22c55e", [0, 0.6, -0.08]),
    part(cyl(0.3, 0.06, 8), SLATE, [0, 0.03, 0]),
    part(cyl(0.04, 0.3, 6), SLATE, [0, 0.18, 0]),
  ],
  scanner: () => [
    part(box(1.1, 0.22, 0.75), "#94a3b8", [0, 0.11, 0]),
    part(box(1.1, 0.07, 0.75), LIGHT, [0, 0.26, 0.02], [-0.18, 0, 0]),
    part(box(0.9, 0.02, 0.06), "#22d3ee", [0, 0.23, -0.39]),
    part(box(0.12, 0.03, 0.06), "#22c55e", [0.42, 0.23, -0.39]),
  ],
  monitor: () => [
    part(box(1.3, 0.82, 0.1), DARK, [0, 0.95, 0]),
    part(box(1.16, 0.68, 0.02), "#3b82f6", [0, 0.95, -0.06]),
    part(box(0.5, 0.2, 0.02), "#93c5fd", [-0.2, 1.05, -0.075]),
    part(box(0.12, 0.42, 0.1), SLATE, [0, 0.34, 0.04]),
    part(box(0.6, 0.06, 0.42), SLATE, [0, 0.03, 0]),
  ],
  printer: () => [
    part(box(1.1, 0.5, 0.72), LIGHT, [0, 0.25, 0]),
    part(box(1.0, 0.08, 0.5), SLATE, [0, 0.54, 0.05]),
    part(box(0.72, 0.5, 0.02), WHITE, [0, 0.72, 0.28], [-0.25, 0, 0]),
    part(box(0.8, 0.05, 0.02), DARK, [0, 0.28, -0.37]),
    part(box(0.72, 0.02, 0.36), WHITE, [0, 0.12, -0.5]),
    part(box(0.1, 0.05, 0.02), "#f43f5e", [0.42, 0.42, -0.37]),
  ],
  joystick: () => [
    part(box(1.0, 0.18, 0.5), DARK, [0, 0.12, 0]),
    part(cyl(0.2, 0.2, 8), DARK, [-0.42, 0.12, 0.08], [Math.PI / 2, 0, 0]),
    part(cyl(0.2, 0.2, 8), DARK, [0.42, 0.12, 0.08], [Math.PI / 2, 0, 0]),
    part(cyl(0.07, 0.12, 8), SLATE, [-0.22, 0.27, -0.05]),
    part(box(0.08, 0.05, 0.08), "#22c55e", [0.25, 0.24, -0.1]),
    part(box(0.08, 0.05, 0.08), "#ef4444", [0.35, 0.24, 0]),
    part(box(0.08, 0.05, 0.08), "#3b82f6", [0.15, 0.24, 0]),
  ],
  projector: () => [
    part(box(0.9, 0.32, 0.7), LIGHT, [0, 0.2, 0]),
    part(cyl(0.16, 0.12, 10), DARK, [0.22, 0.2, -0.38], [Math.PI / 2, 0, 0]),
    part(cyl(0.1, 0.13, 8), "#93c5fd", [0.22, 0.2, -0.42], [Math.PI / 2, 0, 0]),
    part(box(0.1, 0.04, 0.1), "#f97316", [-0.25, 0.37, -0.1]),
    // feixe de luz
    part(new THREE.ConeGeometry(0.35, 0.9, 8, 1, true), "#fef9c3", [0.22, 0.2, -0.95], [-Math.PI / 2, 0, 0]),
  ],
  headphones: () => [
    part(new THREE.TorusGeometry(0.42, 0.05, 5, 12, Math.PI), DARK, [0, 0.55, 0]),
    part(cyl(0.2, 0.14, 10), "#f97316", [-0.42, 0.5, 0], [0, 0, Math.PI / 2]),
    part(cyl(0.2, 0.14, 10), "#f97316", [0.42, 0.5, 0], [0, 0, Math.PI / 2]),
  ],
  headset: () => [
    part(new THREE.TorusGeometry(0.42, 0.05, 5, 12, Math.PI), DARK, [0, 0.55, 0]),
    part(cyl(0.2, 0.14, 10), "#a855f7", [-0.42, 0.5, 0], [0, 0, Math.PI / 2]),
    part(cyl(0.2, 0.14, 10), "#a855f7", [0.42, 0.5, 0], [0, 0, Math.PI / 2]),
    // haste do microfone
    part(box(0.04, 0.04, 0.45), SLATE, [-0.48, 0.42, -0.25], [0.5, 0, 0]),
    part(ball(0.07), "#22c55e", [-0.48, 0.32, -0.45]),
  ],
  multifunctional: () => [
    part(box(1.1, 0.55, 0.75), LIGHT, [0, 0.28, 0]),
    part(box(1.1, 0.08, 0.75), "#94a3b8", [0, 0.6, 0.02], [-0.12, 0, 0]),
    part(box(0.8, 0.05, 0.02), DARK, [0, 0.3, -0.38]),
    part(box(0.72, 0.02, 0.36), WHITE, [0, 0.14, -0.52]),
    part(box(0.22, 0.04, 0.14), "#22d3ee", [0.38, 0.58, -0.3]),
  ],
  tablet: () => [
    part(box(0.95, 1.3, 0.07), DARK, [0, 0.75, 0], [-0.25, 0, 0]),
    part(box(0.82, 1.12, 0.02), "#38bdf8", [0, 0.76, -0.04], [-0.25, 0, 0]),
    part(ball(0.06), "#fde68a", [0.15, 0.7, -0.08]),
    part(box(0.5, 0.06, 0.4), SLATE, [0, 0.03, 0.15]),
  ],
  pendrive: () => [
    part(box(0.34, 0.16, 0.85), "#eab308", [0, 0.1, 0.1]),
    part(box(0.26, 0.11, 0.32), "#cbd5e1", [0, 0.1, -0.48]),
    part(box(0.07, 0.02, 0.07), DARK, [-0.06, 0.16, -0.5]),
    part(box(0.07, 0.02, 0.07), DARK, [0.06, 0.16, -0.5]),
  ],
  harddrive: () => [
    part(box(0.8, 0.22, 1.1), "#334155", [0, 0.12, 0]),
    part(box(0.6, 0.02, 0.8), "#64748b", [0, 0.24, 0]),
    part(box(0.12, 0.03, 0.04), "#22c55e", [0.3, 0.2, -0.56]),
    part(box(0.2, 0.08, 0.02), DARK, [-0.2, 0.12, -0.56]),
  ],
  sdcard: () => [
    part(box(0.75, 0.08, 0.95), "#2563eb", [0, 0.05, 0]),
    part(box(0.6, 0.02, 0.5), WHITE, [0, 0.1, 0.12]),
    part(box(0.5, 0.02, 0.12), "#fbbf24", [0, 0.1, -0.38]),
  ],
  speaker: () => [
    part(box(0.6, 1.05, 0.55), "#334155", [0, 0.53, 0]),
    part(cyl(0.22, 0.04, 10), SLATE, [0, 0.4, -0.28], [Math.PI / 2, 0, 0]),
    part(cyl(0.1, 0.05, 8), DARK, [0, 0.4, -0.3], [Math.PI / 2, 0, 0]),
    part(cyl(0.09, 0.04, 8), SLATE, [0, 0.82, -0.28], [Math.PI / 2, 0, 0]),
    part(box(0.5, 0.04, 0.02), "#f59e0b", [0, 1.0, -0.28]),
  ],
};

export function buildPeripheralGeometry(id: HardwareMesh) {
  const g = mergeGeometries(BUILDERS[id]())!;
  g.computeBoundingSphere();
  return g;
}
