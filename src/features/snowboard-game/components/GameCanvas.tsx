"use client";

import { Suspense, useEffect } from "react";
import { Canvas } from "@react-three/fiber";
import { preloadSnowboardAssets } from "../config/preload";
import { ShadowQualityProvider, useShadowQuality } from "../useShadowQuality";
import { useSnowboardState } from "../useSnowboardState";
import { useSnowboardPhysics } from "../useSnowboardPhysics";
import { SANDBOX_OPEN } from "../constants";
import { AtmosphereFX } from "./AtmosphereFX";
import { CameraRig, ParallaxHorizon } from "./CameraRig";
import { CarveTrail } from "./CarveTrail";
import { DynamicFog } from "./DynamicFog";
import { FinishLine } from "./FinishLine";
import { GrindRails } from "./GrindRails";
import { LiftRide } from "./LiftRide";
import { MountainSun } from "./MountainSun";
import { Player } from "./Player";
import { ProceduralSlope } from "./ProceduralSlope";
import { SnowTracks } from "./SnowTracks";
import { StartLine } from "./StartLine";
import { WorldEntities } from "./WorldEntities";

function GameScene({ shadows }: { shadows: boolean }) {
  const status = useSnowboardState((s) => s.status);
  const riding = status === "PLAYING";
  const inWorld = status === "PLAYING" || status === "LIFTING";
  const { snap, reset } = useSnowboardPhysics(riding);

  useEffect(() => {
    if (status === "PLAYING") reset();
  }, [status, reset]);

  return (
    <>
      <color attach="background" args={["#e8c39a"]} />
      <DynamicFog physicsRef={snap} playing={inWorld} />
      <ambientLight intensity={0.64} color="#c9a07a" />
      <MountainSun physicsRef={snap} shadows={shadows} />
      <hemisphereLight args={["#f6d8b4", "#6a5344", 0.7]} />
      <ParallaxHorizon physicsRef={snap} playing={inWorld} />
      <CameraRig physicsRef={snap} playing={inWorld} />
      <ProceduralSlope physicsRef={snap} playing={inWorld} />
      <StartLine physicsRef={snap} />
      <FinishLine physicsRef={snap} />
      <LiftRide physicsRef={snap} />
      <CarveTrail physicsRef={snap} playing={riding} />
      <SnowTracks physicsRef={snap} playing={riding} />
      <GrindRails physicsRef={snap} playing={inWorld} />
      <AtmosphereFX physicsRef={snap} playing={inWorld} />
      <Player physicsRef={snap} playing={inWorld} />
      {!SANDBOX_OPEN && <WorldEntities physicsRef={snap} />}
    </>
  );
}

export function GameCanvas() {
  const shadows = useShadowQuality();

  useEffect(() => {
    preloadSnowboardAssets();
  }, []);

  return (
    <Canvas
      camera={{ position: [0, 24, 16], fov: 44 }}
      dpr={[1, 1.15]}
      shadows={shadows ? "soft" : false}
    >
      <ShadowQualityProvider value={shadows}>
        <Suspense fallback={null}>
          <GameScene shadows={shadows} />
        </Suspense>
      </ShadowQualityProvider>
    </Canvas>
  );
}
