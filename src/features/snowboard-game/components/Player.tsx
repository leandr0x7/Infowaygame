"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useFrame } from "@react-three/fiber";
import type { Group, Points } from "three";
import * as THREE from "three";
import {
  BOARD_DECK_Y,
  BOARD_LEAN_MAX,
  BOARD_LEAN_SPEED,
  MAX_SPEED,
  PLAYER_FRAME_INTERP,
  PLAYER_LEAN_MAX,
  PLAYER_SLOPE_TILT_MAX,
} from "../constants";
import { wrapPi } from "../lib/trickScore";
import { useSelectedBoard, useSelectedCharacter } from "../useSnowboardLoadout";
import type { PhysicsRef, PhysicsSnapshot } from "../useSnowboardPhysics";
import { useCastShadows } from "../useShadowQuality";
import { SnowboardBoard } from "./SnowboardBoard";
import {
  LOBBY_CLIP_INTRO_IDS,
  SnowboardCharacter,
  type LobbyAnimKind,
  type PoseDrive,
} from "./SnowboardCharacter";
import { SnowSpray } from "./SnowSpray";

/** Intro loja (chars com clips): passos → para → vira → tchau → esqui no gelo */
const INTRO_STEP_COUNT = 6;
const INTRO_STEP_SEC = 0.32;
const INTRO_HOLD_SEC = 0.4;
const INTRO_TURN_SEC = 0.45;
const INTRO_WAVE_SEC = 2.0;
const INTRO_WALK_START_X = 2.2;
/** Chegada militar (introRun): entra correndo de mais longe */
const INTRO_RUN_STEP_COUNT = 8;
const INTRO_RUN_STEP_SEC = 0.26;
const INTRO_RUN_START_X = 3.1;
const INTRO_RUN_WAVE_SEC = 2.4;
/** Modelo já tem Y=π; +π no root = frente pra câmera (+Z) */
const FACE_CAMERA_Y = Math.PI;
/**
 * Andar/correr de +X → centro: movimento em −X.
 * Root + mesh(π) precisa olhar pra −X → root = π/2 (não 3π/2, senão corre de costas).
 */
const WALK_FACE_Y = FACE_CAMERA_Y - Math.PI / 2;

/** Roll procedural no eixo Z — prancha + rider (input ou lean da física). */
/** Borda da prancha segue a inclinação física (mesmo sinal com ou sem botão). */
function boardRollTarget(p: PhysicsSnapshot): number {
  const lean01 = THREE.MathUtils.clamp(p.lean / PLAYER_LEAN_MAX, -1, 1);
  let roll = lean01 * BOARD_LEAN_MAX;
  if (p.airborne) roll *= 0.35;
  if (p.grinding) roll *= 0.15;
  return THREE.MathUtils.clamp(roll, -BOARD_LEAN_MAX, BOARD_LEAN_MAX);
}

function previewBoardRollTarget(lean: number): number {
  const lean01 = THREE.MathUtils.clamp(lean / PLAYER_LEAN_MAX, -1, 1);
  return -lean01 * BOARD_LEAN_MAX;
}

function idlePoseDrive(
  lean: number,
  compression: number,
  speed01: number,
  lobbyKind: LobbyAnimKind = "none",
  lobbyPhase = 0
): PoseDrive {
  return {
    airborne: false,
    airHeight: 0,
    lean,
    slip: lobbyKind === "none" ? 0.08 : 0,
    brake: 0,
    grinding: false,
    justJumped: false,
    compression,
    speed01,
    lobbyAnim: { kind: lobbyKind, phase: lobbyPhase },
  };
}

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
 * Sombra de contato. `ContactShadows` do drei recebe o fog da cena e aparecia
 * como um retângulo claro sobre a neve — aqui um disco com fog desligado.
 */
