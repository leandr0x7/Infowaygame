"use client";

import { useEffect, useMemo } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { RESORT_MAP_GLB } from "../constants";
import { emitBurst, sfx } from "../lib/fxBus";
import { ITENS, type HardwareMesh } from "../lib/knowledge";
import { LABEL_ASPECT, labelTexture } from "../lib/labelTextures";
import { alcancou, getMapSpots } from "../lib/mapSpots";
import { PONTOS, faseEm } from "../lib/missions";
import { buildPeripheralGeometry } from "../lib/peripheralMeshes";
import { isTerrainReady } from "../lib/terrainRaycast";
import { useMissionState } from "../useMissionState";
import { useSnowboardProgress } from "../useSnowboardProgress";
import { useSnowboardState } from "../useSnowboardState";
import type { PhysicsRef } from "../useSnowboardPhysics";
import { emitPickupPopup } from "./PickupPopups";

/** Itens maiores que o rider: câmera alta deixa tudo pequeno. */
const ITEM_SCALE = 1.6;
/** Janela de desenho ao longo da descida. */
const VIEW_BEHIND = 30;
const VIEW_AHEAD = 280;
/** Feixe de luz só de longe (de perto o item já se vê). */
const BEAM_MIN_DIST = 22;
const MAX_VISIBLE = 32;
const MESHES = [...new Set(ITENS.flatMap((i) => (i.mesh ? [i.mesh] : [])))] as HardwareMesh[];
const MESH_INDEX = Object.fromEntries(MESHES.map((m, i) => [m, i])) as Record<HardwareMesh, number>;

/** Coluna de luz com topo transparente (cor RGBA por vértice). */
function beamGeometry() {
  const g = new THREE.CylinderGeometry(0.25, 0.45, 70, 8, 1, true).translate(0, 35, 0);
  const pos = g.attributes.position!;
  const col = new Float32Array(pos.count * 4);
  for (let i = 0; i < pos.count; i++) {
    const a = pos.getY(i) > 1 ? 0 : 1;
    col.set([0.25, 0.75, 1, a], i * 4);
  }
  g.setAttribute("color", new THREE.BufferAttribute(col, 4));
  return g;
}

/**
 * Itens da missão em pontos fixos do mapa (rampas, trilhos, halfpipe,
 * caverna, trilha…). Nada nasce aleatório: o aluno explora e escolhe o
 * caminho; cada ponto exige a manobra certa para ser alcançado.
 * - Hardware: 1 InstancedMesh por modelo, todos num material (vertex colors).
 * - Nome sobre cada item; software como placa. Feixe de luz de longe.
 */
