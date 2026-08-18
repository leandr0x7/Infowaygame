"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import type { Group } from "three";
import * as THREE from "three";
import {
  CAM_FOV_AIR,
  CAM_FOV_BASE,
  CAM_FOV_SKID,
  CAM_FOV_SPEED,
  CAM_FOV_SPRING_C,
  CAM_FOV_SPRING_K,
  CAM_LOOK_SPRING_C,
  CAM_LOOK_SPRING_K,
  CAM_SPRING_C,
  CAM_SPRING_K,
  MAX_SPEED,
} from "../constants";
import { useSnowboardState } from "../useSnowboardState";
import type { PhysicsRef } from "../useSnowboardPhysics";

interface CameraRigProps {
  physicsRef: PhysicsRef;
  playing: boolean;
}

/**
 * Etapa 4 — câmera com mola (spring-damper) + FOV dinâmico.
 * Reage a velocidade, ar, skid, compressão de pouso e lean.
 */
export function CameraRig({ physicsRef, playing }: CameraRigProps) {
  const { camera } = useThree();
  const initialized = useRef(false);
  const cameraZoom = useSnowboardState((s) => s.cameraZoom);
  const nudgeCameraZoom = useSnowboardState((s) => s.nudgeCameraZoom);

  const pos = useRef(new THREE.Vector3());
  const vel = useRef(new THREE.Vector3());
  const look = useRef(new THREE.Vector3(0, 0.5, -8));
  const lookVel = useRef(new THREE.Vector3());
  const fov = useRef(CAM_FOV_BASE);
  const fovVel = useRef(0);
  const fovPunch = useRef(0);
  const wasAirborne = useRef(false);
  const roll = useRef(0);
  const rollVel = useRef(0);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "-" || e.key === "_") nudgeCameraZoom(0.12);
      if (e.key === "=" || e.key === "+") nudgeCameraZoom(-0.12);
    };
    const onWheel = (e: WheelEvent) => {
      if (!playing) return;
      nudgeCameraZoom(e.deltaY > 0 ? 0.08 : -0.08);
    };
    window.addEventListener("keydown", onKey);
    window.addEventListener("wheel", onWheel, { passive: true });
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("wheel", onWheel);
    };
  }, [nudgeCameraZoom, playing]);

  const wasPlaying = useRef(false);

  useFrame((_, delta) => {
    const p = physicsRef.current;
    // Sempre atrás do rider olhando a descida (−Z)
    const travelZ = -p.worldScroll;
    const dt = Math.min(delta, 0.05);
    const zoom = cameraZoom;

    // —— Alvo dinâmico ——
    const speed01 = playing ? Math.min(1, p.speed / MAX_SPEED) : 0;
    const airLift = playing && p.airborne ? 0.7 + p.airHeight * 0.15 : 0;
    const back =
      (7.2 + speed01 * 1.4 + (playing && p.airborne ? 1.3 : 0) + p.slip * 0.6) *
      zoom;
    const height =
      2.55 +
      zoom * 1.15 +
      airLift +
      (playing ? p.compression * 0.55 : 0) +
      speed01 * 0.35;

    const target = {
      x: p.playerX * 0.42 + (playing ? p.lean * 0.75 + p.yaw * 0.4 : 0),
      y: p.playerY + height,
      z: travelZ + back,
    };

    const lookTarget = {
      x:
        p.playerX * 0.55 +
        (playing ? p.lean * 1.1 + Math.sin(p.yaw) * 2 : 0),
      y:
        p.playerY +
        0.85 -
        (playing ? p.compression * 0.15 : 0) +
        (playing && p.airborne ? 0.35 : 0) -
        0.55,
      z: travelZ - (12 + zoom * 3.2 + speed01 * 2.5),
    };

    // Re-snap na largada / primeira frame
    if (!initialized.current || (playing && !wasPlaying.current)) {
      pos.current.set(target.x, target.y, target.z);
      look.current.set(lookTarget.x, lookTarget.y, lookTarget.z);
      vel.current.set(0, 0, 0);
      lookVel.current.set(0, 0, 0);
      camera.position.copy(pos.current);
      camera.lookAt(look.current.x, look.current.y, look.current.z);
      fov.current = CAM_FOV_BASE;
      initialized.current = true;
    }
    wasPlaying.current = playing;

    // Punch FOV: decolagem / aterrissagem / skid pico
    if (playing) {
      if (p.justJumped) fovPunch.current = Math.max(fovPunch.current, 7);
      if (p.justLanded) {
        const slam =
          p.landingGrade === "slam" ? 14 : p.landingGrade === "shaky" ? 8 : 4;
        fovPunch.current = Math.max(fovPunch.current, slam + p.compression * 8);
        vel.current.y -= 2.2 + p.compression * 6;
      } else if (wasAirborne.current && !p.airborne) {
        fovPunch.current = Math.max(fovPunch.current, 5 + p.compression * 10);
      }
      if (p.slip > 0.55) {
        fovPunch.current = Math.max(fovPunch.current, p.slip * CAM_FOV_SKID);
      }
    }
    wasAirborne.current = p.airborne;
    fovPunch.current = Math.max(0, fovPunch.current - dt * 14);

    // —— Spring posição ——
    const ax = CAM_SPRING_K * (target.x - pos.current.x) - CAM_SPRING_C * vel.current.x;
    const ay = CAM_SPRING_K * (target.y - pos.current.y) - CAM_SPRING_C * vel.current.y;
    const az = CAM_SPRING_K * (target.z - pos.current.z) - CAM_SPRING_C * vel.current.z;
    vel.current.x += ax * dt;
    vel.current.y += ay * dt;
    vel.current.z += az * dt;
    pos.current.x += vel.current.x * dt;
    pos.current.y += vel.current.y * dt;
    pos.current.z += vel.current.z * dt;
    camera.position.copy(pos.current);

    // —— Spring look-at ——
    const lx =
      CAM_LOOK_SPRING_K * (lookTarget.x - look.current.x) -
      CAM_LOOK_SPRING_C * lookVel.current.x;
    const ly =
      CAM_LOOK_SPRING_K * (lookTarget.y - look.current.y) -
      CAM_LOOK_SPRING_C * lookVel.current.y;
    const lz =
      CAM_LOOK_SPRING_K * (lookTarget.z - look.current.z) -
      CAM_LOOK_SPRING_C * lookVel.current.z;
    lookVel.current.x += lx * dt;
    lookVel.current.y += ly * dt;
    lookVel.current.z += lz * dt;
    look.current.x += lookVel.current.x * dt;
    look.current.y += lookVel.current.y * dt;
    look.current.z += lookVel.current.z * dt;
    camera.lookAt(look.current.x, look.current.y, look.current.z);

    // —— Roll com mola (carve) ——
    const rollTarget = playing ? p.lean * 0.14 + p.slip * p.steer * 0.06 : 0;
    const ra =
      CAM_SPRING_K * 0.7 * (rollTarget - roll.current) -
      CAM_SPRING_C * 0.85 * rollVel.current;
    rollVel.current += ra * dt;
    roll.current += rollVel.current * dt;
    camera.rotation.z = roll.current;

    // —— FOV dinâmico com mola ——
    if (camera instanceof THREE.PerspectiveCamera) {
      const fovTarget = playing
        ? CAM_FOV_BASE +
          speed01 * CAM_FOV_SPEED * MAX_SPEED * 0.35 +
          (p.airborne ? CAM_FOV_AIR : 0) +
          p.slip * CAM_FOV_SKID * 0.5 +
          fovPunch.current +
          (zoom - 1) * 7
        : 54;
      const fa =
        CAM_FOV_SPRING_K * (fovTarget - fov.current) -
        CAM_FOV_SPRING_C * fovVel.current;
      fovVel.current += fa * dt;
      fov.current += fovVel.current * dt;
      camera.fov = THREE.MathUtils.clamp(fov.current, 40, 78);
      camera.updateProjectionMatrix();
    }
  });

  return null;
}

