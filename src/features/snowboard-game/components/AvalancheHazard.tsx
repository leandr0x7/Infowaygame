"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import {
  AVALANCHE,
  AVALANCHE_ACTIVE,
  AVALANCHE_EVENTS,
  type AvalancheEventDef,
  type AvalancheSide,
} from "../lib/avalanche";
import {
  sampleHeightFast,
  samplePisteCenterX,
  samplePisteHalfAt,
} from "../lib/heightmap";
import type { PhysicsRef } from "../useSnowboardPhysics";
import { useSnowboardState } from "../useSnowboardState";

type Phase = "idle" | "warn" | "slide" | "done";

type RuntimeEvent = AvalancheEventDef & {
  phase: Phase;
  age: number;
  hit: boolean;
};

type ParticleSlot = {
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
  life: number;
};

function makeRuntime(): RuntimeEvent[] {
  return AVALANCHE_EVENTS.map((e) => ({
    ...e,
    phase: "idle" as Phase,
    age: 0,
    hit: false,
  }));
}

function seedParticle(
  slot: ParticleSlot,
  side: AvalancheSide,
  progress: number
) {
  const along = (Math.random() - 0.5) * AVALANCHE.bandDepth;
  const fromWall = 10 + Math.random() * 16;
  const inward = progress * (18 + Math.random() * 10);
  slot.x = side * (fromWall - inward) + (Math.random() - 0.5) * 3;
  slot.y = 4 + Math.random() * 10 + (1 - progress) * 6;
  slot.z = along - progress * 4;
  slot.vx = -side * (6 + Math.random() * 8);
  slot.vy = -(3 + Math.random() * 7);
  slot.vz = (Math.random() - 0.5) * 4;
  slot.life = 0.6 + Math.random() * 1.4;
}

/**
 * Avalanche jogável: aviso → neve caindo da parede → hit se ficar na faixa.
 * Escape: desviar para o lado oposto à origem.
 */
