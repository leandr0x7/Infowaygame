"use client";

import { Suspense, useEffect } from "react";
import { Canvas } from "@react-three/fiber";
import { preloadSnowboardAssets } from "../config/preload";
import { useSnowboardState } from "../useSnowboardState";
import { useSnowboardPhysics } from "../useSnowboardPhysics";
import { AtmosphereFX } from "./AtmosphereFX";
import { CameraRig, ParallaxHorizon } from "./CameraRig";
import { DynamicFog } from "./DynamicFog";
import { GrindRails } from "./GrindRails";
import { Player } from "./Player";
import { ProceduralSlope } from "./ProceduralSlope";
import { SnowTracks } from "./SnowTracks";
import { StartLine } from "./StartLine";
import { WorldEntities } from "./WorldEntities";

function GameScene() {
  const status = useSnowboardState((s) => s.status);
  const playing = status === "PLAYING";
  const { snap, reset } = useSnowboardPhysics(playing);

  useEffect(() => {
    if (status === "PLAYING") reset();
  }, [status, reset]);

  return (
    <>
      <color attach="background" args={["#c5d4e3"]} />
      <DynamicFog physicsRef={snap} playing={playing} />
      <ambientLight intensity={0.95} />
      <directionalLight position={[12, 22, 6]} intensity={1.55} />
      <hemisphereLight args={["#f0f9ff", "#94a3b8", 0.55]} />
      <ParallaxHorizon physicsRef={snap} playing={playing} />
      <CameraRig physicsRef={snap} playing={playing} />
      <ProceduralSlope physicsRef={snap} playing={playing} />
      <StartLine physicsRef={snap} />
      <SnowTracks physicsRef={snap} playing={playing} />
      <GrindRails physicsRef={snap} playing={playing} />
      <AtmosphereFX physicsRef={snap} playing={playing} />
      <Player physicsRef={snap} playing={playing} />
      <WorldEntities physicsRef={snap} />
    </>
  );
}

export function GameCanvas() {
  useEffect(() => {
    preloadSnowboardAssets();
  }, []);

  return (
    <Canvas camera={{ position: [0, 6.2, 4], fov: 54 }} dpr={[1, 1.25]}>
      <Suspense fallback={null}>
        <GameScene />
      </Suspense>
    </Canvas>
  );
}
