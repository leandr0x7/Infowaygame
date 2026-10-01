"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { CHEGADA_SCROLL, RESORT_MAP_GLB } from "../constants";
import { emitBurst, sfx } from "../lib/fxBus";
import { ITENS, type HardwareMesh } from "../lib/knowledge";
import { LABEL_ASPECT, labelTexture } from "../lib/labelTextures";
import { ITEM_INDEX, PONTOS, faseEm, sortearItem } from "../lib/missions";
import { POOL_SIZE, PICKUP_RADIUS, PeripheralPool } from "../lib/peripherals";
import { buildPeripheralGeometry } from "../lib/peripheralMeshes";
import { isTerrainReady, sampleGroundHit } from "../lib/terrainRaycast";
import { useMissionState } from "../useMissionState";
import { useSnowboardProgress } from "../useSnowboardProgress";
import { useSnowboardState } from "../useSnowboardState";
import type { PhysicsRef } from "../useSnowboardPhysics";
import { emitPickupPopup } from "./PickupPopups";

/** Itens maiores que o rider: câmera alta deixa tudo pequeno. */
const ITEM_SCALE = 1.8;
const MESHES = [...new Set(ITENS.flatMap((i) => (i.mesh ? [i.mesh] : [])))] as HardwareMesh[];
const MESH_INDEX = Object.fromEntries(MESHES.map((m, i) => [m, i])) as Record<HardwareMesh, number>;

function groundY(x: number, scroll: number) {
  const hit = sampleGroundHit(x, scroll);
  return hit.fromMesh || !RESORT_MAP_GLB ? hit.y : null;
}

/** Item a nascer neste scroll segundo a fase da missão (null = nada). */
function pickFromMission(scroll: number) {
  const { fases } = useMissionState.getState();
  if (!fases.length) return null;
  const f = fases[faseEm(fases, scroll)]!;
  if (f.tipo !== "coleta") return null;
  return ITEM_INDEX[sortearItem(Math.random, f).id]!;
}

/**
 * Itens da missão na pista.
 * - Pool fixo (`PeripheralPool`) — nada alocado por frame.
 * - Hardware: 1 InstancedMesh por modelo, todos num material (vertex colors).
 * - Nome sobre cada item (o aluno aprende o nome) e software como placa:
 *   1 InstancedMesh de plano por item, textura de canvas cacheada.
 * - Rotação/hover por código; placas sempre de frente pra câmera.
 */
