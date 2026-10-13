"use client";

import { useEffect, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import {
  CAM_BEHIND_PLAYER_T,
  CAM_DEGREE_MAX,
  CAM_DEGREE_MIN,
  CAM_DIST_MUL,
  CAM_PHI_FAST_DEG,
  CAM_PHI_SLOW_DEG,
  CAM_EYE_INTERP_T,
  CAM_FAR,
  CAM_FLYING_DIST_MUL,
  CAM_FLYING_OFFSET_MUL,
  CAM_FOCUS_INTERP_T,
  CAM_AERIAL,
  CAM_FOLLOW_BACK,
  CAM_FOLLOW_HEIGHT,
  CAM_FOV_AIR,
  CAM_FOV_BASE,
  CAM_FOV_SKID,
  CAM_FOV_SPEED,
  CAM_FOV_SPRING_C,
  CAM_FOV_SPRING_K,
  CAM_GROUND_CLEARANCE,
  CAM_INCLINATION_MAX,
  CAM_INCLINATION_MIN,
  CAM_INCLINATION_OFFSET,
  CAM_INCLINATION_SMOOTH,
  CAM_LOOK_AHEAD,
  CAM_LOOK_Y,
  CAM_NEAR,
  CAM_OFFSET_DIST_MUL,
  CAM_OFFSET_INTERP_T,
  CAM_ROT_SPEED_MUL,
  CAM_SHAKE_K,
  CAM_SHAKE_POWER,
  CAM_SHAKE_SPEED,
  CAM_SHAKE_START,
  CAM_YAW_SPRING_C,
  CAM_YAW_SPRING_K,
  MAX_SPEED,
} from "../constants";
import { sampleGroundSurfaceY } from "../lib/terrainRaycast";
import { useSnowboardState } from "../useSnowboardState";
import type { PhysicsRef } from "../useSnowboardPhysics";

export interface CameraFollowProps {
  physicsRef: PhysicsRef;
  playing: boolean;
}

function shortestDelta(from: number, to: number) {
  let d = to - from;
  while (d > Math.PI) d -= Math.PI * 2;
  while (d < -Math.PI) d += Math.PI * 2;
  return d;
}

/** Lerp GMA: `t` alto (0.99) = segue o alvo quase na hora (src→dst). */
function gmaInterp(t: number, dt: number) {
  const frames = Math.max(0.001, dt * 60);
  return 1 - Math.pow(1 - THREE.MathUtils.clamp(t, 0, 1), frames);
}

/**
 * Follow 3ª pessoa alinhado ao `camera.yaml` do GMA Wonderlands:
 * FOV 60, pitch behind 35°, dist/offset, interpolação eye/focus/offset.
 */
export function CameraFollow({ physicsRef, playing }: CameraFollowProps) {
  const { camera } = useThree();
  const initialized = useRef(false);
  const cameraZoom = useSnowboardState((s) => s.cameraZoom);
  const nudgeCameraZoom = useSnowboardState((s) => s.nudgeCameraZoom);

  const pos = useRef(new THREE.Vector3());
  const offsetPos = useRef(new THREE.Vector3());
  const look = useRef(new THREE.Vector3(0, 0.5, -8));
  const fov = useRef(CAM_FOV_BASE);
  const fovVel = useRef(0);
  const fovPunch = useRef(0);
  const wasAirborne = useRef(false);
  const roll = useRef(0);
  const inclination = useRef(0);
  const shake = useRef(0);
  const shakePhase = useRef(0);

  /** Inclinação da câmera (graus) suavizada — muda com a velocidade. */
  const phiSuave = useRef(CAM_PHI_SLOW_DEG);
  const heading = useRef(0);
  const headingVel = useRef(0);
  const wasPlaying = useRef(false);

  useEffect(() => {
    if (!(camera instanceof THREE.PerspectiveCamera)) return;
    camera.near = CAM_NEAR;
    camera.far = CAM_FAR;
    camera.fov = CAM_FOV_BASE;
    camera.updateProjectionMatrix();
  }, [camera]);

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

  useFrame((_, delta) => {
    const p = physicsRef.current;
    const travelZ = -p.worldScroll;
    const dt = Math.min(delta, 0.05);
    const zoom = cameraZoom;

    const speed01 = playing ? Math.min(1, p.speed / MAX_SPEED) : 0;
    // Câmera atrás do rider em 360°: segue a prancha; andando de costas,
    // fica atrás do movimento (não encara o rosto do rider).
    const targetHeading = playing
      ? p.yaw +
        (p.speed < -1.5 ? Math.PI : 0) +
        (p.airborne
          ? THREE.MathUtils.clamp(p.spin * 0.18, -Math.PI / 4, Math.PI / 4)
          : 0)
      : 0;

    if (!initialized.current || (playing && !wasPlaying.current)) {
      heading.current = targetHeading;
      headingVel.current = 0;
    } else if (playing) {
      const hd = shortestDelta(heading.current, targetHeading);
      const ha =
        CAM_YAW_SPRING_K * hd - CAM_YAW_SPRING_C * headingVel.current;
      headingVel.current += ha * dt;
      heading.current += headingVel.current * dt * CAM_ROT_SPEED_MUL * 0.5;
      if (heading.current > Math.PI) heading.current -= Math.PI * 2;
      else if (heading.current < -Math.PI) heading.current += Math.PI * 2;
    }

    const h = heading.current;
    const fx = Math.sin(h);
    const fz = -Math.cos(h);
    const riderX = p.playerX;
    const riderY = p.playerY;
    const riderZ = travelZ;
    if (
      !Number.isFinite(riderX) ||
      !Number.isFinite(riderY) ||
      !Number.isFinite(riderZ)
    ) {
      return;
    }

    // Inclinação da pista (camera.inclination_*)
    const slopePitch = playing
      ? THREE.MathUtils.clamp(
          -p.pitch + CAM_INCLINATION_OFFSET,
          CAM_INCLINATION_MIN,
          CAM_INCLINATION_MAX
        )
      : 0;
    inclination.current +=
      (slopePitch - inclination.current) *
      Math.min(1, CAM_INCLINATION_SMOOTH * 60 * dt);

    const airMul =
      playing && p.airborne
        ? 1 + CAM_FLYING_DIST_MUL + p.airHeight * 0.02
        : 1;
    const offsetMul =
      playing && p.airborne ? 1 + CAM_FLYING_OFFSET_MUL : 1;

    // Isométrico GMA: offset ~[0,20,20] estável
    let back = CAM_AERIAL
      ? CAM_FOLLOW_BACK * zoom * (playing && p.airborne ? 1 + CAM_FLYING_DIST_MUL * 0.35 : 1)
      : (CAM_FOLLOW_BACK +
          speed01 * 1.1 +
          (playing && p.airborne ? 0.85 : 0) +
          p.slip * 0.3) *
        zoom *
        airMul *
        CAM_OFFSET_DIST_MUL;
    let height = CAM_AERIAL
      ? CAM_FOLLOW_HEIGHT * (playing && p.airborne ? 1 + CAM_FLYING_OFFSET_MUL * 0.25 : 1) +
        inclination.current * 0.8
      : (CAM_FOLLOW_HEIGHT +
          zoom * 0.35 +
          (playing ? p.compression * 0.22 : 0) +
          speed01 * 0.1 +
          inclination.current * 2.5) *
        offsetMul;

    // Como no vídeo de referência: devagar/parado a câmera sobe e olha de
    // cima; rápido ela desce para trás e mostra mais pista à frente.
    const dist = (Math.hypot(back, height) || 1) * CAM_DIST_MUL;
    const devagar = playing ? 1 - Math.min(1, Math.abs(p.speed) / (MAX_SPEED * 0.45)) : 1;
    const phiAlvo =
      THREE.MathUtils.lerp(CAM_PHI_FAST_DEG, CAM_PHI_SLOW_DEG, devagar) +
      (playing && p.airborne ? -4 : 0);
    if (!initialized.current) phiSuave.current = phiAlvo;
    phiSuave.current += (phiAlvo - phiSuave.current) * Math.min(1, 1.6 * dt);
    const phiDeg = THREE.MathUtils.clamp(phiSuave.current, CAM_DEGREE_MIN, CAM_DEGREE_MAX);
    const phi = (phiDeg * Math.PI) / 180;
    back = dist * Math.cos(phi);
    height = dist * Math.sin(phi);

    const eyeTarget = {
      x: riderX - fx * back,
      y: riderY + height,
      z: riderZ - fz * back,
    };
    // Encosta atrás do rider é mais alta: nunca deixar a câmera entrar na neve
    if (playing) {
      const ground = sampleGroundSurfaceY(eyeTarget.x, -eyeTarget.z);
      eyeTarget.y = Math.max(eyeTarget.y, ground + CAM_GROUND_CLEARANCE);
    }

    // Look: mistura frente da pista + jogador (cam.behind.player_t)
    const ahead = {
      x: riderX + fx * CAM_LOOK_AHEAD,
      y: riderY + CAM_LOOK_Y - (playing ? p.compression * 0.08 : 0),
      z: riderZ + fz * CAM_LOOK_AHEAD,
    };
    // Devagar a câmera olha de cima: mira perto do rider (fica no meio da
    // tela); rápido mira mais à frente para mostrar a pista.
    const playerT = THREE.MathUtils.lerp(CAM_BEHIND_PLAYER_T, 0.88, devagar);
    const lookTarget = {
      x: THREE.MathUtils.lerp(ahead.x, riderX, playerT),
      y: THREE.MathUtils.lerp(ahead.y, riderY + 0.55, playerT),
      z: THREE.MathUtils.lerp(ahead.z, riderZ, playerT),
    };

    if (!initialized.current || (playing && !wasPlaying.current)) {
      pos.current.set(eyeTarget.x, eyeTarget.y, eyeTarget.z);
      offsetPos.current.copy(pos.current);
      look.current.set(lookTarget.x, lookTarget.y, lookTarget.z);
      camera.position.copy(pos.current);
      camera.up.set(0, 1, 0);
      camera.lookAt(look.current.x, look.current.y, look.current.z);
      roll.current = 0;
      fov.current = CAM_FOV_BASE;
      shake.current = 0;
      initialized.current = true;
    }
    wasPlaying.current = playing;

    // Shake aterrissagem (camera.shake.*)
    if (playing) {
      if (p.justJumped) fovPunch.current = Math.max(fovPunch.current, 5);
      if (p.justLanded) {
        const grade =
          p.landingGrade === "slam" ? 1 : p.landingGrade === "shaky" ? 0.7 : 0.4;
        shake.current = Math.max(
          shake.current,
          CAM_SHAKE_START + grade * CAM_SHAKE_POWER
        );
        fovPunch.current = Math.max(
          fovPunch.current,
          4 + p.compression * 8 * grade
        );
      } else if (wasAirborne.current && !p.airborne) {
        shake.current = Math.max(shake.current, CAM_SHAKE_START * 0.8);
      }
      if (p.slip > 0.55) {
        fovPunch.current = Math.max(fovPunch.current, p.slip * CAM_FOV_SKID);
      }
      if (p.shakeBoost > 0.01) {
        shake.current = Math.max(
          shake.current,
          CAM_SHAKE_START + p.shakeBoost * CAM_SHAKE_POWER
        );
        fovPunch.current = Math.max(fovPunch.current, p.shakeBoost * 6);
        p.shakeBoost = 0;
      }
    }
    wasAirborne.current = p.airborne;
    fovPunch.current = Math.max(0, fovPunch.current - dt * 14);
    shake.current *= Math.pow(CAM_SHAKE_K, dt * 60);
    shakePhase.current += dt * CAM_SHAKE_SPEED;

    const eyeA = gmaInterp(CAM_EYE_INTERP_T, dt);
    const offA = gmaInterp(CAM_OFFSET_INTERP_T, dt);
    const focusA = gmaInterp(CAM_FOCUS_INTERP_T, dt);

    // Offset segue mais lento (topdown_offset_t); olho cola no offset (eye t)
    offsetPos.current.x += (eyeTarget.x - offsetPos.current.x) * offA;
    offsetPos.current.y += (eyeTarget.y - offsetPos.current.y) * offA;
    offsetPos.current.z += (eyeTarget.z - offsetPos.current.z) * offA;

    pos.current.x += (offsetPos.current.x - pos.current.x) * eyeA;
    pos.current.y += (offsetPos.current.y - pos.current.y) * eyeA;
    pos.current.z += (offsetPos.current.z - pos.current.z) * eyeA;

    const shakeY =
      Math.sin(shakePhase.current * 1.7) * shake.current * 0.35;
    const shakeX =
      Math.cos(shakePhase.current * 2.1) * shake.current * 0.18;
    camera.position.set(
      pos.current.x + shakeX,
      pos.current.y + shakeY,
      pos.current.z
    );

    look.current.x += (lookTarget.x - look.current.x) * focusA;
    look.current.y += (lookTarget.y - look.current.y) * focusA;
    look.current.z += (lookTarget.z - look.current.z) * focusA;

    // lookAt + up fixo evita flip “de cabeça pra baixo” (singularidade / Euler)
    camera.up.set(0, 1, 0);
    camera.lookAt(look.current.x, look.current.y, look.current.z);

    // Roll: acompanha a curva + inclinação lateral da encosta (travessia)
    const sideSlope = playing && !p.airborne
      ? Math.asin(
          THREE.MathUtils.clamp(p.normalX * Math.cos(h) + p.normalZ * Math.sin(h), -1, 1)
        )
      : 0;
    const rollTarget = playing
      ? THREE.MathUtils.clamp(
          p.lean * 0.12 - sideSlope * 0.45 + p.slip * p.steer * 0.04,
          -0.3,
          0.3
        )
      : 0;
    roll.current += (rollTarget - roll.current) * Math.min(1, 10 * dt);
    // rotateZ local (pós-lookAt) — NÃO usar rotation.z= (gimbal / invertido)
    if (Math.abs(roll.current) > 1e-5) {
      camera.rotateZ(roll.current);
    }

    if (camera instanceof THREE.PerspectiveCamera) {
      const fovTarget = playing
        ? CAM_FOV_BASE +
          speed01 * CAM_FOV_SPEED * MAX_SPEED * 0.25 +
          (p.airborne ? CAM_FOV_AIR : 0) +
          p.slip * CAM_FOV_SKID * 0.35 +
          fovPunch.current +
          (zoom - 1) * 6
        : CAM_FOV_BASE;
      const fa =
        CAM_FOV_SPRING_K * (fovTarget - fov.current) -
        CAM_FOV_SPRING_C * fovVel.current;
      fovVel.current += fa * dt;
      fov.current += fovVel.current * dt;
      camera.fov = THREE.MathUtils.clamp(fov.current, 48, 72);
      camera.updateProjectionMatrix();
    }
  });

  return null;
}
