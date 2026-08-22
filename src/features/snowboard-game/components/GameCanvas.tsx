"use client";

import { Suspense, useEffect } from "react";
import { Canvas } from "@react-three/fiber";
import { preloadSnowboardAssets } from "../config/preload";
import { ShadowQualityProvider, useShadowQuality } from "../useShadowQuality";
import { useSnowboardState } from "../useSnowboardState";
import { useSnowboardPhysics } from "../useSnowboardPhysics";
import { DESCENT_ONLY, SANDBOX_OPEN } from "../constants";
import { ACTIVE_LIGHTING } from "../lib/postprocess";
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
      <color attach="background" args={[ACTIVE_LIGHTING.clearHex]} />
      <DynamicFog physicsRef={snap} playing={inWorld} />
      <ambientLight
        intensity={ACTIVE_LIGHTING.ambientIntensity * 0.85}
        color={ACTIVE_LIGHTING.ambientHex}
      />
      <MountainSun physicsRef={snap} shadows={shadows} />
      <hemisphereLight
        args={[
          ACTIVE_LIGHTING.hemiSky,
          ACTIVE_LIGHTING.hemiGround,
          ACTIVE_LIGHTING.hemiIntensity,
        ]}
      />
      <ParallaxHorizon physicsRef={snap} playing={inWorld} />
      <CameraRig physicsRef={snap} playing={inWorld} />
      <ProceduralSlope physicsRef={snap} playing={inWorld} />
      <StartLine physicsRef={snap} />
      <FinishLine physicsRef={snap} />
      <LiftRide physicsRef={snap} />
      <CarveTrail physicsRef={snap} playing={riding} />
      <SnowTracks physicsRef={snap} playing={riding} />
      {!DESCENT_ONLY && <GrindRails physicsRef={snap} playing={inWorld} />}
      <AtmosphereFX physicsRef={snap} playing={inWorld} />
      <Player physicsRef={snap} playing={inWorld} />
      {!DESCENT_ONLY && !SANDBOX_OPEN && (
        <WorldEntities physicsRef={snap} />
      )}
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
      camera={{ position: [0, 20, 20], fov: 42, near: 0.1, far: 3000 }}
      dpr={[1, DESCENT_ONLY ? 1.1 : 1.25]}
      shadows={shadows && !DESCENT_ONLY ? "soft" : false}
    >
      <ShadowQualityProvider value={shadows && !DESCENT_ONLY}>
        <Suspense fallback={null}>
          <GameScene shadows={shadows && !DESCENT_ONLY} />
        </Suspense>
      </ShadowQualityProvider>
    </Canvas>
  );
}
