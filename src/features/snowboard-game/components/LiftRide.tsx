"use client";

import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import {
  LIFT_DURATION_SEC,
  PLAYER_GROUND_OFFSET,
  RESORT_MAP_GLB,
  RIDE_SPAWN_SCROLL,
  START_SCROLL,
} from "../constants";
import { sampleHeightFast, samplePisteCenterX } from "../lib/heightmap";
import {
  applyDragliftRelease,
  DRAGLIFT_GROUND_OFFSET,
  DRAGLIFT_RELEASE_SPEED,
  dragliftRideHeight,
} from "../lib/lift";
import { sampleGroundSurfaceY } from "../lib/terrainRaycast";
import { LIFT_LINE_X } from "../config/liftStation";
import { useSnowboardState } from "../useSnowboardState";
import type { PhysicsRef } from "../useSnowboardPhysics";

function easeInOut(t: number) {
  return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
}

function groundY(x: number, scroll: number) {
  return RESORT_MAP_GLB
    ? sampleGroundSurfaceY(x, scroll)
    : sampleHeightFast(x, scroll);
}

/** Sobe o rider no teleférico da base/vila até a largada no cume. */
export function LiftRide({ physicsRef }: { physicsRef: PhysicsRef }) {
  const status = useSnowboardState((s) => s.status);
  const finishLift = useSnowboardState((s) => s.finishLift);
  const tRef = useRef(0);
  const fromX = useRef(0);
  const fromScroll = useRef(0);
  const armed = useRef(false);
  const cabin = useRef<THREE.Group>(null!);

  useFrame((_, delta) => {
    const p = physicsRef.current;
    if (status !== "LIFTING") {
      armed.current = false;
      tRef.current = 0;
      if (cabin.current) cabin.current.visible = false;
      return;
    }

    if (!armed.current) {
      armed.current = true;
      tRef.current = 0;
      fromX.current = p.playerX;
      fromScroll.current = p.worldScroll;
    }

    tRef.current = Math.min(1, tRef.current + delta / LIFT_DURATION_SEC);
    const t = tRef.current;
    const e = easeInOut(t);

    const board = Math.min(1, t / 0.14);
    const hang = t < 0.14 ? board : t > 0.88 ? 1 - (t - 0.88) / 0.12 : 1;
    const gondolaH = 11.5;
    const dragH = dragliftRideHeight("bygel", "player");
    const cableH =
      (gondolaH * 0.72 + DRAGLIFT_GROUND_OFFSET * 0.35 + dragH * 0.15) *
      Math.max(0, Math.min(1, hang));

    const targetScroll = RESORT_MAP_GLB ? RIDE_SPAWN_SCROLL : START_SCROLL;
    // Linha do lift (lateral) → centro no spawn
    const targetX = RESORT_MAP_GLB
      ? THREE.MathUtils.lerp(LIFT_LINE_X, 0, e * e)
      : samplePisteCenterX(targetScroll);

    const scroll = THREE.MathUtils.lerp(fromScroll.current, targetScroll, e);
    const x = THREE.MathUtils.lerp(
      fromX.current,
      targetX,
      Math.min(1, t / 0.22)
    );
    const ground = groundY(x, scroll);

    p.playerX = x;
    p.worldScroll = scroll;
    p.playerY = ground + PLAYER_GROUND_OFFSET + cableH;
    p.speed = 0;
    p.yaw = 0;
    p.yawVel = 0;
    p.steer = 0;
    p.lean = 0;
    p.airborne = false;
    p.airHeight = 0;
    p.grinding = false;
    p.brake = 0;
    p.spray = 0;
    p.trickLabel = "Teleférico";
    p.normalX = 0;
    p.normalY = 1;
    p.normalZ = 0;

    if (cabin.current) {
      cabin.current.visible = hang > 0.04;
      cabin.current.position.set(x, p.playerY + 0.35, -scroll);
      cabin.current.rotation.y = Math.sin(t * Math.PI * 6) * 0.04;
    }

    useSnowboardState.getState().setPhysicsDisplay({
      playerX: p.playerX,
      worldScroll: p.worldScroll,
      yaw: 0,
      speed: 0,
      flow: p.flow,
      trickLabel: "Teleférico",
    });

    if (t >= 1) {
      applyDragliftRelease(p);
      p.speed = DRAGLIFT_RELEASE_SPEED;
      p.playerX = RESORT_MAP_GLB ? 0 : p.playerX;
      p.worldScroll = targetScroll;
      p.playerY = groundY(p.playerX, p.worldScroll) + PLAYER_GROUND_OFFSET;
      finishLift();
    }
  });

  return (
    <group ref={cabin} visible={false}>
      <mesh position={[0, 0.15, 0]}>
        <boxGeometry args={[1.15, 0.85, 1.25]} />
        <meshStandardMaterial color="#7ec8c3" roughness={0.5} flatShading />
      </mesh>
      <mesh position={[0, 0.22, 0.58]}>
        <boxGeometry args={[0.95, 0.42, 0.05]} />
        <meshStandardMaterial
          color="#dbeafe"
          roughness={0.3}
          transparent
          opacity={0.5}
        />
      </mesh>
      <mesh position={[0, 0.85, 0]}>
        <boxGeometry args={[0.1, 0.9, 0.1]} />
        <meshStandardMaterial color="#4b5563" flatShading />
      </mesh>
      <mesh position={[0, 1.35, 0]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.035, 0.035, 2.4, 6]} />
        <meshStandardMaterial color="#374151" metalness={0.4} roughness={0.4} />
      </mesh>
    </group>
  );
}
