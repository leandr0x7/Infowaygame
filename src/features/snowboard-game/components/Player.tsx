"use client";

import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { ContactShadows } from "@react-three/drei";
import type { Group, Points } from "three";
import * as THREE from "three";
import { useSelectedBoard, useSelectedCharacter } from "../useSnowboardLoadout";
import type { PhysicsRef } from "../useSnowboardPhysics";
import { useCastShadows } from "../useShadowQuality";
import { SnowboardBoard } from "./SnowboardBoard";
import { SnowboardCharacter } from "./SnowboardCharacter";
import { SnowSpray } from "./SnowSpray";

interface PlayerProps {
  preview?: boolean;
  physicsRef?: PhysicsRef;
  playing?: boolean;
}

function JumpBurst({ physicsRef }: { physicsRef: PhysicsRef }) {
  const points = useRef<Points>(null!);
  const life = useRef(0);
  const count = 36;
  const positions = useRef(new Float32Array(count * 3));

  useFrame((_, delta) => {
    const p = physicsRef.current;
    if (p.justJumped) {
      life.current = 0.45;
      for (let i = 0; i < count; i++) {
        positions.current[i * 3] = (Math.random() - 0.5) * 0.6;
        positions.current[i * 3 + 1] = Math.random() * 0.3;
        positions.current[i * 3 + 2] = (Math.random() - 0.5) * 0.6;
      }
    }
    if (life.current <= 0) {
      if (points.current) points.current.visible = false;
      return;
    }
    life.current -= delta;
    if (!points.current) return;
    points.current.visible = true;
    const attr = points.current.geometry.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < count; i++) {
      positions.current[i * 3]! *= 1.02;
      positions.current[i * 3 + 1]! += delta * 2.5;
      positions.current[i * 3 + 2]! *= 1.02;
      attr.setXYZ(
        i,
        positions.current[i * 3]!,
        positions.current[i * 3 + 1]!,
        positions.current[i * 3 + 2]!
      );
    }
    attr.needsUpdate = true;
  });

  return (
    <points ref={points} visible={false}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          args={[positions.current, 3]}
        />
      </bufferGeometry>
      <pointsMaterial
        color="#ffffff"
        size={0.18}
        transparent
        opacity={0.85}
        depthWrite={false}
        sizeAttenuation
      />
    </points>
  );
}

function GrindSparks({ physicsRef }: { physicsRef: PhysicsRef }) {
  const points = useRef<Points>(null!);
  const count = 24;
  const positions = useRef(new Float32Array(count * 3));

  useFrame((_, delta) => {
    if (!points.current) return;
    const p = physicsRef.current;
    if (!p.grinding) {
      points.current.visible = false;
      return;
    }
    points.current.visible = true;
    const attr = points.current.geometry.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < count; i++) {
      let x = attr.getX(i) + (Math.random() - 0.5) * delta * 8;
      let y = attr.getY(i) + Math.random() * delta * 4;
      let z = attr.getZ(i) + delta * (2 + Math.random() * 4);
      if (y > 0.9 || z > 1.8 || Math.random() < 0.08) {
        x = (Math.random() - 0.5) * 0.4;
        y = 0;
        z = 0.1 + Math.random() * 0.3;
      }
      attr.setXYZ(i, x, y, z);
    }
    attr.needsUpdate = true;
  });

  return (
    <points ref={points} position={[0, 0.1, 0.4]} visible={false}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions.current, 3]} />
      </bufferGeometry>
      <pointsMaterial
        color="#fbbf24"
        size={0.1}
        transparent
        opacity={0.9}
        depthWrite={false}
        sizeAttenuation
      />
    </points>
  );
}

function AirAura({ physicsRef }: { physicsRef: PhysicsRef }) {
  const mesh = useRef<THREE.Mesh>(null!);

  useFrame((_, delta) => {
    if (!mesh.current) return;
    const p = physicsRef.current;
    const on = p.airborne && p.airHeight > 0.35;
    mesh.current.visible = on;
    if (!on) return;
    const s = 1.05 + Math.min(0.35, p.airHeight * 0.08);
    mesh.current.scale.setScalar(s);
    mesh.current.rotation.y += delta * 1.4;
    const mat = mesh.current.material as THREE.MeshStandardMaterial;
    mat.opacity = 0.16 + Math.min(0.14, p.airHeight * 0.03);
  });

  return (
    <mesh ref={mesh} visible={false} position={[0, 0.7, 0]}>
      <sphereGeometry args={[1.05, 10, 8]} />
      <meshStandardMaterial
        color="#7dd3fc"
        transparent
        opacity={0.2}
        roughness={0.35}
        metalness={0.05}
        depthWrite={false}
      />
    </mesh>
  );
}