function RiderBlobShadow() {
  const texture = useMemo(() => {
    const size = 64;
    const canvas = document.createElement("canvas");
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext("2d");
    if (!ctx) return null;
    const g = ctx.createRadialGradient(
      size / 2,
      size / 2,
      0,
      size / 2,
      size / 2,
      size / 2
    );
    g.addColorStop(0, "rgba(40,66,92,0.55)");
    g.addColorStop(0.55, "rgba(40,66,92,0.22)");
    g.addColorStop(1, "rgba(40,66,92,0)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, size, size);
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }, []);

  if (!texture) return null;

  return (
    <mesh position={[0, 0.03, 0]} rotation={[-Math.PI / 2, 0, 0]}>
      <planeGeometry args={[2.6, 3.4]} />
      <meshBasicMaterial
        map={texture}
        transparent
        depthWrite={false}
        fog={false}
      />
    </mesh>
  );
}

/**
 * root → align (terreno + yaw) → board (edge/tip + rider filho)
 * Personagem é filho da prancha: inclinação do deck leva o rider junto.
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
  const boardVisualRef = useRef<Group>(null!);
  const character = useSelectedCharacter();
  const board = useSelectedBoard();
  const [deckY, setDeckY] = useState(BOARD_DECK_Y);
  const riderDeckY =
    deckY + board.boardOffset[1] + (board.riderDeckNudge ?? 0);
  const boardRoll = useRef(0);
  const qualityShadows = useCastShadows();
  const sway = useRef(0);
  /** Cambalhota dentro da avalanche (soterrado) */
  const tumble = useRef(0);
  const wasPlaying = useRef(false);

  const up = useRef(new THREE.Vector3(0, 1, 0));
  const forwardHint = useRef(new THREE.Vector3(0, 0, -1));
  const right = useRef(new THREE.Vector3(1, 0, 0));
  const forward = useRef(new THREE.Vector3(0, 0, -1));
  const mat = useRef(new THREE.Matrix4());
  const targetQuat = useRef(new THREE.Quaternion());
  const spinQuat = useRef(new THREE.Quaternion());
  const leanQuat = useRef(new THREE.Quaternion());
  const torsoQuat = useRef(new THREE.Quaternion());
  const euler = useRef(new THREE.Euler(0, 0, 0, "YXZ"));
  const poseDriveRef = useRef(idlePoseDrive(0, 0, 0.35));
  const previewT = useRef(0);
  const introT = useRef(0);
  const introActive = useRef(false);
  const spinY = useRef(0);

  function applyBoardLean(targetRoll: number, dt: number) {
    if (!boardRef.current) return;
    boardRoll.current = THREE.MathUtils.lerp(
      boardRoll.current,
      targetRoll,
      Math.min(1, BOARD_LEAN_SPEED * dt)
    );
    boardRef.current.rotation.z = boardRoll.current;
  }

  function applyLobbyRide(dt: number, clipRide: boolean) {
    const ridePhase = previewT.current;
    const carveLean = Math.sin(ridePhase * 2.35) * 0.48;
    const scroll = (ridePhase * 1.05) % 1.85;

    rootRef.current.position.x = Math.sin(ridePhase * 1.6) * 0.04;
    rootRef.current.position.y = Math.sin(ridePhase * 4.5) * 0.015;
    rootRef.current.position.z = -scroll;
    rootRef.current.rotation.x = 0;
    rootRef.current.rotation.z = 0;
    rootRef.current.rotation.y = FACE_CAMERA_Y;

    poseDriveRef.current = idlePoseDrive(
      carveLean,
      0.1 + Math.abs(Math.sin(ridePhase * 3.6)) * 0.06,
      0.72,
      clipRide ? "ride" : "none",
      ridePhase
    );
    applyBoardLean(previewBoardRollTarget(carveLean), dt);
  }

  useEffect(() => {
    if (!preview) {
      introActive.current = false;
      return;
    }
    if (LOBBY_CLIP_INTRO_IDS.has(character.id)) {
      introT.current = 0;
      introActive.current = true;
      spinY.current = FACE_CAMERA_Y;
      const startX = character.introRun ? INTRO_RUN_START_X : INTRO_WALK_START_X;
      const military = Boolean(character.introRun);
      // Já pede Run/Walk no 1º frame — não espera o useFrame
      poseDriveRef.current = idlePoseDrive(0, 0, military ? 0.75 : 0.2, "walk", 0);
      if (rootRef.current) {
        rootRef.current.position.set(startX, 0, 0);
        rootRef.current.rotation.set(0, WALK_FACE_Y, 0);
      }
      if (boardVisualRef.current) boardVisualRef.current.visible = false;
    } else {
      introActive.current = false;
      introT.current = 0;
      if (rootRef.current) {
        rootRef.current.position.set(0, 0, 0);
        rootRef.current.rotation.x = 0;
        rootRef.current.rotation.z = 0;
      }
    }
  }, [preview, character.id, character.introRun]);

  useFrame((_, delta) => {
    if (!rootRef.current) return;
    const dt = Math.min(delta, 0.05);

    if (preview) {
      previewT.current += dt;
      const useClipIntro = LOBBY_CLIP_INTRO_IDS.has(character.id);

      if (introActive.current && useClipIntro) {
        introT.current += dt;
        const t = introT.current;
        rootRef.current.position.y = 0;
        rootRef.current.rotation.x = 0;
        rootRef.current.rotation.z = 0;

        const military = Boolean(character.introRun);
        const stepCount = military ? INTRO_RUN_STEP_COUNT : INTRO_STEP_COUNT;
        const stepSec = military ? INTRO_RUN_STEP_SEC : INTRO_STEP_SEC;
        const walkSec = stepCount * stepSec;
        const startX = military ? INTRO_RUN_START_X : INTRO_WALK_START_X;
        const waveSec = military ? INTRO_RUN_WAVE_SEC : INTRO_WAVE_SEC;
        const holdEnd = walkSec + INTRO_HOLD_SEC;
        const turnEnd = holdEnd + INTRO_TURN_SEC;
        const waveEnd = turnEnd + waveSec;

        if (t < walkSec) {
          const stepIndex = Math.min(
            stepCount - 1,
            Math.floor(t / stepSec)
          );
          const stepPhase = (t - stepIndex * stepSec) / stepSec;
          const moveU = 0.5 - 0.5 * Math.cos(Math.min(1, stepPhase) * Math.PI);
          const x0 = THREE.MathUtils.lerp(startX, 0, stepIndex / stepCount);
          const x1 = THREE.MathUtils.lerp(
            startX,
            0,
            (stepIndex + 1) / stepCount
          );
          const gait = (stepIndex + stepPhase) * Math.PI;
          rootRef.current.position.x = THREE.MathUtils.lerp(x0, x1, moveU);
          rootRef.current.rotation.y = WALK_FACE_Y;
          if (boardVisualRef.current) boardVisualRef.current.visible = false;
          poseDriveRef.current = idlePoseDrive(0, 0, military ? 0.75 : 0.2, "walk", gait);
        } else if (t < holdEnd) {
          rootRef.current.position.x = 0;
          rootRef.current.rotation.y = WALK_FACE_Y;
          if (boardVisualRef.current) boardVisualRef.current.visible = true;
          poseDriveRef.current = idlePoseDrive(0, 0.04, 0.15, "stand", 0);
        } else if (t < turnEnd) {
          const u = (t - holdEnd) / INTRO_TURN_SEC;
          const ease = u * u * (3 - 2 * u);
          rootRef.current.position.x = 0;
          rootRef.current.rotation.y = THREE.MathUtils.lerp(
            WALK_FACE_Y,
            FACE_CAMERA_Y,
            ease
          );
          if (boardVisualRef.current) boardVisualRef.current.visible = true;
          poseDriveRef.current = idlePoseDrive(0, 0.04, 0.15, "stand", 0);
        } else if (t < waveEnd) {
          const wavePhase = t - turnEnd;
          rootRef.current.position.x = 0;
          rootRef.current.rotation.y = FACE_CAMERA_Y;
          spinY.current = FACE_CAMERA_Y;
          if (boardVisualRef.current) boardVisualRef.current.visible = true;
          poseDriveRef.current = idlePoseDrive(0, 0.05, 0.2, "wave", wavePhase);
        } else {
          introActive.current = false;
          rootRef.current.position.x = 0;
          rootRef.current.rotation.y = FACE_CAMERA_Y;
          spinY.current = FACE_CAMERA_Y;
          if (boardVisualRef.current) boardVisualRef.current.visible = true;
          poseDriveRef.current = idlePoseDrive(0, 0.04, 0.25, "ride", t);
        }
        applyBoardLean(
          t >= walkSec ? previewBoardRollTarget(poseDriveRef.current.lean) : 0,
          dt
        );
        if (!introActive.current && t >= waveEnd) {
          applyLobbyRide(dt, useClipIntro);
        }
        return;
      }

      if (boardVisualRef.current) boardVisualRef.current.visible = true;
      applyLobbyRide(dt, LOBBY_CLIP_INTRO_IDS.has(character.id));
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
      speed01: Math.min(1, Math.abs(p.speed) / MAX_SPEED),
      turn: p.yawVel,
      tuck: p.tuck,
      lobbyAnim: { kind: "none", phase: 0 },
    };

    rootRef.current.position.x = p.playerX;
    rootRef.current.position.y = p.playerY;
    rootRef.current.position.z = -p.worldScroll;
    rootRef.current.rotation.set(0, 0, 0);
    if (p.buried > 0) {
      // Rolando dentro da onda de neve, cada vez mais devagar até afundar
      tumble.current += dt * 10 * Math.min(1, p.buried / 1.5);
      rootRef.current.rotation.set(tumble.current, 0, Math.sin(tumble.current * 0.7) * 0.7);
    } else {
      tumble.current = 0;
    }

    // —— Up do terreno (nunca de cabeça pra baixo) ——
    up.current.set(p.normalX, p.normalY, p.normalZ);
    if (up.current.y < 0.2) {
      up.current.y = Math.max(up.current.y, 0.35);
    }
    up.current.normalize();
    if (up.current.y < 0) up.current.negate();

    // Y: prancha livre em 360°
    const yaw = p.yaw;
    forwardHint.current.set(Math.sin(yaw), 0, -Math.cos(yaw));
    const dot = forwardHint.current.dot(up.current);
    forwardHint.current.addScaledVector(up.current, -dot);
    if (forwardHint.current.lengthSq() < 1e-6) {
      forwardHint.current.set(0, 0, -1);
    } else {
      forwardHint.current.normalize();
    }

    right.current.crossVectors(up.current, forwardHint.current);
    if (right.current.lengthSq() < 1e-6) {
      right.current.set(1, 0, 0);
    } else {
      right.current.normalize();
    }
    forward.current.crossVectors(right.current, up.current).normalize();

    mat.current.makeBasis(right.current, up.current, forward.current);
    if (mat.current.determinant() < 0) {
      right.current.negate();
      mat.current.makeBasis(right.current, up.current, forward.current);
    }
    targetQuat.current.setFromRotationMatrix(mat.current);

    // No ar: spin só em torno do up (não emborca pelo yaw acumulado)
    if (p.airborne && Math.abs(p.spin) > 1e-4) {
      spinQuat.current.setFromAxisAngle(up.current, wrapPi(p.spin));
      targetQuat.current.premultiply(spinQuat.current);
    }

    const alignLerp =
      1 - Math.exp(-PLAYER_FRAME_INTERP * (p.airborne ? 0.55 : 1.1) * dt);

    if (!playing || !wasPlaying.current) {
      alignRef.current.quaternion.copy(targetQuat.current);
      if (boardRef.current) {
        boardRef.current.position.set(0, 0, 0);
        boardRef.current.rotation.set(0, 0, 0);
      }
      boardRoll.current = 0;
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

    alignRef.current.quaternion.slerp(targetQuat.current, alignLerp);

    // —— Corpo: X pitch leve / Z lean leve (nunca flip) ——
    sway.current += dt * (1.8 + Math.abs(p.speed) * 0.08);
    const idleSway = Math.sin(sway.current) * 0.02 * (p.airborne ? 0.2 : 1);
    const lean = THREE.MathUtils.clamp(p.lean, -PLAYER_LEAN_MAX, PLAYER_LEAN_MAX);
    const hipRoll = THREE.MathUtils.clamp(
      (p.airborne
        ? THREE.MathUtils.clamp(p.cork, -0.6, 0.6) * 0.35
        : lean * 0.12) + (!p.airborne ? idleSway : 0),
      -PLAYER_LEAN_MAX,
      PLAYER_LEAN_MAX
    );
    const torsoRoll = THREE.MathUtils.clamp(
      p.airborne
        ? THREE.MathUtils.clamp(p.cork, -0.6, 0.6) * 0.4
        : lean * 0.22 + idleSway * 0.2,
      -PLAYER_LEAN_MAX,
      PLAYER_LEAN_MAX
    );
    const torsoYaw = p.airborne
      ? 0
      : THREE.MathUtils.clamp(-p.yawVel * 0.08, -0.2, 0.2);
    const pitch = THREE.MathUtils.clamp(
      p.airborne
        ? THREE.MathUtils.clamp(p.flip, -0.85, 0.85) * 0.55
        : THREE.MathUtils.clamp(p.pitch, -PLAYER_SLOPE_TILT_MAX, PLAYER_SLOPE_TILT_MAX) *
            0.45 +
          THREE.MathUtils.clamp(p.flip, -0.35, 0.35) * 0.15,
      -PLAYER_SLOPE_TILT_MAX,
      PLAYER_SLOPE_TILT_MAX
    );

    euler.current.set(pitch, torsoYaw, hipRoll, "YXZ");
    leanQuat.current.setFromEuler(euler.current);
    const bodyBlend = 1 - Math.exp(-(p.airborne ? 14 : 11) * dt);
    bodyRef.current.quaternion.slerp(leanQuat.current, bodyBlend);

    if (torsoRef.current) {
      euler.current.set(
        pitch * 0.7,
        p.airborne ? 0 : torsoYaw * 0.5,
        torsoRoll,
        "YXZ"
      );
      torsoQuat.current.setFromEuler(euler.current);
      torsoRef.current.quaternion.slerp(torsoQuat.current, bodyBlend);
      const inside = p.airborne ? 0 : -lean * 0.12;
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
      const tip = p.airborne
        ? 0
        : THREE.MathUtils.clamp(-p.brake * 0.28, -0.35, 0.1);
      boardRef.current.rotation.x = THREE.MathUtils.lerp(
        boardRef.current.rotation.x,
        tip,
        Math.min(1, 14 * dt)
      );
      boardRef.current.rotation.y = 0;
      boardRef.current.scale.set(1, 1, 1);
    }
    applyBoardLean(boardRollTarget(p), dt);
  });

  const startY =
    !preview && physicsRef ? physicsRef.current.playerY : preview ? 0 : 0.28;

  return (
    <group ref={rootRef} position={[0, startY, 0]}>
      <group ref={alignRef}>
        <group ref={boardRef}>
          <group ref={boardVisualRef}>
            <SnowboardBoard board={board} onDeckReady={setDeckY} />
          </group>
          <group ref={bodyRef}>
            <group ref={torsoRef} position={[0, 0.42, 0]}>
              <group position={[0, -0.42, 0]}>
                <SnowboardCharacter
                  key={`${character.id}-${board.id}`}
                  character={character}
                  poseRef={poseDriveRef}
                  deckY={riderDeckY}
                />
              </group>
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
          {qualityShadows ? null : <RiderBlobShadow />}
        </>
      )}
    </group>
  );
}
