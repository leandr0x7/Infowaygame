"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import {
  PISTE_HALF_WIDTH,
  RUN_FINISH_SCROLL,
  SCENERY_LIGHT,
  START_SCROLL,
} from "../constants";
import {
  DRAGLIFT_GROUND_OFFSET,
  DRAGLIFT_PULLDOWN_SPEED,
  DRAGLIFT_WIRE,
  dragliftLineOpacity,
  dragliftRideHeight,
} from "../lib/lift";
import {
  NPC_SCALE_HUMAN,
  NPC_SPEED,
  npcSinPulse,
} from "../lib/npc";
import {
  sampleHeightFast,
  samplePisteCenterX,
} from "../lib/heightmap";
import type { PhysicsRef } from "../useSnowboardPhysics";
import { useCastShadows } from "../useShadowQuality";

const TOWER_STEP = SCENERY_LIGHT ? 72 : 48;
const TBAR_COUNT = SCENERY_LIGHT ? 3 : 6;
/** Lateral do cabo (direita da pista). */
const CABLE_SIDE = 1;
const CABLE_OFFSET = PISTE_HALF_WIDTH + 9.5;

function cableXAt(scroll: number) {
  return samplePisteCenterX(scroll) + CABLE_SIDE * CABLE_OFFSET;
}

function TBarHanger({ hanging }: { hanging: number }) {
  const h = dragliftRideHeight("bygel", "player");
  return (
    <group position={[0, h * hanging, 0]}>
      <mesh position={[0, 0.35, 0]}>
        <cylinderGeometry args={[0.04, 0.04, 0.7, 5]} />
        <meshStandardMaterial color="#4b5563" metalness={0.35} roughness={0.45} />
      </mesh>
      <mesh position={[0, 0.05, 0]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.035, 0.035, 0.95, 5]} />
        <meshStandardMaterial color="#6b7280" metalness={0.3} roughness={0.5} />
      </mesh>
      <mesh position={[0, -0.15, 0]}>
        <boxGeometry args={[0.12, 0.08, 0.35]} />
        <meshStandardMaterial color="#374151" flatShading />
      </mesh>
    </group>
  );
}

function LiftTower({ castShadow }: { castShadow: boolean }) {
  return (
    <group>
      <mesh position={[0, 4.2, 0]} castShadow={castShadow}>
        <cylinderGeometry args={[0.22, 0.28, 8.4, 5]} />
        <meshStandardMaterial color="#64748b" roughness={0.7} flatShading />
      </mesh>
      <mesh position={[0, 8.35, 0]} castShadow={castShadow}>
        <boxGeometry args={[1.4, 0.35, 0.9]} />
        <meshStandardMaterial color="#475569" roughness={0.65} flatShading />
      </mesh>
      <mesh position={[0, 0.15, 0]}>
        <boxGeometry args={[1.6, 0.3, 1.2]} />
        <meshStandardMaterial color="#94a3b8" roughness={0.85} flatShading />
      </mesh>
    </group>
  );
}

function ValleyStation({ castShadow }: { castShadow: boolean }) {
  return (
    <group>
      <mesh position={[0, 1.7, 0]} castShadow={castShadow}>
        <boxGeometry args={[5.2, 3.4, 4.4]} />
        <meshStandardMaterial color="#3b82f6" roughness={0.72} flatShading />
      </mesh>
      <mesh position={[0, 0.42, 2.3]} castShadow={castShadow}>
        <boxGeometry args={[5.4, 0.5, 0.22]} />
        <meshStandardMaterial color="#fbbf24" roughness={0.55} flatShading />
      </mesh>
      <mesh position={[0, 3.55, 0]} castShadow={castShadow}>
        <boxGeometry args={[5.6, 0.35, 4.8]} />
        <meshStandardMaterial color="#f1f5f9" roughness={0.95} flatShading />
      </mesh>
    </group>
  );
}

