/**
 * Altura do deck (transformada como no jogo) ao longo da linha x=0.
 * node scripts/dbg-deck-line.mjs
 */
import fs from "node:fs";

const buf = fs.readFileSync(
  "public/models/environment/glacier/resort-deck.glb"
);
const jsonLen = buf.readUInt32LE(12);
const json = JSON.parse(buf.toString("utf8", 20, 20 + jsonLen));
const binStart = 20 + jsonLen + 8;

function accOffset(idx) {
  const acc = json.accessors[idx];
  const view = json.bufferViews[acc.bufferView];
  return {
    acc,
    start: binStart + (view.byteOffset || 0) + (acc.byteOffset || 0),
  };
}
function readVec3(idx) {
  const { acc, start } = accOffset(idx);
  const out = new Float64Array(acc.count * 3);
  for (let i = 0; i < acc.count; i++) {
    const o = start + i * 12;
    out[i * 3] = buf.readFloatLE(o);
    out[i * 3 + 1] = buf.readFloatLE(o + 4);
    out[i * 3 + 2] = buf.readFloatLE(o + 8);
  }
  return out;
}
function readIndices(idx) {
  const { acc, start } = accOffset(idx);
  const size = acc.componentType === 5123 ? 2 : 4;
  const out = new Uint32Array(acc.count);
  for (let i = 0; i < acc.count; i++) {
    out[i] =
      size === 2 ? buf.readUInt16LE(start + i * 2) : buf.readUInt32LE(start + i * 4);
  }
  return out;
}

const mi = json.meshes.findIndex((m) => m.name.includes("MountainDeck"));
const prim = json.meshes[mi].primitives[0];
const pos = readVec3(prim.attributes.POSITION);
const idx = readIndices(prim.indices);

// Fit igual ao ResortMapRoot (AABB da cena inteira)
let minX = 1e9, maxX = -1e9, minY = 1e9, minZ = 1e9, maxZ = -1e9;
for (const m of json.meshes) {
  const a = json.accessors[m.primitives[0].attributes.POSITION];
  minX = Math.min(minX, a.min[0]); maxX = Math.max(maxX, a.max[0]);
  minY = Math.min(minY, a.min[1]);
  minZ = Math.min(minZ, a.min[2]); maxZ = Math.max(maxZ, a.max[2]);
}
const START = 82;
const RUN = 480;
const s = RUN / (maxZ - minZ);
const cx = (minX + maxX) / 2;

/** raw (x,y,z) → world { x, y, scroll } */
function toWorld(x, y, z) {
  return {
    x: -s * (x - cx),
    y: s * (y - minY),
    scroll: s * (z - minZ) + START,
  };
}

// Triângulos em espaço (x, scroll) com altura y
const tris = [];
for (let t = 0; t < idx.length; t += 3) {
  const p = [];
  for (let k = 0; k < 3; k++) {
    const v = idx[t + k] * 3;
    p.push(toWorld(pos[v], pos[v + 1], pos[v + 2]));
  }
  tris.push(p);
}

function heightAt(x, scroll) {
  let best = null;
  for (const [a, b, c] of tris) {
    const d =
      (b.scroll - c.scroll) * (a.x - c.x) + (c.x - b.x) * (a.scroll - c.scroll);
    if (Math.abs(d) < 1e-9) continue;
    const w1 =
      ((b.scroll - c.scroll) * (x - c.x) + (c.x - b.x) * (scroll - c.scroll)) / d;
    const w2 =
      ((c.scroll - a.scroll) * (x - c.x) + (a.x - c.x) * (scroll - c.scroll)) / d;
    const w3 = 1 - w1 - w2;
    if (w1 < -1e-6 || w2 < -1e-6 || w3 < -1e-6) continue;
    const y = w1 * a.y + w2 * b.y + w3 * c.y;
    if (best === null || y > best) best = y;
  }
  return best;
}

console.log(`scale ${s.toFixed(3)} | cx ${cx} | rawYmin ${minY.toFixed(2)}`);
console.log("scroll |  y(x=0) | delta");
let prev = null;
for (let sc = 80; sc <= 570; sc += 10) {
  const y = heightAt(0, sc);
  const d = y !== null && prev !== null ? (y - prev).toFixed(1) : "--";
  console.log(
    `${String(sc).padStart(6)} | ${y === null ? "  none" : y.toFixed(1).padStart(6)} | ${String(d).padStart(6)}`
  );
  prev = y;
}