export function WorldTravel({
  children,
}: {
  physicsRef?: PhysicsRef;
  playing?: boolean;
  children: ReactNode;
}) {
  /** Legado — mapa agora é estático; só passa children. */
  return <>{children}</>;
}

/** Horizonte de montanha — parallax lento (só fundo, não o mapa). */
export function ParallaxHorizon({
  physicsRef,
  playing,
}: {
  physicsRef: PhysicsRef;
  playing: boolean;
}) {
  const ref = useRef<Group>(null!);

  useFrame(() => {
    if (!ref.current) return;
    const scroll = physicsRef.current.worldScroll;
    // Horizonte bem à frente na descida (−Z), parallax suave
    ref.current.position.z = -scroll - 120;
    ref.current.position.x = physicsRef.current.playerX * 0.06;
    ref.current.position.y = physicsRef.current.playerY - 8;
  });

  return (
    <group ref={ref} position={[0, -2, -120]}>
      <mesh position={[-30, 10, -30]}>
        <coneGeometry args={[16, 26, 6]} />
        <meshStandardMaterial color="#d4e4f0" flatShading />
      </mesh>
      <mesh position={[-30, 20.6, -30]}>
        <coneGeometry args={[7.2, 8.4, 6]} />
        <meshStandardMaterial color="#f7fbff" flatShading />
      </mesh>
      <mesh position={[6, 14, -45]}>
        <coneGeometry args={[20, 32, 6]} />
        <meshStandardMaterial color="#e8f2fa" flatShading />
      </mesh>
      <mesh position={[6, 27.4, -45]}>
        <coneGeometry args={[9, 10, 6]} />
        <meshStandardMaterial color="#ffffff" flatShading />
      </mesh>
      <mesh position={[34, 9, -28]}>
        <coneGeometry args={[14, 22, 6]} />
        <meshStandardMaterial color="#dceaf4" flatShading />
      </mesh>
      <mesh position={[34, 18.2, -28]}>
        <coneGeometry args={[6.2, 7.2, 6]} />
        <meshStandardMaterial color="#f4f9fd" flatShading />
      </mesh>
      <mesh position={[-12, 7, -50]}>
        <coneGeometry args={[12, 18, 5]} />
        <meshStandardMaterial color="#eef6fc" flatShading />
      </mesh>
    </group>
  );
}