export function ItemField({
  physicsRef,
  playing,
}: {
  physicsRef: PhysicsRef;
  playing: boolean;
}) {
  const camera = useThree((s) => s.camera);
  const pool = useMemo(() => new PeripheralPool(Math.random, groundY, pickFromMission), []);
  const lastScroll = useRef<number | null>(null);
  const hw = useRef<(THREE.InstancedMesh | null)[]>([]);
  const labels = useRef<(THREE.InstancedMesh | null)[]>([]);
  const posts = useRef<THREE.InstancedMesh>(null);
  const hwCounts = useMemo(() => new Int32Array(MESHES.length), []);
  const labelCounts = useMemo(() => new Int32Array(ITENS.length), []);
  const tmp = useMemo(
    () => ({
      m: new THREE.Matrix4(),
      q: new THREE.Quaternion(),
      face: new THREE.Quaternion(),
      e: new THREE.Euler(),
      p: new THREE.Vector3(),
      s: new THREE.Vector3(),
      v: new THREE.Vector3(),
      dir: new THREE.Vector3(),
    }),
    []
  );

  const geos = useMemo(() => MESHES.map((m) => buildPeripheralGeometry(m)), []);
  const itemMat = useMemo(
    () => new THREE.MeshStandardMaterial({ vertexColors: true, flatShading: true, roughness: 0.7 }),
    []
  );
  const plane = useMemo(() => new THREE.PlaneGeometry(1, 1), []);
  const postGeo = useMemo(() => new THREE.CylinderGeometry(0.07, 0.07, 1, 5).translate(0, 0.5, 0), []);
  const postMat = useMemo(() => new THREE.MeshStandardMaterial({ color: "#475569", roughness: 0.8 }), []);
  const labelMats = useMemo(
    () =>
      ITENS.map(
        (it) =>
          new THREE.MeshBasicMaterial({
            map: labelTexture(it.nome, it.mesh ? "tag" : "placa"),
            transparent: true,
            side: THREE.DoubleSide,
            depthWrite: false,
          })
      ),
    []
  );

  useEffect(
    () => () => {
      geos.forEach((g) => g.dispose());
      itemMat.dispose();
      plane.dispose();
      postGeo.dispose();
      postMat.dispose();
      labelMats.forEach((m) => m.dispose());
    },
    [geos, itemMat, plane, postGeo, postMat, labelMats]
  );

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    if (!playing || (RESORT_MAP_GLB && !isTerrainReady())) return;

    const p = physicsRef.current;
    if (lastScroll.current == null || p.worldScroll < lastScroll.current - 40) {
      pool.reset(p.worldScroll); // nova run / teleférico
    }
    lastScroll.current = p.worldScroll;

    const ima = useSnowboardProgress.getState().melhorias.ima;
    const picks = pool.update(
      dt,
      p.playerX,
      p.worldScroll,
      p.airborne ? p.airHeight : 0,
      CHEGADA_SCROLL - 10,
      PICKUP_RADIUS + ima * 0.35
    );
    for (const pk of picks) {
      const item = ITENS[pk.item]!;
      const { fases, registrar } = useMissionState.getState();
      const f = fases[faseEm(fases, pk.scroll)];
      const ok = f?.tipo === "coleta" && item.cat === f.alvo;
      const pts = useSnowboardState.getState().pontuar(ok ? PONTOS.certo : PONTOS.errado, ok);
      registrar(item.id, ok);
      emitBurst(pk.x, pk.y + 1, -pk.scroll, ok);
      if (ok) sfx.certo();
      else {
        sfx.errado();
        p.shakeBoost = Math.max(p.shakeBoost, 0.8);
      }
      tmp.v.set(pk.x, pk.y + 3, -pk.scroll).project(camera);
      emitPickupPopup({ sx: (tmp.v.x + 1) / 2, sy: (1 - tmp.v.y) / 2, xp: pts, label: item.nome });
    }

    // Placas e etiquetas viradas pra câmera (só yaw)
    camera.getWorldDirection(tmp.dir);
    tmp.face.setFromEuler(tmp.e.set(0, Math.atan2(-tmp.dir.x, -tmp.dir.z), 0));

    hwCounts.fill(0);
    labelCounts.fill(0);
    let postCount = 0;
    const t = state.clock.elapsedTime;
    for (let i = 0; i < pool.slots.length; i++) {
      const s = pool.slots[i]!;
      if (!s.active) continue;
      const it = ITENS[s.item]!;
      const grow = Math.min(1, s.age / 0.3);
      const pop = Math.max(0.001, grow * (1 + Math.sin(grow * Math.PI) * 0.25));
      const bob = Math.sin(t * 3 + i) * 0.12;
      const label = labels.current[s.item];

      if (it.mesh) {
        const mesh = hw.current[MESH_INDEX[it.mesh]];
        if (mesh) {
          tmp.p.set(s.x, s.y + 0.35 + bob, -s.scroll);
          tmp.q.setFromEuler(tmp.e.set(0, t * 1.4 + i, 0));
          tmp.s.setScalar(pop * ITEM_SCALE);
          mesh.setMatrixAt(hwCounts[MESH_INDEX[it.mesh]]!++, tmp.m.compose(tmp.p, tmp.q, tmp.s));
        }
        if (label) {
          tmp.p.set(s.x, s.y + 3.6 + bob, -s.scroll);
          tmp.s.set(LABEL_ASPECT.tag * 1.0 * pop, 1.0 * pop, 1);
          label.setMatrixAt(labelCounts[s.item]!++, tmp.m.compose(tmp.p, tmp.face, tmp.s));
        }
      } else {
        // Software: placa num poste
        if (label) {
          tmp.p.set(s.x, s.y + 2.9 + bob * 0.5, -s.scroll);
          tmp.s.set(LABEL_ASPECT.placa * 1.7 * pop, 1.7 * pop, 1);
          label.setMatrixAt(labelCounts[s.item]!++, tmp.m.compose(tmp.p, tmp.face, tmp.s));
        }
        if (posts.current) {
          tmp.p.set(s.x, s.y - 0.2, -s.scroll);
          tmp.q.identity();
          tmp.s.set(pop, 2.4 * pop, pop);
          posts.current.setMatrixAt(postCount++, tmp.m.compose(tmp.p, tmp.q, tmp.s));
        }
      }
    }
    hw.current.forEach((m, k) => {
      if (!m) return;
      m.count = hwCounts[k]!;
      m.visible = m.count > 0; // instanced vazio ainda vira draw call
      m.instanceMatrix.needsUpdate = true;
    });
    labels.current.forEach((m, k) => {
      if (!m) return;
      m.count = labelCounts[k]!;
      m.visible = m.count > 0;
      m.instanceMatrix.needsUpdate = true;
    });
    if (posts.current) {
      posts.current.count = postCount;
      posts.current.visible = postCount > 0;
      posts.current.instanceMatrix.needsUpdate = true;
    }
  });

  return (
    <>
      {geos.map((g, k) => (
        <instancedMesh
          key={MESHES[k]}
          ref={(m) => {
            hw.current[k] = m;
          }}
          args={[g, itemMat, POOL_SIZE]}
          count={0}
          frustumCulled={false}
          castShadow
        />
      ))}
      {labelMats.map((mat, k) => (
        <instancedMesh
          key={ITENS[k]!.id}
          ref={(m) => {
            labels.current[k] = m;
          }}
          args={[plane, mat, POOL_SIZE]}
          count={0}
          frustumCulled={false}
          renderOrder={4}
        />
      ))}
      <instancedMesh ref={posts} args={[postGeo, postMat, POOL_SIZE]} count={0} frustumCulled={false} castShadow />
    </>
  );
}
