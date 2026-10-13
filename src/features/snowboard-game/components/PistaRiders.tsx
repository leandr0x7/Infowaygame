"use client";

import { useMemo, useRef, useState } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { BOARDS, CHARACTERS } from "../config/assets";
import { CHEGADA_SCROLL, MAX_SPEED, RIDE_SPAWN_SCROLL } from "../constants";
import { setNpcColliders, type NpcCollider } from "../lib/npcColliders";
import { sampleGroundSurfaceY } from "../lib/terrainRaycast";
import type { PhysicsRef, PhysicsSnapshot } from "../useSnowboardPhysics";
import { CarveTrail } from "./CarveTrail";
import { SnowboardBoard } from "./SnowboardBoard";
import { SnowboardCharacter, type PoseDrive } from "./SnowboardCharacter";
import { SnowSpray } from "./SnowSpray";

/** Quantos riders descem junto com o jogador. */
const QTD = 8;
/** Some atrás do jogador e reaparece lá na frente. */
const ATRAS = 60;
const FRENTE_MIN = 35;
const FRENTE_MAX = 220;
const G = 14;

const RIDERS = CHARACTERS.filter((c) => c.rig === "infoplay" && c.id !== "rider-explorador");
const PRANCHAS = BOARDS.filter((b) => !b.preservePbr).slice(0, 6);

type Bot = {
  s: number;
  lane: number;
  amp: number;
  /** Comprimento de uma curva completa (S) ao longo da descida */
  onda: number;
  fase: number;
  speed: number;
};

function novoBot(i: number, sBase: number): Bot {
  return {
    s: sBase,
    // Dentro do corredor da pista (|x| ≲ 24): fora dele há árvores
    lane: (i % 2 ? 1 : -1) * (4 + ((i * 7) % 11)),
    amp: 4 + ((i * 13) % 5),
    onda: 34 + ((i * 17) % 22),
    fase: i * 1.9,
    // Um pouco mais lentos que o jogador embalado: ele os alcança e passa
    speed: 8 + ((i * 7) % 6),
  };
}

/**
 * Riders animados na pista: cada um desce fazendo curvas em S. A inclinação
 * vem da física da curva (tan θ = v·ω/g), agacham no ápice e abrem os braços
 * pelo mesmo RiderRig do jogador, com spray e rastro na neve.
 */
export function PistaRiders({ physicsRef, playing }: { physicsRef: PhysicsRef; playing: boolean }) {
  const colisores = useRef<NpcCollider[]>(Array.from({ length: QTD }, () => ({ x: 0, scroll: -1e4, radius: 0.85 })));

  useFrame(() => {
    if (!playing) {
      setNpcColliders([]);
      return;
    }
    setNpcColliders(colisores.current);
  });

  if (RIDERS.length === 0 || PRANCHAS.length === 0) return null;
  return (
    <group>
      {Array.from({ length: QTD }, (_, i) => (
        <PistaRider
          key={i}
          i={i}
          physicsRef={physicsRef}
          playing={playing}
          colisor={colisores.current[i]!}
        />
      ))}
    </group>
  );
}

