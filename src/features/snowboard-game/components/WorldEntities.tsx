"use client";

import { useEffect, useRef, useState } from "react";
import { useFrame } from "@react-three/fiber";
import type { Group } from "three";
import {
  COLLECTIBLES,
  COLLECTIBLES_BY_ID,
  OBSTACLES,
  OBSTACLES_BY_ID,
  isCollectibleAsset,
  isObstacleAsset,
  type CollectibleAsset,
  type ObstacleAsset,
} from "../config/assets";
import {
  GATE_INTERVAL_SEC,
  HIT_RADIUS,
  HIT_Z,
  PISTE_HALF_WIDTH,
  RACE_GATE_INTERVAL_SEC,
  SANDBOX_OPEN,
  SPAWN_INTERVAL_SEC,
} from "../constants";
import { sampleDecorHeight, sampleLineCenterX } from "../lib/heightmap";
import {
  nextEntityId,
  type SpawnedEntity,
  useSnowboardState,
} from "../useSnowboardState";
import type { PhysicsRef } from "../useSnowboardPhysics";
import { GlbModel } from "./GlbModel";

function pickObstacle(): ObstacleAsset["id"] {
  const total = OBSTACLES.reduce((s, o) => s + o.spawnWeight, 0);
  let roll = Math.random() * total;
  for (const o of OBSTACLES) {
    roll -= o.spawnWeight;
    if (roll <= 0) return o.id;
  }
  return OBSTACLES[0]!.id;
}

function pickCollectible(): CollectibleAsset["id"] {
  const total = COLLECTIBLES.reduce((s, c) => s + c.spawnWeight, 0);
  let roll = Math.random() * total;
  for (const c of COLLECTIBLES) {
    roll -= c.spawnWeight;
    if (roll <= 0) return c.id;
  }
  return COLLECTIBLES[0]!.id;
}

function lineSpread(spread = 0.85) {
  return (Math.random() * 2 - 1) * PISTE_HALF_WIDTH * spread;
}

/**
 * Movimento 100% em refs — React só atualiza lista de IDs no spawn/despawn.
 * Etapa 7: spawns seguem a linha selecionada; Race limita gates.
 */
