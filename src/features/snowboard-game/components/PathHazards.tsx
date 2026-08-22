"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import {
  RUN_FINISH_SCROLL,
  SCENERY_LIGHT,
  START_SCROLL,
} from "../constants";
import {
  PATH_HAZARDS,
  type PathHazardKind,
} from "../lib/ingameElements";
import {
  sampleHeightFast,
  samplePisteCenterX,
  samplePisteHalfAt,
} from "../lib/heightmap";
import type { PhysicsRef } from "../useSnowboardPhysics";
import { useSnowboardState } from "../useSnowboardState";
import { useCastShadows } from "../useShadowQuality";

type Hazard = {
  kind: PathHazardKind;
  scroll: number;
  side: number;
  hit: boolean;
};

function RockMesh() {
  return (
    <mesh castShadow>
      <dodecahedronGeometry args={[0.85, 0]} />
      <meshStandardMaterial color="#6b7280" roughness={0.95} flatShading />
    </mesh>
  );
}

function FenceMesh() {
  return (
    <group>
      <mesh position={[-0.9, 0.55, 0]}>
        <boxGeometry args={[0.12, 1.1, 0.12]} />
        <meshStandardMaterial color="#78716c" flatShading />
      </mesh>
      <mesh position={[0.9, 0.55, 0]}>
        <boxGeometry args={[0.12, 1.1, 0.12]} />
        <meshStandardMaterial color="#78716c" flatShading />
      </mesh>
      <mesh position={[0, 0.85, 0]}>
        <boxGeometry args={[2.0, 0.1, 0.08]} />
        <meshStandardMaterial color="#a8a29e" flatShading />
      </mesh>
      <mesh position={[0, 0.45, 0]}>
        <boxGeometry args={[2.0, 0.1, 0.08]} />
        <meshStandardMaterial color="#a8a29e" flatShading />
      </mesh>
    </group>
  );
}

function BannerMesh() {
  return (
    <group>
      <mesh position={[-1.4, 1.1, 0]}>
        <cylinderGeometry args={[0.06, 0.08, 2.2, 5]} />
        <meshStandardMaterial color="#57534e" flatShading />
      </mesh>
      <mesh position={[1.4, 1.1, 0]}>
        <cylinderGeometry args={[0.06, 0.08, 2.2, 5]} />
        <meshStandardMaterial color="#57534e" flatShading />
      </mesh>
      <mesh position={[0, 1.85, 0]}>
        <boxGeometry args={[2.7, 0.7, 0.06]} />
        <meshStandardMaterial color="#ef4444" roughness={0.7} flatShading />
      </mesh>
    </group>
  );
}

function SnowbankMesh() {
  return (
    <mesh castShadow>
      <sphereGeometry args={[1.15, 7, 5]} />
      <meshStandardMaterial color="#e8eef5" roughness={0.98} flatShading />
    </mesh>
  );
}

function HazardVisual({ kind }: { kind: PathHazardKind }) {
  switch (kind) {
    case "rock":
      return <RockMesh />;
    case "fence":
      return <FenceMesh />;
    case "banner":
      return <BannerMesh />;
    default:
      return <SnowbankMesh />;
  }
}

function makeHazards(): Hazard[] {
  const list: Hazard[] = [];
  const step = SCENERY_LIGHT ? PATH_HAZARDS.spacing * 1.45 : PATH_HAZARDS.spacing;
  let i = 0;
  for (
    let scroll = START_SCROLL + 55;
    scroll < RUN_FINISH_SCROLL - 40;
    scroll += step
  ) {
    const kind = PATH_HAZARDS.types[i % PATH_HAZARDS.types.length]!;
    // alterna bordas; banners mais no centro da faixa
    const side =
      kind === "banner"
        ? ((i % 3) - 1) * 0.35
        : (i % 2 === 0 ? -1 : 1) * (0.72 + (i % 4) * 0.05);
    list.push({ kind, scroll, side, hit: false });
    i++;
  }
  return list;
}

/**
 * Obstáculos fixos no caminho (rochas, cercas, banners, bancos de neve).
 * Colisão: reduz velocidade + fluxo (ingame_elements / path hazards).
 */
export function PathHazards({
  physicsRef,
  playing,
}: {
  physicsRef: PhysicsRef;
  playing: boolean;
}) {
  const cast = useCastShadows();
  const hazards = useRef(makeHazards());
  const meshes = useRef<(THREE.Group | null)[]>([]);
  const cooldown = useRef(0);
  const applyHit = useSnowboardState((s) => s.applyHit);

  const layout = useMemo(() => hazards.current, []);

  useFrame((_, delta) => {
    if (!playing) return;
    const dt = Math.min(delta, 0.05);
    cooldown.current = Math.max(0, cooldown.current - dt);

    const p = physicsRef.current;
    const playerScroll = p.worldScroll;

    for (let i = 0; i < layout.length; i++) {
      const h = layout[i]!;
      const mesh = meshes.current[i];
      if (!mesh) continue;

      const half = samplePisteHalfAt(h.scroll);
      const cx = samplePisteCenterX(h.scroll);
      const x = cx + h.side * half;
      const y = sampleHeightFast(x, h.scroll);
      const z = -(h.scroll - playerScroll);
      const near = z < 85 && z > -25;
      mesh.visible = near;
      if (!near) continue;

      mesh.position.set(x, y, z);
      if (h.kind === "banner") {
        mesh.rotation.y = Math.sin(h.scroll * 0.02) * 0.05;
      }

      // Colisão
      if (
        cooldown.current <= 0 &&
        !h.hit &&
        Math.abs(playerScroll - h.scroll) < 2.2 &&
        Math.abs(p.playerX - x) < PATH_HAZARDS.hitRadius * (h.kind === "banner" ? 1.35 : 1)
      ) {
        h.hit = true;
        cooldown.current = 0.85;
        p.speed = Math.max(1.5, p.speed - PATH_HAZARDS.speedPenalty);
        p.flow = Math.max(0, p.flow - PATH_HAZARDS.flowPenalty);
        p.trickLabel = h.kind === "banner" ? "Gate!" : "Hit!";
        applyHit(1.5);
        // leve empurrão lateral
        p.playerX += Math.sign(p.playerX - x || 1) * 0.8;
      }

      // Reset hit quando longe (permite reencontrar no recycle mental)
      if (h.hit && Math.abs(playerScroll - h.scroll) > 12) {
        h.hit = false;
      }
    }
  });

  return (
    <group>
      {layout.map((h, i) => (
        <group
          key={`hz-${h.kind}-${i}`}
          ref={(el) => {
            meshes.current[i] = el;
          }}
          visible={false}
        >
          <HazardVisual kind={h.kind} />
          {cast && h.kind === "rock" ? (
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 0]} receiveShadow>
              <circleGeometry args={[0.7, 8]} />
              <meshStandardMaterial color="#000" transparent opacity={0.12} />
            </mesh>
          ) : null}
        </group>
      ))}
    </group>
  );
}