/**
 * root (superfície) → align (normal+yaw)
 *   → board (cola na neve, sem compressão)
 *   → body (só o boneco: lean/tuck/flip)
 */
export function Player({
  preview = false,
  physicsRef,
  playing = false,
}: PlayerProps) {
  const rootRef = useRef<Group>(null!);
  const alignRef = useRef<Group>(null!);
  const bodyRef = useRef<Group>(null!);
  const torsoRef = useRef<Group>(null!);
  const boardRef = useRef<Group>(null!);
  const character = useSelectedCharacter();
  const board = useSelectedBoard();
  const qualityShadows = useCastShadows();
  const sway = useRef(0);
  const wasPlaying = useRef(false);

  const up = useRef(new THREE.Vector3(0, 1, 0));
  const forwardHint = useRef(new THREE.Vector3(0, 0, -1));
  const right = useRef(new THREE.Vector3(1, 0, 0));
  const forward = useRef(new THREE.Vector3(0, 0, -1));
  const mat = useRef(new THREE.Matrix4());
  const targetQuat = useRef(new THREE.Quaternion());
  const leanQuat = useRef(new THREE.Quaternion());
  const torsoQuat = useRef(new THREE.Quaternion());
  const euler = useRef(new THREE.Euler());
  const poseDriveRef = useRef({
    airborne: false,
    airHeight: 0,
    lean: 0,
    slip: 0,
    brake: 0,
    grinding: false,
    justJumped: false,
    compression: 0,
  });

  useFrame((_, delta) => {
    if (!rootRef.current) return;
    const dt = Math.min(delta, 0.05);

    if (preview) {
      rootRef.current.rotation.y += dt * 0.8;
      return;
    }

    if (!physicsRef || !alignRef.current || !bodyRef.current) return;
    const p = physicsRef.current;
    poseDriveRef.current = {
      airborne: p.airborne,
      airHeight: p.airHeight,
      lean: p.lean,
      slip: p.slip,
      brake: p.brake,
      grinding: p.grinding,
      justJumped: p.justJumped,
      compression: p.compression,
    };

    rootRef.current.position.x = p.playerX;
    rootRef.current.position.y = p.playerY;
    // Avança na montanha (mapa estático) — descida em −Z
    rootRef.current.position.z = -p.worldScroll;
    rootRef.current.rotation.set(0, 0, 0);

    up.current.set(p.normalX, p.normalY, p.normalZ).normalize();
    const yaw = p.yaw + p.spin;
    // yaw=0 → nariz da prancha aponta para a descida (−Z)
    forwardHint.current.set(Math.sin(yaw), 0, -Math.cos(yaw));
    const dot = forwardHint.current.dot(up.current);
    forwardHint.current.addScaledVector(up.current, -dot);
    if (forwardHint.current.lengthSq() < 1e-6) {
      forwardHint.current.set(0, 0, -1);
    } else {
      forwardHint.current.normalize();
    }
    right.current.crossVectors(up.current, forwardHint.current).normalize();
    forward.current.crossVectors(right.current, up.current).normalize();
    mat.current.makeBasis(right.current, up.current, forward.current);
    targetQuat.current.setFromRotationMatrix(mat.current);

    // Largada / idle / 1º frame de play: alinha na hora
    if (!playing || !wasPlaying.current) {
      alignRef.current.quaternion.copy(targetQuat.current);
      if (boardRef.current) {
        boardRef.current.position.set(0, 0, 0);
        boardRef.current.rotation.set(0, 0, 0);
      }
      bodyRef.current.quaternion.identity();
      bodyRef.current.scale.set(1, 1, 1);
      bodyRef.current.position.set(0, 0, 0);
      if (torsoRef.current) {
        torsoRef.current.quaternion.identity();
        torsoRef.current.position.set(0, 0.42, 0);
      }
      wasPlaying.current = playing;
      if (!playing) return;
    }
    wasPlaying.current = playing;

    const alignSpeed = p.airborne ? 5 : 22;
    alignRef.current.quaternion.slerp(
      targetQuat.current,
      1 - Math.exp(-alignSpeed * dt)
    );

    // Quadril (body) + coluna (torso): carve, não poste reto
    sway.current += dt * (1.8 + p.speed * 0.08);
    const idleSway = Math.sin(sway.current) * 0.02 * (p.airborne ? 0.2 : 1);
    const hipRoll =
      (p.airborne ? p.cork * 0.45 : p.lean * 0.85) +
      (!p.airborne ? idleSway : 0);
    const torsoRoll = p.airborne
      ? p.cork * 0.55
      : p.lean * 1.35 + idleSway * 0.4;
    // Ombros contra o yaw da prancha (GMA)
    const torsoYaw = p.airborne ? 0 : -p.yaw * 0.55;
    const pitch =
      (p.airborne ? p.flip : p.pitch * 0.65) +
      (!p.airborne ? p.flip * 0.2 : 0);

    euler.current.set(pitch * 0.55, torsoYaw || 0, hipRoll, "XYZ");
    leanQuat.current.setFromEuler(euler.current);
    const bodyBlend = p.airborne ? 18 : 11;
    bodyRef.current.quaternion.slerp(
      leanQuat.current,
      1 - Math.exp(-bodyBlend * dt)
    );

    if (torsoRef.current) {
      euler.current.set(pitch * 0.45, p.airborne ? 0 : torsoYaw * 0.6 - p.lean * 0.1, torsoRoll, "XYZ");
      torsoQuat.current.setFromEuler(euler.current);
      torsoRef.current.quaternion.slerp(
        torsoQuat.current,
        1 - Math.exp(-bodyBlend * dt)
      );
      const inside = p.airborne ? 0 : -p.lean * 0.16;
      torsoRef.current.position.x +=
        (inside - torsoRef.current.position.x) * Math.min(1, 10 * dt);
      torsoRef.current.position.y = 0.42;
    }

    const crouch =
      (p.tuck && !p.airborne ? 0.1 : 0) +
      p.compression * 0.7 +
      (!p.airborne ? p.popCharge * 0.06 : 0);
    const sy = 1 - crouch * 0.4;
    bodyRef.current.scale.y += (sy - bodyRef.current.scale.y) * Math.min(1, 10 * dt);
    bodyRef.current.position.y = -(1 - bodyRef.current.scale.y) * 0.35;

    if (boardRef.current) {
      boardRef.current.position.set(0, 0, 0);
      const edge = p.grinding
        ? 0
        : -p.lean * 0.22 + p.brake * 0.28 * (p.yaw >= 0 ? 1 : -1);
      // boarder.braking.board_up_deg / edge_up via tip leve
      const tip = p.airborne ? 0 : -p.brake * 0.35;
      boardRef.current.rotation.x +=
        (tip - boardRef.current.rotation.x) * Math.min(1, 14 * dt);
      boardRef.current.rotation.z +=
        (edge - boardRef.current.rotation.z) * Math.min(1, 12 * dt);
      boardRef.current.scale.set(1, 1, 1);
    }
  });

  const startY =
    !preview && physicsRef ? physicsRef.current.playerY : preview ? 0 : 0.28;

  return (
    <group ref={rootRef} position={[0, startY, 0]}>
      <group ref={alignRef}>
        <group ref={boardRef}>
          <SnowboardBoard board={board} />
        </group>
        <group ref={bodyRef}>
          <group ref={torsoRef} position={[0, 0.42, 0]}>
            <group position={[0, -0.42, 0]}>
              <SnowboardCharacter character={character} poseRef={poseDriveRef} />
            </group>
          </group>
        </group>
      </group>
      {!preview && playing && physicsRef && (
        <>
          <SnowSpray physicsRef={physicsRef} />
          <JumpBurst physicsRef={physicsRef} />
          <GrindSparks physicsRef={physicsRef} />
          <AirAura physicsRef={physicsRef} />
          {qualityShadows ? null : (
            <ContactShadows
              position={[0, 0.02, 0]}
              opacity={0.32}
              scale={5.5}
              blur={2.2}
              far={3.5}
              color="#4b6b88"
            />
          )}
        </>
      )}
    </group>
  );
}