export function ItemField({
  physicsRef,
  playing,
}: {
  physicsRef: PhysicsRef;
  playing: boolean;
}) {
  const camera = useThree((s) => s.camera);
  const refs = useMemo(
    () => ({
      hw: [] as (THREE.InstancedMesh | null)[],
      labels: [] as (THREE.InstancedMesh | null)[],
      posts: null as THREE.InstancedMesh | null,
      beams: null as THREE.InstancedMesh | null,
    }),
    []
  );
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
    () => new THREE.MeshStandardMaterial({ vertexColors: true, flatShading: true, roughness: 0.6, emissive: "#1e3a5f", emissiveIntensity: 0.35 }),
    []
  );
  const plane = useMemo(() => new THREE.PlaneGeometry(1, 1), []);
  const postGeo = useMemo(() => new THREE.CylinderGeometry(0.07, 0.07, 1, 5).translate(0, 0.5, 0), []);
  const postMat = useMemo(() => new THREE.MeshStandardMaterial({ color: "#475569", roughness: 0.8 }), []);
  const beamGeo = useMemo(beamGeometry, []);
  const beamMat = useMemo(
    () =>
      new THREE.MeshBasicMaterial({
        vertexColors: true,
        transparent: true,
        opacity: 0.5,
        
        depthWrite: false,
        side: THREE.DoubleSide,
        fog: false,
      }),
    []
  );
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
      beamGeo.dispose();
      beamMat.dispose();
      labelMats.forEach((m) => m.dispose());
    },
    [geos, itemMat, plane, postGeo, postMat, beamGeo, beamMat, labelMats]
  );

  useFrame((state) => {
    if (!playing || (RESORT_MAP_GLB && !isTerrainReady())) return;
    const p = physicsRef.current;
    const spots = getMapSpots();
    const mission = useMissionState.getState();
    const { spotItens, pegos } = mission;
    const ima = useSnowboardProgress.getState().melhorias.ima;

    // Placas e etiquetas viradas pra câmera (só yaw)
    camera.getWorldDirection(tmp.dir);
    tmp.face.setFromEuler(tmp.e.set(0, Math.atan2(-tmp.dir.x, -tmp.dir.z), 0));

    hwCounts.fill(0);
    labelCounts.fill(0);
    let postCount = 0;
    let beamCount = 0;
    let visible = 0;
    let rumoDist = Infinity;
    let rumo: { lado: number; dist: number; tipo: string } | null = null;
    const t = state.clock.elapsedTime;

    for (let i = 0; i < spots.length; i++) {
      const sp = spots[i]!;
      if (sp.scroll < p.worldScroll - VIEW_BEHIND) continue;
      if (sp.scroll > p.worldScroll + VIEW_AHEAD) break;
      const itemIdx = spotItens[i];
      if (itemIdx == null || pegos[i]) continue;
      const it = ITENS[itemIdx]!;

      // Coleta
      if (alcancou(sp, p.playerX, p.playerY, p.worldScroll, ima * 0.35)) {
        mission.pegar(i);
        const { fases, registrar } = useMissionState.getState();
        const f = fases[faseEm(fases, sp.scroll)];
        const ok = f?.tipo === "coleta" && it.cat === f.alvo;
        // Ponto difícil vale mais: ar/pipe/trilho exigem manobra
        const base = ok ? PONTOS.certo * (sp.kind === "chao" ? 1 : 1.5) : PONTOS.errado;
        const pts = useSnowboardState.getState().pontuar(Math.round(base), ok);
        registrar(it.id, ok);
        emitBurst(sp.x, sp.y, -sp.scroll, ok, sp.kind !== "chao");
        if (ok) sfx.certo();
        else {
          sfx.errado();
          p.shakeBoost = Math.max(p.shakeBoost, 0.8);
        }
        tmp.v.set(sp.x, sp.y + 2, -sp.scroll).project(camera);
        emitPickupPopup({ sx: (tmp.v.x + 1) / 2, sy: (1 - tmp.v.y) / 2, xp: pts, label: it.nome });
        continue;
      }

      const dx = sp.x - p.playerX;
      const ds = sp.scroll - p.worldScroll;
      const dist = Math.hypot(dx, ds);
      if (ds > -4 && dist < rumoDist) {
        rumoDist = dist;
        const rel = Math.atan2(dx, ds) - p.yaw;
        const a = Math.atan2(Math.sin(rel), Math.cos(rel));
        rumo = { lado: a > 0.3 ? 1 : a < -0.3 ? -1 : 0, dist: Math.round(dist), tipo: sp.kind };
      }

      if (visible++ >= MAX_VISIBLE) continue;
      const bob = Math.sin(t * 2.6 + i) * 0.15;
      const label = refs.labels[itemIdx];
      if (it.mesh) {
        const mesh = refs.hw[MESH_INDEX[it.mesh]];
        if (mesh) {
          tmp.p.set(sp.x, sp.y - 0.55 + bob, -sp.scroll);
          tmp.q.setFromEuler(tmp.e.set(0, t * 1.4 + i, 0));
          tmp.s.setScalar(ITEM_SCALE);
          mesh.setMatrixAt(hwCounts[MESH_INDEX[it.mesh]]!++, tmp.m.compose(tmp.p, tmp.q, tmp.s));
        }
        if (label) {
          tmp.p.set(sp.x, sp.y + 1.9 + bob, -sp.scroll);
          tmp.s.set(LABEL_ASPECT.tag, 1, 1);
          label.setMatrixAt(labelCounts[itemIdx]!++, tmp.m.compose(tmp.p, tmp.face, tmp.s));
        }
      } else {
        if (label) {
          tmp.p.set(sp.x, sp.y + 0.5 + bob * 0.5, -sp.scroll);
          tmp.s.set(LABEL_ASPECT.placa * 1.6, 1.6, 1);
          label.setMatrixAt(labelCounts[itemIdx]!++, tmp.m.compose(tmp.p, tmp.face, tmp.s));
        }
        if (sp.kind === "chao" && refs.posts) {
          tmp.p.set(sp.x, sp.y - 1.2, -sp.scroll);
          tmp.q.identity();
          tmp.s.set(1, 1.0, 1);
          refs.posts.setMatrixAt(postCount++, tmp.m.compose(tmp.p, tmp.q, tmp.s));
        }
      }
      if (dist > BEAM_MIN_DIST && refs.beams) {
        tmp.p.set(sp.x, sp.y - 1, -sp.scroll);
        tmp.q.identity();
        tmp.s.setScalar(1 + Math.min(2, dist / 120));
        refs.beams.setMatrixAt(beamCount++, tmp.m.compose(tmp.p, tmp.q, tmp.s));
      }
    }
    mission.setRumo(rumo);

    const flush = (m: THREE.InstancedMesh | null, n: number) => {
      if (!m) return;
      m.count = n;
      m.visible = n > 0; // instanced vazio ainda vira draw call
      m.instanceMatrix.needsUpdate = true;
    };
    refs.hw.forEach((m, k) => flush(m, hwCounts[k]!));
    refs.labels.forEach((m, k) => flush(m, labelCounts[k]!));
    flush(refs.posts, postCount);
    flush(refs.beams, beamCount);
  });

  return (
    <>
      {geos.map((g, k) => (
        <instancedMesh
          key={MESHES[k]}
          ref={(m) => {
            refs.hw[k] = m;
          }}
          args={[g, itemMat, MAX_VISIBLE]}
          count={0}
          frustumCulled={false}
          castShadow
        />
      ))}
      {labelMats.map((mat, k) => (
        <instancedMesh
          key={ITENS[k]!.id}
          ref={(m) => {
            refs.labels[k] = m;
          }}
          args={[plane, mat, MAX_VISIBLE]}
          count={0}
          frustumCulled={false}
          renderOrder={4}
        />
      ))}
      <instancedMesh
        ref={(m) => {
          refs.posts = m;
        }}
        args={[postGeo, postMat, MAX_VISIBLE]}
        count={0}
        frustumCulled={false}
        castShadow
      />
      <instancedMesh
        ref={(m) => {
          refs.beams = m;
        }}
        args={[beamGeo, beamMat, MAX_VISIBLE]}
        count={0}
        frustumCulled={false}
        renderOrder={3}
      />
    </>
  );
}
