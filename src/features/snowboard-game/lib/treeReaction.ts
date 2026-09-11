import * as THREE from "three";

/**
 * Etapa 19 — árvores (Pine/Forest) reagem a hit hard com lean/spring.
 * Soft bump em bush/etc. não usa isto.
 */

type TreeSpring = {
  obj: THREE.Object3D;
  baseQuat: THREE.Quaternion;
  /** lean alvo (rad) em eixos locais X/Z */
  leanX: number;
  leanZ: number;
  /** energia 1 → 0 */
  energy: number;
  age: number;
};

const trees = new Map<string, THREE.Object3D>();
const springs = new Map<string, TreeSpring>();

const _q = new THREE.Quaternion();
const _e = new THREE.Euler();

export function clearTreeReactions() {
  trees.clear();
  springs.clear();
}

export function registerTreeObject(id: string, obj: THREE.Object3D) {
  if (!/Pine|Forest/i.test(id)) return;
  trees.set(id, obj);
}

export function treeReactionCount() {
  return trees.size;
}

/**
 * Impulso de impacto: normal aponta do tronco para o rider (nx, nz no plano jogo).
 * A árvore inclina para o lado oposto (empurrada).
 */
export function punchTree(
  id: string,
  nx: number,
  nz: number,
  impact01: number
) {
  const obj = trees.get(id);
  if (!obj) return;
  const strength = Math.min(1, Math.max(0.15, impact01));
  // ~8–18° lean
  const amp = (0.14 + strength * 0.18) * (Math.random() > 0.5 ? 1 : 1);
  let spring = springs.get(id);
  if (!spring) {
    spring = {
      obj,
      baseQuat: obj.quaternion.clone(),
      leanX: 0,
      leanZ: 0,
      energy: 0,
      age: 0,
    };
    springs.set(id, spring);
  }
  // Jogo: x lateral, scroll −z three → inclinar em X/Z three
  // Empurrão: rider vem de (nx,nz) → árvore cai para (-nx) em X e (+nz em three Z = -scroll)
  spring.leanX += -nz * amp; // pitch-ish
  spring.leanZ += nx * amp; // roll-ish
  spring.leanX = THREE.MathUtils.clamp(spring.leanX, -0.42, 0.42);
  spring.leanZ = THREE.MathUtils.clamp(spring.leanZ, -0.42, 0.42);
  spring.energy = Math.min(1, spring.energy + 0.55 + strength * 0.45);
  spring.age = 0;
}

/**
 * Spring-damper 0,3–0,6 s típico. Chamar em useFrame.
 */
export function tickTreeReactions(dt: number) {
  if (springs.size === 0) return;
  const damp = Math.exp(-3.8 * dt);
  for (const [id, s] of springs) {
    s.age += dt;
    // Oscila e volta
    const w = 14; // rad/s spring
    s.leanX *= damp;
    s.leanZ *= damp;
    // micro bounce
    const bounce = Math.sin(s.age * w) * s.energy * 0.08;
    s.energy = Math.max(0, s.energy - dt * 1.85);

    _e.set(s.leanX + bounce * Math.sign(s.leanX || 1), 0, s.leanZ);
    _q.setFromEuler(_e);
    s.obj.quaternion.copy(s.baseQuat).multiply(_q);

    if (s.energy < 0.02 && Math.hypot(s.leanX, s.leanZ) < 0.008) {
      s.obj.quaternion.copy(s.baseQuat);
      springs.delete(id);
    }
    // Hard timeout ~0.65s
    if (s.age > 0.65) {
      s.obj.quaternion.copy(s.baseQuat);
      springs.delete(id);
    }
  }
}

export function isTreeColliderId(id: string) {
  return /Pine|Forest/i.test(id);
}