export function WorldEntities({ physicsRef }: { physicsRef: PhysicsRef }) {
  const bag = useRef<SpawnedEntity[]>([]);
  const [ids, setIds] = useState<string[]>([]);
  const groups = useRef(new Map<string, Group>());
  const spawnT = useRef(0);
  const gateT = useRef(0);
  const gatesSpawned = useRef(0);
  const status = useSnowboardState((s) => s.status);
  const gameMode = useSnowboardState((s) => s.gameMode);
  const lineId = useSnowboardState((s) => s.lineId);
  const gatesTotal = useSnowboardState((s) => s.gatesTotal);
  const passGate = useSnowboardState((s) => s.passGate);
  const missGate = useSnowboardState((s) => s.missGate);
  const applyHit = useSnowboardState((s) => s.applyHit);
  const addScore = useSnowboardState((s) => s.addScore);

  useEffect(() => {
    if (status === "PLAYING") {
      bag.current = [];
      setIds([]);
      spawnT.current = gameMode === "race" ? 2.2 : 1.5;
      gateT.current = gameMode === "race" ? 2.5 : 4;
      gatesSpawned.current = 0;
    }
  }, [status, gameMode]);

  useFrame((_, delta) => {
    if (status !== "PLAYING" || SANDBOX_OPEN) return;
    const playerX = physicsRef.current.playerX;
    const scroll = physicsRef.current.worldScroll;
    const playerZ = -scroll;
    const isRace = gameMode === "race";
    let listChanged = false;

    spawnT.current += delta;
    gateT.current += delta;

    const itemInterval = isRace ? SPAWN_INTERVAL_SEC * 1.55 : SPAWN_INTERVAL_SEC;
    if (spawnT.current >= itemInterval) {
      spawnT.current = 0;
      const id = nextEntityId();
      const threeZ = playerZ - 52;
      const hmZ = -threeZ;
      const center = sampleLineCenterX(hmZ, lineId);
      const obstacleChance = isRace ? 0.1 : 0.18;
      if (Math.random() < obstacleChance) {
        const x = center + lineSpread(0.9);
        bag.current.push({
          id,
          kind: "obstacle",
          assetId: pickObstacle(),
          x,
          z: threeZ,
          lockedY: sampleDecorHeight(x, hmZ) + 0.45,
          collected: false,
        });
      } else {
        const x = center + lineSpread(0.8);
        bag.current.push({
          id,
          kind: "collectible",
          assetId: pickCollectible(),
          x,
          z: threeZ,
          lockedY: sampleDecorHeight(x, hmZ) + 0.65,
          collected: false,
        });
      }
      listChanged = true;
    }

    const gateInterval = isRace ? RACE_GATE_INTERVAL_SEC : GATE_INTERVAL_SEC;
    const canSpawnGate = !isRace || gatesSpawned.current < gatesTotal;
    if (canSpawnGate && gateT.current >= gateInterval) {
      gateT.current = 0;
      gatesSpawned.current += 1;
      const threeZ = playerZ - 55;
      const hmZ = -threeZ;
      const x =
        sampleLineCenterX(hmZ, lineId) +
        (isRace ? lineSpread(0.2) : lineSpread(0.55));
      bag.current.push({
        id: nextEntityId(),
        kind: "gate",
        x,
        z: threeZ,
        lockedY: sampleDecorHeight(x, hmZ) + 1.15,
        collected: false,
        gateIndex: gatesSpawned.current,
      });
      listChanged = true;
    }

    const kept: SpawnedEntity[] = [];
    for (const e of bag.current) {
      if (e.collected) continue;

      // Atrás do jogador → remove / miss gate
      if (e.z > playerZ + HIT_Z + 0.35) {
        if (e.kind === "gate") missGate();
        listChanged = true;
        continue;
      }
      if (e.z > playerZ + 20) {
        listChanged = true;
        continue;
      }

      const g = groups.current.get(e.id);
      if (g) {
        const hmZ = -e.z;
        const yTarget =
          sampleDecorHeight(e.x, hmZ) +
          (e.kind === "gate" ? 1.15 : e.kind === "obstacle" ? 0.45 : 0.65);
        if (e.lockedY == null) e.lockedY = yTarget;
        else e.lockedY += (yTarget - e.lockedY) * 0.1;
        g.position.set(e.x, e.lockedY, e.z);
        g.visible = true;
        if (e.kind === "collectible") {
          g.rotation.y += delta * 1.2;
        }
      }

      if (Math.abs(e.z - playerZ) <= HIT_Z) {
        const radius = e.kind === "gate" ? HIT_RADIUS * 2.6 : HIT_RADIUS;
        if (Math.abs(e.x - playerX) <= radius) {
          e.collected = true;
          listChanged = true;
          if (e.kind === "gate") {
            passGate();
          } else if (e.kind === "obstacle" && e.assetId && isObstacleAsset(e.assetId)) {
            applyHit(OBSTACLES_BY_ID[e.assetId]?.timePenalty ?? 3);
          } else if (
            e.kind === "collectible" &&
            e.assetId &&
            isCollectibleAsset(e.assetId)
          ) {
            const c = COLLECTIBLES_BY_ID[e.assetId];
            if (c) {
              addScore(c.points);
              if (!isRace) {
                useSnowboardState.setState((s) => ({
                  timeLeft: s.timeLeft + c.timeBonus,
                }));
              }
            }
          }
          continue;
        }
      }

      kept.push(e);
    }

    bag.current = kept;
    if (listChanged) {
      setIds(kept.map((e) => e.id));
    }
  });

  return (
    <>
      {ids.map((id) => {
        const e = bag.current.find((x) => x.id === id);
        if (!e) return null;
        return (
          <group
            key={id}
            ref={(el) => {
              if (el) groups.current.set(id, el);
              else groups.current.delete(id);
            }}
          >
            <EntityVisual entity={e} race={gameMode === "race"} />
          </group>
        );
      })}
    </>
  );
}

function EntityVisual({
  entity,
  race,
}: {
  entity: SpawnedEntity;
  race: boolean;
}) {
  if (entity.kind === "gate") {
    const color = race ? "#fbbf24" : "#7dd3fc";
    const emissive = race ? "#f59e0b" : "#38bdf8";
    return (
      <>
        <mesh position={[-2.25, 0.75, 0]}>
          <boxGeometry args={[0.24, 2.4, 0.24]} />
          <meshStandardMaterial
            color={color}
            transparent
            opacity={0.6}
            emissive={emissive}
            emissiveIntensity={0.45}
          />
        </mesh>
        <mesh position={[2.25, 0.75, 0]}>
          <boxGeometry args={[0.24, 2.4, 0.24]} />
          <meshStandardMaterial
            color={color}
            transparent
            opacity={0.6}
            emissive={emissive}
            emissiveIntensity={0.45}
          />
        </mesh>
        <mesh position={[0, 2.05, 0]}>
          <boxGeometry args={[4.7, 0.2, 0.2]} />
          <meshStandardMaterial
            color={race ? "#fde68a" : "#bae6fd"}
            transparent
            opacity={0.7}
            emissive={emissive}
            emissiveIntensity={0.5}
          />
        </mesh>
      </>
    );
  }

  if (entity.kind === "obstacle" && entity.assetId && isObstacleAsset(entity.assetId)) {
    const asset = OBSTACLES_BY_ID[entity.assetId];
    if (!asset) return null;
    return (
      <GlbModel
        path={asset.path}
        transform={asset.transform}
        emissiveTint={asset.emissiveTint}
        castShadow={false}
        receiveShadow={false}
      />
    );
  }

  if (
    entity.kind === "collectible" &&
    entity.assetId &&
    isCollectibleAsset(entity.assetId)
  ) {
    const asset = COLLECTIBLES_BY_ID[entity.assetId];
    if (!asset) return null;
    return (
      <GlbModel
        path={asset.path}
        transform={asset.transform}
        castShadow={false}
        receiveShadow={false}
      />
    );
  }

  return null;
}
