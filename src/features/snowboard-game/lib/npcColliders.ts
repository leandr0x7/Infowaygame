/**
 * Colisores dinâmicos dos NPCs em movimento (soft bump).
 */

export type NpcCollider = {
  x: number;
  scroll: number;
  radius: number;
};

const list: NpcCollider[] = [];

export function clearNpcColliders() {
  list.length = 0;
}

export function setNpcColliders(next: NpcCollider[]) {
  list.length = 0;
  for (const c of next) list.push(c);
}

export function queryNpcSoftHit(
  x: number,
  scroll: number,
  bodyRadius = 0.55
): { nx: number; nz: number; overlap: number } | null {
  let best: { nx: number; nz: number; overlap: number } | null = null;
  for (const c of list) {
    const dx = x - c.x;
    const dz = scroll - c.scroll;
    const dist = Math.hypot(dx, dz);
    const need = c.radius + bodyRadius;
    if (dist >= need || dist < 1e-4) continue;
    const overlap = need - dist;
    const hit = { nx: dx / dist, nz: dz / dist, overlap };
    if (!best || overlap > best.overlap) best = hit;
  }
  return best;
}