export function AvalancheHazard({
  physicsRef,
  playing,
}: {
  physicsRef: PhysicsRef;
  playing: boolean;
}) {
  const events = useRef(makeRuntime());
  const pointsRef = useRef<THREE.Points>(null!);
  const clumpsRef = useRef<(THREE.Mesh | null)[]>([]);
  const groupRef = useRef<THREE.Group>(null!);
  const hitCooldown = useRef(0);
  const lastBanner = useRef<string | null>(null);
  const applyHit = useSnowboardState((s) => s.applyHit);
  const setHazardBanner = useSnowboardState((s) => s.setHazardBanner);

  const count = AVALANCHE.particleCount;
  const particles = useMemo(() => {
    const slots: ParticleSlot[] = Array.from({ length: count }, () => ({
      x: 0,
      y: -8,
      z: 0,
      vx: 0,
      vy: 0,
      vz: 0,
      life: 0,
    }));
    const pos = new Float32Array(count * 3);
    return { slots, pos };
  }, [count]);

  const clumpCount = AVALANCHE.clumpCount;

  useFrame((_, delta) => {
    if (!AVALANCHE_ACTIVE || !groupRef.current) return;
    const dt = Math.min(delta, 0.05);
    hitCooldown.current = Math.max(0, hitCooldown.current - dt);

    if (!playing) {
      groupRef.current.visible = false;
      for (const e of events.current) {
        e.phase = "idle";
        e.age = 0;
        e.hit = false;
      }
      if (lastBanner.current !== null) {
        lastBanner.current = null;
        setHazardBanner(null);
      }
      return;
    }

    const p = physicsRef.current;
    const playerScroll = p.worldScroll;
    let active: RuntimeEvent | null = null;
    let anyWarn = false;

    for (const e of events.current) {
      const dist = e.triggerScroll - playerScroll;

      if (e.phase === "idle") {
        if (dist < AVALANCHE.warnLead && dist > -AVALANCHE.bandDepth * 0.35) {
          e.phase = "warn";
          e.age = 0;
        }
      }

      if (e.phase === "warn") {
        e.age += dt;
        anyWarn = true;
        if (dist <= 4 || e.age > 2.2) {
          e.phase = "slide";
          e.age = 0;
          for (const slot of particles.slots) {
            seedParticle(slot, e.side, Math.random() * 0.25);
          }
        }
      }

      if (e.phase === "slide") {
        e.age += dt;
        active = e;
        if (e.age >= AVALANCHE.slideSec) {
          e.phase = "done";
        }
      }
    }

    const nextBanner = active
      ? "AVALANCHE!"
      : anyWarn
        ? "⚠ Neve caindo — desvie!"
        : null;
    if (nextBanner !== lastBanner.current) {
      lastBanner.current = nextBanner;
      setHazardBanner(nextBanner);
    }

    if (!active) {
      groupRef.current.visible = false;
      if (pointsRef.current) pointsRef.current.visible = false;
      return;
    }

    groupRef.current.visible = true;
    const progress = Math.min(1, active.age / AVALANCHE.slideSec);
    const cx = samplePisteCenterX(active.triggerScroll);
    const half = samplePisteHalfAt(active.triggerScroll);
    const y0 = sampleHeightFast(cx, active.triggerScroll);
    const zCenter = -(active.triggerScroll - playerScroll);

    groupRef.current.position.set(cx, y0, zCenter);

    // Camera rumble
    p.shakeBoost = Math.max(
      p.shakeBoost,
      0.25 + progress * 0.55 * (1 - Math.abs(progress - 0.45) * 1.2)
    );

    // Particles
    const attr = pointsRef.current?.geometry.attributes
      .position as THREE.BufferAttribute | undefined;
    if (pointsRef.current && attr) {
      pointsRef.current.visible = true;
      for (let i = 0; i < count; i++) {
        const slot = particles.slots[i]!;
        slot.life -= dt;
        if (slot.life <= 0 || slot.y < -1) {
          seedParticle(slot, active.side, progress * 0.85 + Math.random() * 0.15);
        }
        slot.x += slot.vx * dt;
        slot.y += slot.vy * dt;
        slot.z += slot.vz * dt;
        slot.vy -= 9 * dt;
        attr.setXYZ(i, slot.x, slot.y, slot.z);
      }
      attr.needsUpdate = true;
    }

    // Clumps (low-poly snow blobs)
    for (let i = 0; i < clumpCount; i++) {
      const mesh = clumpsRef.current[i];
      if (!mesh) continue;
      const t = (i / clumpCount + progress * 1.4) % 1;
      const inward = t * (half * 1.6 + 8);
      mesh.position.set(
        active.side * (14 - inward) + Math.sin(i * 2.1 + active.age * 3) * 1.2,
        1.2 + (1 - t) * 7 + Math.sin(active.age * 5 + i) * 0.4,
        (i - clumpCount * 0.5) * 2.2 - progress * 3
      );
      const s = 0.7 + (i % 3) * 0.35;
      mesh.scale.setScalar(s * (0.85 + progress * 0.4));
      mesh.rotation.x += dt * (1.2 + i * 0.2);
      mesh.rotation.z += dt * active.side * 1.5;
      mesh.visible = t < 0.95;
    }

    // Collision
    const inBand =
      Math.abs(playerScroll - active.triggerScroll) < AVALANCHE.bandDepth * 0.55;
    const dx = p.playerX - cx;
    const escaped =
      Math.sign(dx) === -active.side &&
      Math.abs(dx) > half * AVALANCHE.escapeHalf;

    if (
      inBand &&
      !escaped &&
      !active.hit &&
      hitCooldown.current <= 0 &&
      Math.abs(dx) < AVALANCHE.hitHalfWidth &&
      progress > 0.18 &&
      progress < 0.88
    ) {
      active.hit = true;
      hitCooldown.current = AVALANCHE.cooldownSec;
      p.speed = Math.max(2, p.speed - AVALANCHE.speedPenalty);
      p.flow = Math.max(0, p.flow - AVALANCHE.flowPenalty);
      p.trickLabel = "Avalanche!";
      p.shakeBoost = Math.max(p.shakeBoost, 0.85);
      applyHit(AVALANCHE.timePenalty);
      // empurrão para fora da frente
      p.playerX += -active.side * 1.4;
    }
  });

  if (!AVALANCHE_ACTIVE) return null;

  return (
    <group ref={groupRef} visible={false}>
      <points ref={pointsRef} visible={false} frustumCulled={false}>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[particles.pos, 3]} />
        </bufferGeometry>
        <pointsMaterial
          color="#eef6ff"
          size={0.22}
          transparent
          opacity={0.72}
          depthWrite={false}
          sizeAttenuation
        />
      </points>
      {Array.from({ length: clumpCount }, (_, i) => (
        <mesh
          key={`av-clump-${i}`}
          ref={(el) => {
            clumpsRef.current[i] = el;
          }}
          visible={false}
          castShadow={false}
        >
          <dodecahedronGeometry args={[0.55, 0]} />
          <meshStandardMaterial
            color={i % 2 === 0 ? "#f1f5f9" : "#dbe7f2"}
            roughness={0.96}
            flatShading
          />
        </mesh>
      ))}
    </group>
  );
}
