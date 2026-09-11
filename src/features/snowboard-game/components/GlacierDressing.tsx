"use client";

import { useGLTF } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import * as THREE from "three";
import {
  PISTE_HALF_WIDTH,
  RUN_FINISH_SCROLL,
  START_SCROLL,
} from "../constants";
import { GLACIER_KIT } from "../config/assets";
import {
  sampleDecorHeight,
  samplePisteCenterX,
} from "../lib/heightmap";
import type { PhysicsRef } from "../useSnowboardPhysics";

type KitKind = keyof typeof GLACIER_KIT;

type Slot = {
  kind: KitKind;
  side: -1 | 1;
  worldZ0: number;
  edge: number;
  yaw: number;
  scale: number;
  group: THREE.Group | null;
};

function alongMountain(t01: number) {
  const t = Math.max(0, Math.min(1, t01));
  return -(START_SCROLL + t * (RUN_FINISH_SCROLL - START_SCROLL));
}

/** Hash barato para espalhar clusters de forma estável. */
function h01(n: number) {
  const x = Math.sin(n * 127.1) * 43758.5453;
  return x - Math.floor(x);
}

function pushCluster(
  list: Slot[],
  opts: {
    kinds: KitKind[];
    side: -1 | 1;
    tCenter: number;
    count: number;
    edgeBase: number;
    edgeSpread: number;
    tSpread: number;
    scaleBase: number;
    scaleSpread: number;
    seed: number;
  }
) {
  const {
    kinds,
    side,
    tCenter,
    count,
    edgeBase,
    edgeSpread,
    tSpread,
    scaleBase,
    scaleSpread,
    seed,
  } = opts;
  for (let i = 0; i < count; i++) {
    const r0 = h01(seed + i * 17.3);
    const r1 = h01(seed + i * 31.7 + 4);
    const r2 = h01(seed + i * 53.1 + 9);
    const r3 = h01(seed + i * 71.9 + 2);
    const t = tCenter + (r0 - 0.5) * tSpread;
    if (t < 0.02 || t > 0.98) continue;
    list.push({
      kind: kinds[i % kinds.length]!,
      side,
      worldZ0: alongMountain(t),
      edge: edgeBase + r1 * edgeSpread,
      yaw: r2 * Math.PI * 2,
      scale: scaleBase + r3 * scaleSpread,
      group: null,
    });
  }
}

function KitMesh({
  url,
  castShadow,
}: {
  url: string;
  castShadow: boolean;
}) {
  const gltf = useGLTF(url);
  const scene = useMemo(() => {
    const root = gltf.scene.clone(true);
    root.traverse((o) => {
      if (o instanceof THREE.Mesh) {
        o.castShadow = castShadow;
        o.receiveShadow = true;
      }
    });
    return root;
  }, [gltf.scene, castShadow]);
  return <primitive object={scene} />;
}

/**
 * Cenário Glacier em clusters (Onda 2 / refs GMA).
 * Densidade por bioma do storyboard; gelo turquesa só à direita (opção A).
 */
