"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { DESCENT_ONLY, MAX_SPEED, SNOW_SPRAY_MUL, VFX_SPRAY_ICE, VFX_SPRAY_POWDER, VFX_SPRAY_SPAWN_CAP, VFX_TRACK_EDGE_CLUMPS, type SnowType } from "../constants";
import {
  PARTICLE_WORLD_SCALE,
  POWDERBLOW_ALPHA,
  POWDERBLOW_SCALE_START,
  POWDERBLOW_SCALE_STOP,
  POWDERBLOW_SPEED,
  TRAIL_ALPHA,
  TRAIL_ALPHA_COLOR,
  TRAIL_ANIMATION_SPEED,
  TRAIL_BRAKE_MIN_VEL_RATE,
  TRAIL_BRAKE_VEL_SCALE_A,
  TRAIL_BRAKE_VEL_SCALE_B,
  TRAIL_EMIT_DIST,
  TRAIL_EMIT_SIZE,
  TRAIL_EMIT_VEL,
  TRAIL_ENABLED_BREAKING,
  TRAIL_ENABLED_LANDED,
  TRAIL_LAND_VEL_SCALE_A,
  TRAIL_LAND_VEL_SCALE_B,
  TRAIL_MAX_SIZE,
  TRAIL_ORIGINAL_SIZE,
  TRAIL_TURN_POWER,
  TRAIL_TURBULENCE,
  TRAIL_VEL_POWER,
  remapClamp,
} from "../lib/particles";
import type { PhysicsRef } from "../useSnowboardPhysics";
import { softDot } from "../lib/softDot";

type SprayParticle = {
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
  life: number;
  maxLife: number;
  size: number;
};

/**
 * Spray de neve — nasce no contato board↔chão e sobe (Etapa 17).
 * Volume ∝ speed × carve × snowType.
 */
function spawnParticle(
  out: SprayParticle,
  p: {
    yaw: number;
    spray: number;
    spraySide: number;
    brake: number;
    speed: number;
    lean: number;
    steer: number;
    snowType: string;
  },
  ice: boolean,
  speed01: number,
  turnAmt: number,
  emitPower: number,
  landBoost: number
) {
  const fx = Math.sin(p.yaw);
  const fz = -Math.cos(p.yaw);
  const bx = -fx;
  const bz = -fz;
  const side = p.spraySide || 1;
  const sx = Math.cos(p.yaw) * side;
  const sz = Math.sin(p.yaw) * side;

  const powdery =
    p.snowType === "powder" || p.snowType === "off" || p.snowType === "slush";

  // Origem no chão sob a board (contato), depois lateral/traseira
  const back = TRAIL_EMIT_DIST * 0.55 + Math.random() * 0.14;
  const underBoard = Math.random() < 0.55;
  const lateral = underBoard
    ? (Math.random() - 0.5) * 0.42
    : (0.16 + Math.random() * 0.38) *
      (1 + turnAmt * 1.25 + p.brake * 0.55 + p.spray * 0.3) *
      side;

  out.x = underBoard
    ? bx * back * 0.35 + sx * Math.abs(lateral) * (Math.random() > 0.5 ? 1 : -1) * 0.5 +
      (Math.random() - 0.5) * 0.08
    : bx * back + sx * lateral + (Math.random() - 0.5) * 0.06;
  // Quase no chão — “sai do piso”
  out.y = 0.008 + Math.random() * 0.03;
  out.z = underBoard
    ? bz * back * 0.35 + sz * Math.abs(lateral) * 0.35 + (Math.random() - 0.5) * 0.08
    : bz * back + sz * lateral + (Math.random() - 0.5) * 0.06;

  const baseVel = TRAIL_EMIT_VEL * PARTICLE_WORLD_SCALE;
  const powderVel = POWDERBLOW_SPEED * PARTICLE_WORLD_SCALE * (powdery ? 0.12 : 0.07);
  const turnKick = 1 + turnAmt * TRAIL_TURN_POWER * 0.35;
  const brakeKick = TRAIL_ENABLED_BREAKING
    ? remapClamp(
        p.brake,
        0,
        1,
        TRAIL_BRAKE_VEL_SCALE_A,
        TRAIL_BRAKE_VEL_SCALE_B
      ) *
      PARTICLE_WORLD_SCALE *
      0.12 *
      p.brake
    : 0;
  const speedKick = baseVel * (0.35 + emitPower) + powderVel * emitPower;
  const throwMul = (ice ? 1.15 : powdery ? 1.2 : 1) * (1 + landBoost * 0.5);

  const turb = TRAIL_TURBULENCE * PARTICLE_WORLD_SCALE * 0.02;
  out.vx =
    (bx * speedKick + sx * (speedKick * 0.55 + brakeKick) * turnKick) *
      throwMul +
    (Math.random() - 0.5) * turb;
  // Lift do chão: carve/freio levantam mais
  const groundKick =
    (0.55 + Math.random() * 1.35) *
    (0.55 + emitPower + turnAmt * 1.15 + p.brake * 0.85 + (powdery ? 0.35 : 0)) *
    throwMul *
    (underBoard ? 1.35 : 1);
  out.vy = groundKick;
  out.vz =
    (bz * speedKick + sz * (speedKick * 0.55 + brakeKick) * turnKick) *
      throwMul +
    (Math.random() - 0.5) * turb;

  const sizeBase = remapClamp(
    speed01,
    TRAIL_EMIT_SIZE.in0,
    TRAIL_EMIT_SIZE.in1,
    TRAIL_EMIT_SIZE.out0,
    TRAIL_EMIT_SIZE.out1
  );
  out.size = Math.min(
    TRAIL_MAX_SIZE * PARTICLE_WORLD_SCALE,
    (TRAIL_ORIGINAL_SIZE * 0.45 + sizeBase) *
      (POWDERBLOW_SCALE_START +
        (POWDERBLOW_SCALE_STOP - POWDERBLOW_SCALE_START) * Math.random()) *
      (ice ? 1.1 : powdery ? 1.35 : 1) *
      (1 + turnAmt * 0.28)
  );

  out.maxLife =
    (ice ? 0.5 : powdery ? 0.55 : 0.4) +
    Math.random() * 0.28 +
    p.brake * 0.12 +
    turnAmt * 0.1;
  out.life = out.maxLife;
}

