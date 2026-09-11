import * as THREE from "three";
import {
  registerTreeObject,
  clearTreeReactions,
} from "./treeReaction";

/**
 * Colisores de props do mapa Blender (mundo do jogo: x lateral, scroll = −z).
 * Hard = árvore/casa/pylon/rocha; soft = B/A-net (amortece).
 */

export type PropColliderKind = "hard" | "soft" | "netA" | "netB";

export type PropCollider = {
  id: string;
  kind: PropColliderKind;
  x: number;
  scroll: number;
  /** Raio horizontal no plano XZ do jogo */
  radius: number;
  /** Altura aproximada (só para ignorar hits altos no ar) */
  height: number;
};

const colliders: PropCollider[] = [];

export function clearPropColliders() {
  colliders.length = 0;
  clearTreeReactions();
}

export function registerPropCollider(c: PropCollider) {
  colliders.push(c);
}

export function propColliderCount() {
  return colliders.length;
}

export function getPropColliders(): readonly PropCollider[] {
  return colliders;
}

/** Classifica pelo nome do nó Blender. */
export function classifyPropName(name: string): PropColliderKind | null {
  // Redes removidas do mapa — se sobrar mesh, ignora colisão
  if (
    /RR_ANet|ANet|RE_RidgeNet|RidgeNet|RR_BNet|BNet|RR_Net|RE_AltNet|RE_Alt2Net|AltNet|SafetyNet/i.test(
      name
    )
  )
    return null;
  if (/RR_CliffFence|CliffFence|RE_RidgeFence|RidgeFence/i.test(name)) return "hard";
  // Vila/lago: estrada, margem e floes são decor / caminháveis — sem hard
  if (/RT_Road|RE_LakeShore|LakeShore|LakeFloe|RE_LakeSheet|LakeSheet/i.test(name))
    return null;
  if (/RT_Lamp|Lamp_Bulb|RT_Bush|Bush/i.test(name)) return "soft";
  if (/RT_Bench|Bench/i.test(name)) return "soft";
  if (/Pine|Forest|GladePine|PowBowlPine|Rock|Cliff|Lodge|Chalet|Pylon|Gondola|Shelter|Snowcat|Ticket|Rack|Cabin|Kiosk|RT_|RM_Cabin|RL_Pylon|Lake/i.test(name))
    return "hard";
  // Park box/rail: grind (mapGrindRails) — sem hard bump
  if (/ParkBox|ParkRail/i.test(name)) return null;
  // Postes/placas: leve — tratamos como soft
  if (/RR_Pole|RR_Sign|RouteSign/i.test(name)) return "soft";
  return null;
}

export function defaultRadiusFor(kind: PropColliderKind, name: string): number {
  if (kind === "netA" || kind === "netB") return 0.55;
  if (/Lodge|Chalet|Shelter|Gondola|Snowcat|Ticket/i.test(name)) return 2.4;
  if (/Pylon/i.test(name)) return 1.1;
  if (/Pine/i.test(name)) return 1.35;
  if (/Rock|Cliff/i.test(name)) return 1.8;
  if (/Fence/i.test(name)) return 0.7;
  return 0.9;
}

export function defaultHeightFor(kind: PropColliderKind, name: string): number {
  if (kind === "netA") return 4.2;
  if (kind === "netB") return 2.2;
  if (/Lodge|Chalet|Shelter/i.test(name)) return 5;
  if (/Pine/i.test(name)) return 6;
  if (/Pylon/i.test(name)) return 8;
  return 3;
}

/**
 * Registra colisores a partir de uma hierarquia já transformada (matrixWorld ok).
 */
export function registerPropCollidersFromObject3D(root: THREE.Object3D) {
  clearPropColliders();
  const seen = new Set<string>();
  const box = new THREE.Box3();
  const center = new THREE.Vector3();

  root.updateMatrixWorld(true);
  root.traverse((obj) => {
    const mesh = obj as THREE.Mesh;
    if (!mesh.isMesh) return;
    // Prefer nome do nó pai instanciado (RB_Lodge) ao mesh genérico Cube.*
    const label =
      mesh.parent && mesh.parent.name && !/^Cube|^Cylinder|^Cone|^Icosphere/i.test(mesh.parent.name)
        ? mesh.parent.name
        : mesh.name;
    const kind = classifyPropName(label) ?? classifyPropName(mesh.name);
    if (!kind) return;
    // Um colisor por grupo nomeado
    const id = label || mesh.uuid;
    if (seen.has(id)) return;
    seen.add(id);

    box.setFromObject(mesh);
    if (box.isEmpty()) return;
    box.getCenter(center);
    const size = new THREE.Vector3();
    box.getSize(size);
    const scroll = -center.z;
    const radius = Math.max(
      defaultRadiusFor(kind, id),
      Math.max(size.x, size.z) * 0.35
    );
    const height = Math.max(defaultHeightFor(kind, id), size.y);

    registerPropCollider({
      id,
      kind,
      x: center.x,
      scroll,
      radius,
      height,
    });

    // Árvore: preferir o grupo nomeado (pai) para lean visual
    const treeObj =
      mesh.parent && /Pine|Forest/i.test(mesh.parent.name)
        ? mesh.parent
        : mesh;
    registerTreeObject(id, treeObj);
  });
}

export type PropHit = {
  collider: PropCollider;
  /** Normal horizontal do empurrão (unitário no plano X/scroll) */
  nx: number;
  nz: number;
  overlap: number;
};

/** Hit mais grave no ponto (x, scroll). airHeight ignora se acima do prop. */
export function queryPropHit(
  x: number,
  scroll: number,
  airHeight: number,
  bodyRadius = 0.55
): PropHit | null {
  let best: PropHit | null = null;
  for (const c of colliders) {
    if (airHeight > c.height * 0.85) continue;
    const dx = x - c.x;
    const dz = scroll - c.scroll;
    const dist = Math.hypot(dx, dz);
    const need = c.radius + bodyRadius;
    if (dist >= need || dist < 1e-4) continue;
    const overlap = need - dist;
    const nx = dx / dist;
    const nz = dz / dist;
    if (!best || overlap > best.overlap) {
      best = { collider: c, nx, nz, overlap };
    }
  }
  return best;
}