export function GlacierDressing({
  physicsRef,
  playing,
}: {
  physicsRef: PhysicsRef;
  playing: boolean;
}) {
  const slots = useMemo(() => {
    const list: Slot[] = [];
    const pines: KitKind[] = ["pineTall", "pineMed", "pineShort"];
    const cliffs: KitKind[] = ["cliffA", "cliffB"];
    const rocks: KitKind[] = ["rockA", "rockB"];
    const bushes: KitKind[] = ["bushA", "bushB", "bushC"];
    const fences: KitKind[] = ["fenceWoodA", "fenceWoodB"];

    // --- §1 Cume (0.02–0.12): sparse + beira ---
    pushCluster(list, {
      kinds: fences,
      side: -1,
      tCenter: 0.07,
      count: 5,
      edgeBase: PISTE_HALF_WIDTH + 2.8,
      edgeSpread: 1.2,
      tSpread: 0.07,
      scaleBase: 1.0,
      scaleSpread: 0.15,
      seed: 5,
    });
    pushCluster(list, {
      kinds: fences,
      side: 1,
      tCenter: 0.08,
      count: 4,
      edgeBase: PISTE_HALF_WIDTH + 2.6,
      edgeSpread: 1.0,
      tSpread: 0.06,
      scaleBase: 1.0,
      scaleSpread: 0.12,
      seed: 8,
    });
    pushCluster(list, {
      kinds: rocks,
      side: -1,
      tCenter: 0.06,
      count: 5,
      edgeBase: PISTE_HALF_WIDTH + 3.5,
      edgeSpread: 4,
      tSpread: 0.06,
      scaleBase: 0.95,
      scaleSpread: 0.35,
      seed: 11,
    });
    pushCluster(list, {
      kinds: rocks,
      side: 1,
      tCenter: 0.07,
      count: 4,
      edgeBase: PISTE_HALF_WIDTH + 4,
      edgeSpread: 3.5,
      tSpread: 0.05,
      scaleBase: 0.9,
      scaleSpread: 0.3,
      seed: 19,
    });
    pushCluster(list, {
      kinds: cliffs,
      side: -1,
      tCenter: 0.08,
      count: 3,
      edgeBase: PISTE_HALF_WIDTH + 16,
      edgeSpread: 5,
      tSpread: 0.05,
      scaleBase: 1.4,
      scaleSpread: 0.25,
      seed: 23,
    });
    pushCluster(list, {
      kinds: cliffs,
      side: 1,
      tCenter: 0.09,
      count: 3,
      edgeBase: PISTE_HALF_WIDTH + 15,
      edgeSpread: 5,
      tSpread: 0.05,
      scaleBase: 1.35,
      scaleSpread: 0.3,
      seed: 29,
    });

    // --- §2 Freeride aberto (0.12–0.30): mounds/rocks, poucas árvores ---
    for (const side of [-1, 1] as const) {
      pushCluster(list, {
        kinds: ["moundA"],
        side,
        tCenter: 0.2,
        count: 7,
        edgeBase: PISTE_HALF_WIDTH + 5,
        edgeSpread: 6,
        tSpread: 0.14,
        scaleBase: 0.95,
        scaleSpread: 0.4,
        seed: 40 + side * 3,
      });
      pushCluster(list, {
        kinds: rocks,
        side,
        tCenter: 0.22,
        count: 6,
        edgeBase: PISTE_HALF_WIDTH + 3.2,
        edgeSpread: 5,
        tSpread: 0.12,
        scaleBase: 0.85,
        scaleSpread: 0.35,
        seed: 50 + side * 5,
      });
      pushCluster(list, {
        kinds: pines,
        side,
        tCenter: 0.18,
        count: 4,
        edgeBase: PISTE_HALF_WIDTH + 9,
        edgeSpread: 7,
        tSpread: 0.1,
        scaleBase: 1.05,
        scaleSpread: 0.35,
        seed: 60 + side * 7,
      });
      pushCluster(list, {
        kinds: bushes,
        side,
        tCenter: 0.2,
        count: 8,
        edgeBase: PISTE_HALF_WIDTH + 4,
        edgeSpread: 5,
        tSpread: 0.12,
        scaleBase: 1.0,
        scaleSpread: 0.4,
        seed: 70 + side * 4,
      });
    }

    // --- §3 Mata / corredor (0.28–0.48): clusters densos de pinheiros ---
    const forestCenters = [0.32, 0.38, 0.44];
    for (const tc of forestCenters) {
      for (const side of [-1, 1] as const) {
        pushCluster(list, {
          kinds: pines,
          side,
          tCenter: tc,
          count: 9,
          edgeBase: PISTE_HALF_WIDTH + 5.5,
          edgeSpread: 8,
          tSpread: 0.045,
          scaleBase: 1.15,
          scaleSpread: 0.45,
          seed: Math.round(tc * 400) + side * 13,
        });
        pushCluster(list, {
          kinds: fences,
          side,
          tCenter: tc,
          count: 3,
          edgeBase: PISTE_HALF_WIDTH + 3.2,
          edgeSpread: 1.5,
          tSpread: 0.04,
          scaleBase: 1.0,
          scaleSpread: 0.1,
          seed: Math.round(tc * 500) + side * 17,
        });
      }
    }

    // --- §3–4 Chute / cânion (0.34–0.55): paredes de cliff quase contínuas ---
    for (let i = 0; i < 7; i++) {
      const t = 0.34 + (i / 6) * 0.2;
      for (const side of [-1, 1] as const) {
        list.push({
          kind: cliffs[i % 2]!,
          side,
          worldZ0: alongMountain(t + side * 0.008),
          edge: PISTE_HALF_WIDTH + 12 + (i % 3) * 2.2,
          yaw: side < 0 ? 0.08 : -0.08,
          scale: 1.45 + (i % 3) * 0.18,
          group: null,
        });
      }
    }
    // Gelo densificado no cânion (direita — opção A)
    pushCluster(list, {
      kinds: ["iceWall"],
      side: 1,
      tCenter: 0.42,
      count: 7,
      edgeBase: PISTE_HALF_WIDTH + 18,
      edgeSpread: 5,
      tSpread: 0.14,
      scaleBase: 1.15,
      scaleSpread: 0.3,
      seed: 210,
    });
    pushCluster(list, {
      kinds: ["iceFloe"],
      side: 1,
      tCenter: 0.44,
      count: 8,
      edgeBase: PISTE_HALF_WIDTH + 16,
      edgeSpread: 6,
      tSpread: 0.16,
      scaleBase: 0.95,
      scaleSpread: 0.35,
      seed: 220,
    });

    // --- §5–6 Resort approach (0.55–0.78): pinheiros médios + rocks ---
    for (const side of [-1, 1] as const) {
      pushCluster(list, {
        kinds: pines,
        side,
        tCenter: 0.64,
        count: 8,
        edgeBase: PISTE_HALF_WIDTH + 6,
        edgeSpread: 7,
        tSpread: 0.16,
        scaleBase: 1.05,
        scaleSpread: 0.4,
        seed: 300 + side * 11,
      });
      pushCluster(list, {
        kinds: rocks,
        side,
        tCenter: 0.66,
        count: 5,
        edgeBase: PISTE_HALF_WIDTH + 3.5,
        edgeSpread: 4,
        tSpread: 0.12,
        scaleBase: 0.9,
        scaleSpread: 0.3,
        seed: 320 + side * 9,
      });
      pushCluster(list, {
        kinds: cliffs,
        side,
        tCenter: 0.7,
        count: 3,
        edgeBase: PISTE_HALF_WIDTH + 18,
        edgeSpread: 6,
        tSpread: 0.08,
        scaleBase: 1.3,
        scaleSpread: 0.25,
        seed: 340 + side * 5,
      });
      // Rede + postes (pista groomed)
      pushCluster(list, {
        kinds: ["safetyNet"],
        side,
        tCenter: 0.68,
        count: 4,
        edgeBase: PISTE_HALF_WIDTH + 2.4,
        edgeSpread: 0.8,
        tSpread: 0.1,
        scaleBase: 1.0,
        scaleSpread: 0.08,
        seed: 360 + side * 3,
      });
      pushCluster(list, {
        kinds: side < 0 ? ["poleOrange"] : ["poleBlue"],
        side,
        tCenter: 0.7,
        count: 6,
        edgeBase: PISTE_HALF_WIDTH + 2.2,
        edgeSpread: 1.0,
        tSpread: 0.12,
        scaleBase: 1.0,
        scaleSpread: 0.1,
        seed: 380 + side * 7,
      });
    }

    // --- §7–8 Base: picos longe + gelo residual ---
    for (let i = 0; i < 10; i++) {
      const side: -1 | 1 = i % 2 === 0 ? -1 : 1;
      list.push({
        kind: i % 2 === 0 ? "peakA" : "peakB",
        side,
        worldZ0: alongMountain(0.08 + (i / 9) * 0.86),
        edge: PISTE_HALF_WIDTH + 52 + (i % 4) * 10,
        yaw: side < 0 ? 0.18 : -0.18,
        scale: 1.55 + (i % 3) * 0.3,
        group: null,
      });
    }
    pushCluster(list, {
      kinds: ["iceFloe"],
      side: 1,
      tCenter: 0.86,
      count: 5,
      edgeBase: PISTE_HALF_WIDTH + 20,
      edgeSpread: 5,
      tSpread: 0.08,
      scaleBase: 1.0,
      scaleSpread: 0.25,
      seed: 400,
    });
    // Mata leve perto da base (esquerda)
    pushCluster(list, {
      kinds: pines,
      side: -1,
      tCenter: 0.82,
      count: 6,
      edgeBase: PISTE_HALF_WIDTH + 7,
      edgeSpread: 6,
      tSpread: 0.08,
      scaleBase: 1.1,
      scaleSpread: 0.35,
      seed: 410,
    });

    return list;
  }, []);

  const refs = useRef(slots);

  useFrame(() => {
    if (!playing) return;
    const scroll = physicsRef.current.worldScroll;
    const playerZ = -scroll;

    for (const slot of refs.current) {
      const g = slot.group;
      if (!g) continue;
      const threeZ = slot.worldZ0;
      const hmZ = -threeZ;
      const onMountain =
        hmZ >= START_SCROLL - 24 && hmZ <= RUN_FINISH_SCROLL + 40;
      const near = threeZ < playerZ + 100 && threeZ > playerZ - 55;
      g.visible = onMountain && near;
      if (!g.visible) continue;

      const center = samplePisteCenterX(hmZ);
      const x = center + slot.side * slot.edge;
      const y = sampleDecorHeight(x, hmZ);
      g.position.set(x, y, threeZ);
      g.rotation.set(0, slot.yaw + (slot.side < 0 ? Math.PI : 0), 0);
      g.scale.setScalar(slot.scale * GLACIER_KIT[slot.kind].transform.scale);
    }
  });

  return (
    <group name="glacier-dressing">
      {slots.map((slot, i) => (
        <group
          key={`${slot.kind}-${i}`}
          ref={(g) => {
            slot.group = g;
          }}
        >
          <KitMesh
            url={GLACIER_KIT[slot.kind].path}
            castShadow={slot.kind.startsWith("pine")}
          />
        </group>
      ))}
    </group>
  );
}

// Preloads agressivos removidos — carregavam ~20 GLBs no import do módulo
// e contribuíam para WebGL Context Lost (tela azul + física viva).