function PistaRider({
  i,
  physicsRef,
  playing,
  colisor,
}: {
  i: number;
  physicsRef: PhysicsRef;
  playing: boolean;
  colisor: NpcCollider;
}) {
  const character = RIDERS[i % RIDERS.length]!;
  const board = PRANCHAS[(i * 3) % PRANCHAS.length]!;
  const raiz = useRef<THREE.Group>(null);
  const inclina = useRef<THREE.Group>(null);
  const [deckY, setDeckY] = useState(0.1);
  const bot = useRef<Bot>(novoBot(i, RIDE_SPAWN_SCROLL + 30 + i * 70));
  const pose = useRef<PoseDrive>({
    airborne: false,
    airHeight: 0,
    lean: 0,
    slip: 0.1,
    brake: 0,
    grinding: false,
    justJumped: false,
    compression: 0,
    speed01: 0.3,
    turn: 0,
    tuck: false,
  });
  // Snapshot "de mentira" para reaproveitar spray e rastro do jogador
  const snap = useMemo(
    () => ({ current: { ...physicsRef.current, justJumped: false, justLanded: false, airborne: false } as PhysicsSnapshot }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    []
  );
  const yawAnt = useRef(0);
  const yawVel = useRef(0);

  useFrame((_, delta) => {
    const g = raiz.current;
    if (!g || !playing) return;
    const dt = Math.min(delta, 0.05);
    const b = bot.current;
    const ps = physicsRef.current.worldScroll;

    // Recicla: ficou para trás (ou passou da chegada) → reaparece à frente
    if (b.s < ps - ATRAS || b.s > CHEGADA_SCROLL - 10) {
      const ahead = ps + FRENTE_MIN + Math.random() * (FRENTE_MAX - FRENTE_MIN);
      Object.assign(b, novoBot(i + Math.floor(Math.random() * 50), Math.min(ahead, CHEGADA_SCROLL - 40)));
      b.fase = Math.random() * 6.28; // o salto de posição já quebra o rastro
    }

    // S: x = lane + amp·sen(2π s/onda) → direção e curvatura da trajetória
    b.s += b.speed * dt;
    const k = (2 * Math.PI) / b.onda;
    const a = k * b.s + b.fase;
    const x = b.lane + b.amp * Math.sin(a);
    const dxds = b.amp * k * Math.cos(a);
    const yaw = Math.atan(dxds);
    let dYaw = yaw - yawAnt.current;
    if (Math.abs(dYaw) > 1) dYaw = 0;
    yawAnt.current = yaw;
    yawVel.current += ((dt > 0 ? dYaw / dt : 0) - yawVel.current) * Math.min(1, 8 * dt);

    const y = sampleGroundSurfaceY(x, b.s);
    // Inclinação física da curva + o quanto "carrega" a borda (agacha no ápice)
    const lean = THREE.MathUtils.clamp(-Math.atan2(b.speed * yawVel.current, G), -0.75, 0.75);
    const carga = Math.min(1, Math.abs(lean) / 0.6);

    g.position.set(x, y, -b.s);
    g.rotation.set(0, -yaw + Math.PI, 0);
    // Pitch da encosta (chão à frente/atrás) para a prancha assentar
    const yF = sampleGroundSurfaceY(x + Math.sin(yaw) * 0.8, b.s + Math.cos(yaw) * 0.8);
    const yB = sampleGroundSurfaceY(x - Math.sin(yaw) * 0.8, b.s - Math.cos(yaw) * 0.8);
    if (inclina.current) {
      inclina.current.rotation.set(Math.atan2(yB - yF, 1.6), 0, lean * 0.55);
    }

    const pd = pose.current;
    pd.lean = lean;
    pd.turn = yawVel.current;
    pd.compression = carga * 0.35;
    pd.speed01 = Math.min(1, b.speed / MAX_SPEED);
    pd.slip = 0.05 + carga * 0.2;

    // Spray/rastro: mesmo formato do snapshot do jogador
    const sp = snap.current;
    sp.playerX = x;
    sp.playerY = y;
    sp.worldScroll = b.s;
    sp.yaw = yaw;
    sp.yawVel = yawVel.current;
    sp.speed = b.speed;
    sp.lean = lean;
    sp.slip = pd.slip;
    sp.normalX = 0;
    sp.normalY = 1;
    sp.normalZ = 0;
    sp.snowType = "packed";

    colisor.x = x;
    colisor.scroll = b.s;
    g.visible = b.s > ps - ATRAS && b.s < ps + FRENTE_MAX + 40;
  });

  return (
    <>
      <group ref={raiz} visible={false}>
        <group ref={inclina}>
          <SnowboardBoard board={board} onDeckReady={setDeckY} />
          <SnowboardCharacter character={character} poseRef={pose} deckY={deckY} />
        </group>
      </group>
      {playing && <SnowSpray physicsRef={snap} />}
      <CarveTrail physicsRef={snap} playing={playing} />
    </>
  );
}