export function SnowSpray({ physicsRef }: { physicsRef: PhysicsRef }) {
  const powderRef = useRef<THREE.Points>(null!);
  const iceRef = useRef<THREE.InstancedMesh>(null!);
  const dummy = useMemo(() => new THREE.Object3D(), []);
  const sizesAttr = useMemo(() => {
    const arr = new Float32Array(VFX_SPRAY_POWDER);
    arr.fill(TRAIL_ORIGINAL_SIZE * PARTICLE_WORLD_SCALE);
    return arr;
  }, []);

  const powder = useMemo(() => {
    const list: SprayParticle[] = Array.from(
      { length: VFX_SPRAY_POWDER },
      () => ({
        x: 0,
        y: -4,
        z: 0,
        vx: 0,
        vy: 0,
        vz: 0,
        life: 0,
        maxLife: 0.4,
        size: TRAIL_ORIGINAL_SIZE * PARTICLE_WORLD_SCALE,
      })
    );
    const positions = new Float32Array(VFX_SPRAY_POWDER * 3);
    for (let i = 0; i < VFX_SPRAY_POWDER; i++) positions[i * 3 + 1] = -4;
    return { list, positions };
  }, []);

  const ice = useMemo(() => {
    return Array.from({ length: VFX_SPRAY_ICE }, () => ({
      x: 0,
      y: -4,
      z: 0,
      vx: 0,
      vy: 0,
      vz: 0,
      life: 0,
      maxLife: 0.5,
      size: TRAIL_ORIGINAL_SIZE * PARTICLE_WORLD_SCALE,
    })) as SprayParticle[];
  }, []);

  /** Blocos de neve arrancados pela borda: voam, caem e ficam para trás */
  const clumps = useMemo(() => {
    return Array.from({ length: VFX_TRACK_EDGE_CLUMPS }, () => ({
      x: 0,
      y: -4,
      z: 0,
      vx: 0,
      vy: 0,
      vz: 0,
      life: 0,
      maxLife: 1.2,
      size: 0.08,
      side: 1 as -1 | 1,
    }));
  }, []);
  const clumpRef = useRef<THREE.InstancedMesh>(null!);
  const clumpAcc = useRef(0);
  /** Último ponto do rider: blocos ficam no mundo, não grudados nele */
  const clumpAnchor = useRef<{ x: number; y: number; z: number } | null>(null);

  const spawnAcc = useRef(0);
  const landPulse = useRef(0);
  const wasAirborne = useRef(false);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    const p = physicsRef.current;
    const speed01 = Math.min(1, p.speed / MAX_SPEED);
    const onSnow = true; // off-piste também joga pó (Etapa 20)
    const moving =
      !p.airborne && !p.grinding && onSnow && Math.abs(p.speed) > 0.4;

    if (TRAIL_ENABLED_LANDED && wasAirborne.current && p.justLanded) {
      landPulse.current = Math.max(
        landPulse.current,
        remapClamp(
          speed01,
          0,
          1,
          TRAIL_LAND_VEL_SCALE_A,
          TRAIL_LAND_VEL_SCALE_B
        )
      );
    }
    wasAirborne.current = p.airborne;
    landPulse.current = Math.max(0, landPulse.current - dt * 2.2);

    const emitPower = remapClamp(
      speed01,
      TRAIL_VEL_POWER.in0,
      TRAIL_VEL_POWER.in1,
      TRAIL_VEL_POWER.out0,
      TRAIL_VEL_POWER.out1
    );
    const turnAmt = Math.min(
      1,
      Math.abs(p.steer) * 0.55 +
        Math.abs(p.lean) * 0.85 +
        Math.abs(p.yawVel) * 0.25 +
        p.spray * 0.55
    );

    const turnEmit = 1 + turnAmt * Math.min(2.6, TRAIL_TURN_POWER * 0.34);
    const brakeEmit =
      TRAIL_ENABLED_BREAKING &&
      p.brake > 0.15 &&
      speed01 >= TRAIL_BRAKE_MIN_VEL_RATE
        ? 1 + p.brake * 1.4
        : 1;
    const snowMul =
      SNOW_SPRAY_MUL[(p.snowType as SnowType) || "packed"] ?? 1;
    // Volume visual: powder/off joga mais pó; gelo menos partículas (mais chunks)
    const typeVisual =
      p.snowType === "powder" || p.snowType === "off"
        ? 1.55
        : p.snowType === "slush"
          ? 1.25
          : p.snowType === "ice" || p.snowType === "piste_fast"
            ? 0.65
            : 1;
    const glideEmit = moving ? 1.2 : 1;
    /** Carve forte → mais spray nas bermas do sulco */
    const carveEdge =
      moving && turnAmt > 0.22
        ? 1 + (turnAmt - 0.22) * 2.8 + p.slip * 1.05
        : 1;
    // taxa ∝ speed × carve × snowType
    const powderRate = moving
      ? Math.min(
          DESCENT_ONLY ? 64 : 120,
          (22 + emitPower * 38 + landPulse.current * 24 + p.spray * 12) *
            turnEmit *
            brakeEmit *
            glideEmit *
            carveEdge *
            snowMul *
            typeVisual *
            (0.55 + speed01 * 0.9)
        )
      : landPulse.current > 0.05
        ? 32 * landPulse.current
        : 0;

    spawnAcc.current += dt * powderRate;
    const spawnCap = VFX_SPRAY_SPAWN_CAP;
    const powderSpawn = Math.min(spawnCap, Math.floor(spawnAcc.current));
    spawnAcc.current -= powderSpawn;

    const iceOn =
      moving &&
      (p.brake > 0.12 ||
        turnAmt > 0.18 ||
        p.spray > 0.28 ||
        p.snowType === "ice" ||
        p.snowType === "piste_fast" ||
        p.snowType === "packed");
    const iceSpawn = iceOn
      ? Math.min(
          6,
          1 +
            Math.floor(
              turnAmt * 2.1 +
                p.brake * 1.5 +
                speed01 +
                p.spray * 0.8 +
                p.slip * 1.2
            )
        )
      : landPulse.current > 0.2
        ? 1
        : 0;

    const step = (
      part: SprayParticle,
      iceChunk: boolean,
      budget: { n: number }
    ) => {
      if (part.life <= 0) {
        if ((moving || landPulse.current > 0.05) && budget.n > 0) {
          spawnParticle(
            part,
            p,
            iceChunk,
            speed01,
            turnAmt,
            emitPower,
            landPulse.current
          );
          budget.n -= 1;
        }
        return;
      }
      part.life -= dt;
      // Turbulência residual
      const tw =
        Math.sin(part.life * TRAIL_ANIMATION_SPEED + part.x * 4) *
        TRAIL_TURBULENCE *
        PARTICLE_WORLD_SCALE *
        0.0015;
      part.vy -= (iceChunk ? 16 : 12.5) * dt;
      part.vx *= Math.exp(-1.1 * dt);
      part.vz *= Math.exp(-1.1 * dt);
      part.x += (part.vx + tw) * dt;
      part.y += part.vy * dt;
      part.z += (part.vz - tw) * dt;
      // Cresce até max_size (powderblow scale)
      const grow =
        POWDERBLOW_SCALE_START +
        (POWDERBLOW_SCALE_STOP - POWDERBLOW_SCALE_START) *
          (1 - part.life / part.maxLife);
      part.size = Math.min(
        TRAIL_MAX_SIZE * PARTICLE_WORLD_SCALE * 0.55,
        part.size * (1 + grow * 0.015)
      );
      if (part.y < -0.05 || part.life <= 0) {
        part.life = 0;
        part.y = -4;
      }
    };

    if (powderRef.current) {
      const pos = powderRef.current.geometry.attributes
        .position as THREE.BufferAttribute;
      const sizeAttr = powderRef.current.geometry.attributes
        .size as THREE.BufferAttribute | undefined;
      const budget = { n: powderSpawn };
      let anyPowder = false;
      for (let i = 0; i < powder.list.length; i++) {
        const part = powder.list[i]!;
        step(part, false, budget);
        pos.setXYZ(i, part.x, part.y, part.z);
        sizesAttr[i] = part.life > 0 ? part.size : 0.001;
        if (part.life > 0) anyPowder = true;
      }
      pos.needsUpdate = true;
      if (sizeAttr) {
        sizeAttr.needsUpdate = true;
      }
      const mat = powderRef.current.material as THREE.PointsMaterial;
      const sizeNow = remapClamp(
        speed01,
        TRAIL_EMIT_SIZE.in0,
        TRAIL_EMIT_SIZE.in1,
        TRAIL_EMIT_SIZE.out0,
        TRAIL_EMIT_SIZE.out1
      );
      mat.size =
        (TRAIL_ORIGINAL_SIZE * 0.5 + sizeNow) *
        (1 + turnAmt * 0.35) *
        PARTICLE_WORLD_SCALE *
        2.8;
      mat.opacity =
        TRAIL_ALPHA *
        (POWDERBLOW_ALPHA + TRAIL_ALPHA_COLOR) *
        (moving || anyPowder ? 0.85 + emitPower * 0.15 : 0.08);
      powderRef.current.visible = moving || anyPowder || landPulse.current > 0;
    }

    if (iceRef.current) {
      const budget = { n: iceSpawn };
      let any = false;
      for (let i = 0; i < ice.length; i++) {
        const part = ice[i]!;
        step(part, true, budget);
        if (part.life <= 0) {
          dummy.position.set(0, -8, 0);
          dummy.scale.setScalar(0.001);
        } else {
          any = true;
          const t = part.life / part.maxLife;
          dummy.position.set(part.x, part.y, part.z);
          dummy.rotation.set(
            part.life * TRAIL_ANIMATION_SPEED * 0.9,
            part.life * 6,
            part.vx
          );
          dummy.scale.setScalar(
            part.size * (0.55 + (1 - t) * 0.35) * (1 + turnAmt * 0.2)
          );
        }
        dummy.updateMatrix();
        iceRef.current.setMatrixAt(i, dummy.matrix);
      }
      iceRef.current.instanceMatrix.needsUpdate = true;
      iceRef.current.visible = any;
    }

    // Clumps nas bermas — carve/slip alto
    if (clumpRef.current) {
      const carveHard = moving && (turnAmt > 0.32 || p.slip > 0.25 || p.brake > 0.35);
      if (carveHard) {
        clumpAcc.current += dt * (4 + turnAmt * 10 + p.slip * 6);
      }
      let toSpawn = Math.min(3, Math.floor(clumpAcc.current));
      clumpAcc.current -= toSpawn;
      // Grupo segue o rider: desconta o deslocamento dele (blocos ficam no mundo)
      const anchor = clumpAnchor.current;
      const dX = anchor ? p.playerX - anchor.x : 0;
      const dY = anchor ? p.playerY - anchor.y : 0;
      const dZ = anchor ? -p.worldScroll - anchor.z : 0;
      clumpAnchor.current = { x: p.playerX, y: p.playerY, z: -p.worldScroll };
      const teleported = Math.abs(dX) + Math.abs(dZ) > 8;

      const fx = Math.sin(p.yaw);
      const fz = -Math.cos(p.yaw);
      let anyClump = false;
      for (let i = 0; i < clumps.length; i++) {
        const c = clumps[i]!;
        if (c.life <= 0 && toSpawn > 0 && carveHard) {
          const side = (Math.random() > 0.5 ? 1 : -1) as -1 | 1;
          const sx = Math.cos(p.yaw) * side;
          const sz = Math.sin(p.yaw) * side;
          const back = 0.15 + Math.random() * 0.35;
          const lat = 0.28 + turnAmt * 0.35 + Math.random() * 0.2;
          c.x = -fx * back + sx * lat;
          c.z = -fz * back + sz * lat;
          c.y = 0.05;
          // Arremessado para fora da curva, para cima e um pouco para trás
          const kick = 2.5 + turnAmt * 4 + p.slip * 3 + Math.random() * 2;
          c.vx = sx * kick - fx * (1 + Math.random() * 2);
          c.vz = sz * kick - fz * (1 + Math.random() * 2);
          c.vy = 2 + Math.random() * 3 + p.brake * 2;
          // Respingos: pedaços pequenos (o volume vem do pó)
          c.size = 0.35 + Math.random() * 0.35 + turnAmt * 0.15;
          c.maxLife = 0.7 + Math.random() * 0.5;
          c.life = c.maxLife;
          c.side = side;
          toSpawn -= 1;
        }
        if (c.life > 0 && teleported) c.life = 0;
        if (c.life > 0) {
          c.life -= dt;
          c.vy -= 14 * dt;
          c.x += c.vx * dt - dX;
          c.y = Math.max(-0.1, c.y + c.vy * dt - dY);
          c.z += c.vz * dt - dZ;
          anyClump = true;
          const t = c.life / c.maxLife;
          dummy.position.set(c.x, c.y, c.z);
          dummy.rotation.set(c.life * 6 * c.side, c.life * 4, c.life * 3);
          dummy.scale.setScalar(c.size * (0.7 + t * 0.4));
        } else {
          dummy.position.set(0, -8, 0);
          dummy.scale.setScalar(0.001);
        }
        dummy.updateMatrix();
        clumpRef.current.setMatrixAt(i, dummy.matrix);
      }
      clumpRef.current.instanceMatrix.needsUpdate = true;
      clumpRef.current.visible = anyClump;
    }
  });

  return (
    <group position={[0, 0.04, 0]}>
      <points ref={powderRef} visible={false} frustumCulled={false}>
        <bufferGeometry>
          <bufferAttribute
            attach="attributes-position"
            args={[powder.positions, 3]}
          />
          <bufferAttribute attach="attributes-size" args={[sizesAttr, 1]} />
        </bufferGeometry>
        <pointsMaterial
          color="#f4fbff"
          size={TRAIL_ORIGINAL_SIZE * 1.6}
          map={softDot()}
          transparent
          opacity={TRAIL_ALPHA * POWDERBLOW_ALPHA}
          depthWrite={false}
          sizeAttenuation
        />
      </points>
      <instancedMesh
        ref={iceRef}
        args={[undefined, undefined, VFX_SPRAY_ICE]}
        visible={false}
        frustumCulled={false}
      >
        <dodecahedronGeometry args={[0.16, 0]} />
        <meshStandardMaterial
          color="#d7eefc"
          roughness={0.35}
          metalness={0.08}
          flatShading
          transparent
          opacity={0.9}
        />
      </instancedMesh>
      <instancedMesh
        ref={clumpRef}
        args={[undefined, undefined, VFX_TRACK_EDGE_CLUMPS]}
        visible={false}
        frustumCulled={false}
      >
        {/* Torrões de neve arrancados pela borda */}
        <dodecahedronGeometry args={[0.3, 0]} />
        <meshStandardMaterial
          color="#eef6fc"
          roughness={0.92}
          metalness={0.02}
          flatShading
          transparent
          opacity={0.88}
          depthWrite={false}
        />
      </instancedMesh>
    </group>
  );
}