function SummitStation({ castShadow }: { castShadow: boolean }) {
  return (
    <group>
      <mesh position={[0, 1.4, 0]} castShadow={castShadow}>
        <boxGeometry args={[4.6, 2.8, 3.8]} />
        <meshStandardMaterial color="#2563eb" roughness={0.7} flatShading />
      </mesh>
      <mesh position={[0, 2.95, 0]}>
        <boxGeometry args={[5, 0.28, 4.2]} />
        <meshStandardMaterial color="#e2e8f0" roughness={0.95} flatShading />
      </mesh>
    </group>
  );
}

type TBarState = {
  /** 0 = vale, 1 = cume (subindo) */
  t: number;
  hang: number;
  phase: number;
};

/**
 * Cabo + torres + T-bars animados (lift.yaml).
 * Estações no cume e no vale; T-bars sobem com pulldown/release.
 */
export function MountainLifts({
  physicsRef,
  playing,
}: {
  physicsRef: PhysicsRef;
  playing: boolean;
}) {
  const cast = useCastShadows();
  const groupRef = useRef<THREE.Group>(null!);
  const cableRef = useRef<THREE.Line | null>(null);
  const towerRefs = useRef<(THREE.Group | null)[]>([]);
  const tbarRefs = useRef<(THREE.Group | null)[]>([]);
  const valleyRef = useRef<THREE.Group>(null!);
  const summitRef = useRef<THREE.Group>(null!);

  const towers = useMemo(() => {
    const list: number[] = [];
    for (let s = START_SCROLL + 20; s < RUN_FINISH_SCROLL - 15; s += TOWER_STEP) {
      list.push(s);
    }
    return list;
  }, []);

  const tbars = useRef<TBarState[]>(
    Array.from({ length: TBAR_COUNT }, (_, i) => ({
      t: i / TBAR_COUNT,
      hang: 1,
      phase: i * 2.1,
    }))
  );

  const cableLine = useMemo(() => {
    const pts: THREE.Vector3[] = [];
    const steps = SCENERY_LIGHT ? 12 : 24;
    for (let i = 0; i <= steps; i++) {
      const u = i / steps;
      const scroll = THREE.MathUtils.lerp(START_SCROLL, RUN_FINISH_SCROLL, u);
      const x = cableXAt(scroll);
      const y = sampleHeightFast(x, scroll) + DRAGLIFT_GROUND_OFFSET + 4.8;
      pts.push(new THREE.Vector3(x, y, -scroll));
    }
    const geom = new THREE.BufferGeometry().setFromPoints(pts);
    const mat = new THREE.LineBasicMaterial({
      color: "#000000",
      transparent: true,
      opacity: dragliftLineOpacity(),
      depthWrite: false,
    });
    return new THREE.Line(geom, mat);
  }, []);

  useFrame((_, delta) => {
    if (!playing || !groupRef.current) return;
    const dt = Math.min(delta, 0.05);
    const playerScroll = physicsRef.current.worldScroll;

    for (let i = 0; i < towers.length; i++) {
      const scroll = towers[i]!;
      const mesh = towerRefs.current[i];
      if (!mesh) continue;
      const x = cableXAt(scroll);
      const y = sampleHeightFast(x, scroll);
      const z = -(scroll - playerScroll);
      mesh.visible = z < 110 && z > -40;
      if (mesh.visible) mesh.position.set(x, y, z);
    }

    if (valleyRef.current) {
      const scroll = RUN_FINISH_SCROLL;
      const x = cableXAt(scroll);
      const y = sampleHeightFast(x, scroll);
      const z = -(scroll - playerScroll);
      valleyRef.current.visible = z < 90 && z > -35;
      if (valleyRef.current.visible) valleyRef.current.position.set(x, y, z);
    }
    if (summitRef.current) {
      const scroll = START_SCROLL;
      const x = cableXAt(scroll);
      const y = sampleHeightFast(x, scroll);
      const z = -(scroll - playerScroll);
      summitRef.current.visible = z < 90 && z > -35;
      if (summitRef.current.visible) summitRef.current.position.set(x, y, z);
    }

    if (DRAGLIFT_WIRE.lineEnabled) {
      const line = cableRef.current ?? cableLine;
      const pos = line.geometry.getAttribute("position") as THREE.BufferAttribute;
      const n = pos.count;
      for (let i = 0; i < n; i++) {
        const u = n <= 1 ? 0 : i / (n - 1);
        const scroll = THREE.MathUtils.lerp(START_SCROLL, RUN_FINISH_SCROLL, u);
        const x = cableXAt(scroll);
        const y = sampleHeightFast(x, scroll) + DRAGLIFT_GROUND_OFFSET + 4.8;
        pos.setXYZ(i, x, y, -(scroll - playerScroll));
      }
      pos.needsUpdate = true;
      line.geometry.computeBoundingSphere();
      line.visible = true;
    }

    const climbSpeed = (NPC_SPEED * 0.55) / Math.max(80, RUN_FINISH_SCROLL - START_SCROLL);
    for (let i = 0; i < tbars.current.length; i++) {
      const bar = tbars.current[i]!;
      const mesh = tbarRefs.current[i];
      if (!mesh) continue;

      bar.t += climbSpeed * dt;
      bar.phase += dt;
      if (bar.t >= 1) {
        bar.t = 0;
        bar.hang = 0;
      }
      if (bar.hang < 1) {
        bar.hang = Math.min(1, bar.hang + DRAGLIFT_PULLDOWN_SPEED * 0.35 * dt);
      }

      const scroll = THREE.MathUtils.lerp(RUN_FINISH_SCROLL, START_SCROLL, bar.t);
      const x = cableXAt(scroll);
      const ground = sampleHeightFast(x, scroll);
      const wireY = ground + DRAGLIFT_GROUND_OFFSET + 4.8;
      const z = -(scroll - playerScroll);
      mesh.visible = z < 100 && z > -35;
      if (!mesh.visible) continue;

      const swing = npcSinPulse(bar.phase, 2.2) * 0.04;
      mesh.position.set(x, wireY, z);
      mesh.rotation.set(swing * 0.5, 0, swing);
      const hanger = mesh.children[0];
      if (hanger) {
        hanger.scale.setScalar(0.85 + bar.hang * 0.15);
        hanger.position.y = -DRAGLIFT_GROUND_OFFSET * (1 - bar.hang) * 0.25;
      }
    }
  });

  return (
    <group ref={groupRef}>
      {DRAGLIFT_WIRE.lineEnabled && (
        <primitive
          object={cableLine}
          ref={(el: THREE.Line | null) => {
            cableRef.current = el;
          }}
        />
      )}

      {towers.map((scroll, i) => (
        <group
          key={`lt-${scroll}`}
          ref={(el) => {
            towerRefs.current[i] = el;
          }}
          visible={false}
        >
          <LiftTower castShadow={cast} />
        </group>
      ))}

      <group ref={valleyRef} visible={false}>
        <ValleyStation castShadow={cast} />
      </group>
      <group ref={summitRef} visible={false}>
        <SummitStation castShadow={cast} />
      </group>

      {tbars.current.map((_, i) => (
        <group
          key={`tbar-${i}`}
          ref={(el) => {
            tbarRefs.current[i] = el;
          }}
          visible={false}
        >
          <TBarHanger hanging={1} />
          <group
            position={[0, -dragliftRideHeight("bygel", "npc") + 0.2, 0]}
            scale={0.75 * NPC_SCALE_HUMAN}
          >
            <mesh position={[0, 0.9, 0]}>
              <capsuleGeometry args={[0.2, 0.5, 4, 6]} />
              <meshStandardMaterial
                color={i % 2 === 0 ? "#e85d4c" : "#3d8bfd"}
                roughness={0.75}
                flatShading
              />
            </mesh>
            <mesh position={[0, 1.35, 0]}>
              <sphereGeometry args={[0.18, 6, 6]} />
              <meshStandardMaterial color="#f2d0b0" flatShading />
            </mesh>
          </group>
        </group>
      ))}
    </group>
  );
}

/** Liberação do draglift reexportada de lib/lift. */
export { applyDragliftRelease } from "../lib/lift";
