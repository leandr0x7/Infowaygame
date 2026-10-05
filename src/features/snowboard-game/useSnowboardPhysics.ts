"use client";

import { useCallback, useEffect, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import {
  AIR_ROT_DAMP,
  BOTH_BUTTONS_JUMP_CHARGE,
  BOTH_JUMP_WINDOW_MS,
  FLIP_RATE,
  FLOW_GAIN_PER_SEC,
  FLOW_MAX,
  GRIND_MIN_SPEED,
  GRIND_MOUNT_DIST,
  GRIP_CARVE,
  GRIP_SKID,
  INITIAL_SPEED,
  MANEUVER_COOLDOWN,
  MAX_SPEED,
  PLAYER_GROUND_OFFSET,
  PLAYER_LEAN_MAX,
  PLAYER_SLOPE_TILT_MAX,
  SHIMMY_ACCEL,
  SHIMMY_ENERGY_DECAY,
  SHIMMY_SEEK_LATERAL,
  SHIMMY_ENERGY_MAX,
  SHIMMY_ENERGY_STEP,
  SHIMMY_WINDOW_MS,
  STOP_SPEED,
  POP_CHARGE_MIN,
  POP_CHARGE_RATE,
  POP_CROUCH,
  POP_FORWARD_FRAC,
  POP_IMPULSE_MAX,
  POP_IMPULSE_MIN,
  SKID_STEER_THRESH,
  SNOW_FLOW_MUL,
  SNOW_GRIP_MUL,
  SNOW_SPRAY_MUL,
  SURFACE_FRICTION,
  START_SCROLL,
  RUN_FINISH_SCROLL,
  RESORT_MAP_GLB,
  RIDE_END_SCROLL,
  RIDE_SPAWN_SCROLL,
  SANDBOX_OPEN,
  STEER_SMOOTH,
  TRACK_HALF_WIDTH,
  TERRAIN_SURFACE_CLEARANCE,
  type SnowType,
} from "./constants";
import {
  sampleBank,
  sampleGrindRail,
  sampleHalfpipeEnvelope,
  sampleHeightFast,
  sampleNormal,
  sampleRampBoost,
  sampleSnowType,
} from "./lib/heightmap";
import {
  isTerrainReady,
  sampleGroundHit,
  sampleGroundSurfaceY,
} from "./lib/terrainRaycast";
import { queryPropHit } from "./lib/propColliders";
import { punchTree, isTreeColliderId } from "./lib/treeReaction";
import { queryNpcSoftHit } from "./lib/npcColliders";
import { wrapPi } from "./lib/trickScore";
import {
  AIR_G,
  AIR_SPIN_RATE,
  BRAKE_TURN_RATE,
  boardMisalign,
  kickVy,
  landingGrade,
  shouldTakeOff,
  spinDegrees,
  trickBonus,
} from "./lib/airDynamics";
import { emitSplash, sfx } from "./lib/fxBus";
import { emitPickupPopup } from "./components/PickupPopups";
import { useSnowboardProgress } from "./useSnowboardProgress";
import {
  AIR_DRAG_K,
  BRAKE_DECEL,
  EDGE_GRIP,
  EDGE_GRIP_BRAKE,
  HOCKEY_DECEL,
  SLOPE_GRAVITY,
  SNOW_MU,
  TUCK_DRAG_MUL,
  TURN_RATE,
  TURN_RESPONSE,
  stepGround,
} from "./lib/rideDynamics";
import { challengeTracker } from "./lib/freerideChallenge";
import {
  registerManeuverHandlers,
  type LandingGrade,
  type ManeuverId,
} from "./maneuverBridge";
import { useScoreSystem } from "./useScoreSystem";
import { useSnowboardState } from "./useSnowboardState";

export type { ManeuverId, LandingGrade };

export interface PhysicsSnapshot {
  playerX: number;
  playerY: number;
  yaw: number;
  yawVel: number;
  speed: number;
  flow: number;
  worldScroll: number;
  steer: number;
  airborne: boolean;
  airHeight: number;
  justJumped: boolean;
  justLanded: boolean;
  /** Yaw trick (spin) */
  spin: number;
  /** Pitch trick (flip) */
  flip: number;
  /** Roll trick (cork) */
  cork: number;
  /** 0…1 carga do ollie */
  popCharge: number;
  tuck: boolean;
  trickLabel: string | null;
  landingGrade: LandingGrade | null;
  lean: number;
  pitch: number;
  compression: number;
  slopePitch: number;
  slopeRoll: number;
  normalX: number;
  normalY: number;
  normalZ: number;
  slip: number;
  /** 0…1 prancha atravessada (freio) */
  brake: number;
  /** Intensidade do gelo arremessado */
  spray: number;
  /** Lado do spray (−1 esq / +1 dir) */
  spraySide: number;
  /** Etapa 9 */
  snowType: SnowType;
  grinding: boolean;
  inHalfpipe: boolean;
  /** Pedido de shake (avalanche etc.) — CameraFollow consome */
  shakeBoost: number;
  /** >0: soterrado pela avalanche (s restantes) — sem controle até renascer */
  buried: number;
}

function groundContactY(x: number, worldZ: number, normalY: number): number {
  const surface = sampleGroundSurfaceY(x, worldZ);
  const clearance =
    TERRAIN_SURFACE_CLEARANCE / Math.max(0.55, Math.max(0.2, normalY));
  return surface + clearance;
}

function blankSnap(): PhysicsSnapshot {
  const n = sampleNormal(0, RIDE_SPAWN_SCROLL);
  return {
    playerX: 0,
    playerY: groundContactY(0, RIDE_SPAWN_SCROLL, n.y),
    yaw: 0,
    yawVel: 0,
    speed: INITIAL_SPEED,
    flow: 0.35,
    worldScroll: RIDE_SPAWN_SCROLL,
    steer: 0,
    airborne: false,
    airHeight: 0,
    justJumped: false,
    justLanded: false,
    spin: 0,
    flip: 0,
    cork: 0,
    popCharge: 0,
    tuck: false,
    trickLabel: null,
    landingGrade: null,
    lean: 0,
    pitch: 0,
    compression: 0,
    slopePitch: Math.atan2(n.z, n.y),
    slopeRoll: Math.atan2(-n.x, n.y),
    normalX: n.x,
    normalY: n.y,
    normalZ: -n.z,
    buried: 0,
    slip: 0,
    brake: 0,
    spray: 0,
    spraySide: 1,
    snowType: "packed",
    grinding: false,
    inHalfpipe: false,
    shakeBoost: 0,
  };
}

export function useSnowboardPhysics(enabled: boolean) {
  const { scoreRail } = useScoreSystem();
  const snap = useRef<PhysicsSnapshot>(blankSnap());
  const keys = useRef({
    left: false,
    right: false,
    up: false,
    down: false,
    tuck: false,
    spinL: false,
    spinR: false,
    brake: false,
  });
  const displayAcc = useRef(0);
  const comboAcc = useRef(0);
  const vy = useRef(0);
  const cooldown = useRef(0);
  const spinVel = useRef(0);
  const flipVel = useRef(0);
  const corkVel = useRef(0);
  const popCharging = useRef(false);
  const airSpins = useRef(0);
  const airTime = useRef(0);
  const airTravel = useRef(0);
  const trickTimer = useRef(0);
  const playArmed = useRef(false);
  const lateralVel = useRef(0);
  /** Velocidade 2D no mundo (x lateral, s = scroll morro abaixo). */
  const vel = useRef({ x: 0, s: INITIAL_SPEED });
  const boardVel = useRef({ f: 0, l: 0 });
  const lastSpeed = useRef(INITIAL_SPEED);
  /** Velocidade vertical do chão sob o rider (rampa/crista → voo). */
  const groundVy = useRef(0);
  const prevGroundY = useRef<number | null>(null);
  /** Giro acumulado no ar (rad) para pontuar 180/360. */
  const airSpinTotal = useRef(0);
  /** Borda do freio forte (respingo na tela só na entrada do hockey stop). */
  const brakeHigh = useRef(false);
  const grindLenAcc = useRef(0);
  const elapsedAcc = useRef(0);
  const lastShimmySide = useRef<"left" | "right" | null>(null);
  const lastShimmyAt = useRef(0);
  const bothJumpLatch = useRef(false);
  const shimmyEnergy = useRef(0);
  const leftPressAt = useRef(0);
  const rightPressAt = useRef(0);
  const setPhysicsDisplay = useSnowboardState((s) => s.setPhysicsDisplay);
  const grantBonusRaw = useSnowboardState((s) => s.grantBonus);
  const grantBonus = useCallback(
    (n: number, opts?: { buildCombo?: boolean }) => {
      if (SANDBOX_OPEN) return;
      grantBonusRaw(n, opts);
    },
    [grantBonusRaw]
  );
  const status = useSnowboardState((s) => s.status);

  const doPop = useCallback(
    (charge: number, label = "Ollie!") => {
      const p = snap.current;
      if ((p.airborne && !p.grinding) || status !== "PLAYING") return;
      const c = Math.max(POP_CHARGE_MIN, Math.min(1, charge));
      const impulse = POP_IMPULSE_MIN + (POP_IMPULSE_MAX - POP_IMPULSE_MIN) * c;
      const grindBoost = p.grinding ? 1.15 : 1;
      if (p.grinding) {
        p.grinding = false;
        p.trickLabel = "Grind → Pop!";
        grantBonus(18, { buildCombo: true });
      }
      p.airborne = true;
      p.justJumped = true;
      p.justLanded = false;
      p.landingGrade = null;
      const saltoMul = 1 + useSnowboardProgress.getState().melhorias.salto * 0.08;
      vy.current =
        Math.max(0, groundVy.current) +
        impulse * (0.85 + (Math.abs(p.speed) / MAX_SPEED) * 0.4) * grindBoost * saltoMul;
      airSpinTotal.current = 0;
      // Cancela derrapagem: no ar o deslocamento segue só o nariz da prancha
      lateralVel.current = 0;
      // Empurrão horizontal na direção que a prancha aponta (yaw)
      const noseDir = Math.abs(p.speed) > 0.2 ? Math.sign(p.speed) : 1;
      const forwardBoost = impulse * POP_FORWARD_FRAC * grindBoost;
      p.speed =
        noseDir *
        Math.max(Math.abs(p.speed) + forwardBoost * 0.35, forwardBoost);
      p.airHeight = 0.06;
      p.popCharge = 0;
      p.compression = 0;
      airSpins.current = 0;
      airTime.current = 0;
      airTravel.current = 0;
      if (!p.trickLabel || p.trickLabel === "Ollie!") p.trickLabel = label;
      trickTimer.current = 0.85;
      cooldown.current = MANEUVER_COOLDOWN;
      grantBonus(Math.round(8 + c * 10), { buildCombo: false });
    },
    [grantBonus, status]
  );

  /** Esq/Dir: sozinho vira; os dois juntos = pulo; alternar = rebolada (impulso). */
  const applySteer = useCallback(
    (side: "left" | "right", down: boolean) => {
      const k = keys.current;
      if (down) {
        const now = performance.now();
        if (side === "left") {
          k.left = true;
          leftPressAt.current = now;
        } else {
          k.right = true;
          rightPressAt.current = now;
        }

        if (k.left && k.right) {
          const syncGap = Math.abs(leftPressAt.current - rightPressAt.current);
          if (syncGap <= BOTH_JUMP_WINDOW_MS && !bothJumpLatch.current) {
            bothJumpLatch.current = true;
            popCharging.current = false;
            const charge = Math.max(
              BOTH_BUTTONS_JUMP_CHARGE,
              snap.current.popCharge || BOTH_BUTTONS_JUMP_CHARGE
            );
            doPop(charge, "Ollie!");
            snap.current.popCharge = 0;
            return;
          }
          // Sobreposição na rebolada: ainda conta impulso se alternou de lado
          if (
            lastShimmySide.current &&
            lastShimmySide.current !== side &&
            now - lastShimmyAt.current < SHIMMY_WINDOW_MS
          ) {
            shimmyEnergy.current = Math.min(
              SHIMMY_ENERGY_MAX,
              shimmyEnergy.current + SHIMMY_ENERGY_STEP
            );
            if (!snap.current.airborne && !snap.current.grinding) {
              snap.current.trickLabel = "Rebolada!";
              trickTimer.current = 0.4;
            }
          }
          lastShimmySide.current = side;
          lastShimmyAt.current = now;
          return;
        }

        if (
          lastShimmySide.current &&
          lastShimmySide.current !== side &&
          now - lastShimmyAt.current < SHIMMY_WINDOW_MS
        ) {
          shimmyEnergy.current = Math.min(
            SHIMMY_ENERGY_MAX,
            shimmyEnergy.current + SHIMMY_ENERGY_STEP
          );
          if (!snap.current.airborne && !snap.current.grinding) {
            snap.current.trickLabel = "Rebolada!";
            trickTimer.current = 0.4;
          }
        }
        lastShimmySide.current = side;
        lastShimmyAt.current = now;
        return;
      }

      if (side === "left") k.left = false;
      else k.right = false;
      if (!k.left || !k.right) bothJumpLatch.current = false;
    },
    [doPop]
  );

  const triggerManeuver = useCallback(
    (id: ManeuverId) => {
      if (!enabled || status !== "PLAYING") return;
      const p = snap.current;

      if (id === "jump") {
        if (p.airborne) return;
        popCharging.current = true;
        return;
      }
      if (id === "jump_tap") {
        if (p.airborne) return;
        popCharging.current = false;
        doPop(0.55, "Ollie!");
        return;
      }
      if (id === "brake") {
        keys.current.brake = true;
        return;
      }
      if (id === "steer_left") {
        applySteer("left", true);
        return;
      }
      if (id === "steer_right") {
        applySteer("right", true);
        return;
      }

      if (id === "spin_left") {
        keys.current.spinL = true;
        if (!p.airborne && p.airHeight < 0.05 && cooldown.current <= 0) {
          doPop(0.35, "Spin ←");
        }
        return;
      }
      if (id === "spin_right") {
        keys.current.spinR = true;
        if (!p.airborne && p.airHeight < 0.05 && cooldown.current <= 0) {
          doPop(0.35, "Spin →");
        }
        return;
      }
      if (id === "flip_front") {
        keys.current.up = true;
        if (!p.airborne && cooldown.current <= 0) doPop(0.4, "Flip!");
        return;
      }
      if (id === "flip_back") {
        keys.current.down = true;
        if (!p.airborne && cooldown.current <= 0) doPop(0.4, "Flip!");
        return;
      }

      if (id === "tuck") {
        keys.current.tuck = true;
        p.tuck = true;
        p.trickLabel = "Tuck";
        trickTimer.current = 0.4;
      }
    },
    [enabled, status, doPop, applySteer]
  );

  const releaseManeuver = useCallback(
    (id: ManeuverId) => {
      if (id === "tuck") {
        keys.current.tuck = false;
        snap.current.tuck = false;
      }
      if (id === "brake") keys.current.brake = false;
      if (id === "steer_left") applySteer("left", false);
      if (id === "steer_right") applySteer("right", false);
      if (id === "spin_left") keys.current.spinL = false;
      if (id === "spin_right") keys.current.spinR = false;
      if (id === "flip_front") keys.current.up = false;
      if (id === "flip_back") keys.current.down = false;
      if (id === "jump") {
        if (popCharging.current && !snap.current.airborne) {
          const charge = Math.max(snap.current.popCharge, POP_CHARGE_MIN);
          popCharging.current = false;
          doPop(charge);
        } else {
          popCharging.current = false;
          snap.current.popCharge = 0;
        }
      }
    },
    [doPop, applySteer]
  );

  useEffect(() => {
    registerManeuverHandlers(triggerManeuver, releaseManeuver);
    return () => registerManeuverHandlers(() => {}, () => {});
  }, [triggerManeuver, releaseManeuver]);

  useEffect(() => {
    const onDown = (e: KeyboardEvent) => {
      if (e.repeat) return;
      if (e.key === "ArrowLeft" || e.key === "a" || e.key === "A") {
        applySteer("left", true);
      }
      if (e.key === "ArrowRight" || e.key === "d" || e.key === "D") {
        applySteer("right", true);
      }
      if (e.key === "ArrowUp" || e.key === "w" || e.key === "W") {
        if (snap.current.airborne) keys.current.up = true;
      }
      if (e.key === "ArrowDown" || e.key === "s" || e.key === "S") {
        if (snap.current.airborne) keys.current.down = true;
        else keys.current.brake = true;
      }
      if (e.key === " ") {
        e.preventDefault();
        triggerManeuver("jump");
      }
      if (e.key === "q" || e.key === "Q") triggerManeuver("spin_left");
      if (e.key === "e" || e.key === "E") triggerManeuver("spin_right");
      if (e.key === "Shift") triggerManeuver("tuck");
    };
    const onUp = (e: KeyboardEvent) => {
      if (e.key === "ArrowLeft" || e.key === "a" || e.key === "A") {
        applySteer("left", false);
      }
      if (e.key === "ArrowRight" || e.key === "d" || e.key === "D") {
        applySteer("right", false);
      }
      if (e.key === "ArrowUp" || e.key === "w" || e.key === "W") keys.current.up = false;
      if (e.key === "ArrowDown" || e.key === "s" || e.key === "S") {
        keys.current.down = false;
        keys.current.brake = false;
      }
      if (e.key === " ") {
        e.preventDefault();
        releaseManeuver("jump");
      }
      if (e.key === "q" || e.key === "Q") releaseManeuver("spin_left");
      if (e.key === "e" || e.key === "E") releaseManeuver("spin_right");
      if (e.key === "Shift") releaseManeuver("tuck");
    };
    window.addEventListener("keydown", onDown);
    window.addEventListener("keyup", onUp);
    return () => {
      window.removeEventListener("keydown", onDown);
      window.removeEventListener("keyup", onUp);
    };
  }, [triggerManeuver, releaseManeuver, applySteer]);

  useFrame((_, delta) => {
    if (status === "PLAYING" && !playArmed.current) {
      // Sem o deck registrado o raycast cai no fallback analítico (~100 abaixo)
      // e o rider despenca antes do GLB montar.
      if (RESORT_MAP_GLB && !isTerrainReady()) return;
      snap.current = blankSnap();
      vy.current = 0;
      cooldown.current = 0;
      spinVel.current = 0;
      flipVel.current = 0;
      corkVel.current = 0;
      popCharging.current = false;
      airSpins.current = 0;
      airTime.current = 0;
      airTravel.current = 0;
      trickTimer.current = 0;
      grindLenAcc.current = 0;
      lateralVel.current = 0;
      vel.current = { x: 0, s: INITIAL_SPEED };
      lastSpeed.current = INITIAL_SPEED;
      shimmyEnergy.current = 0;
      bothJumpLatch.current = false;
      lastShimmySide.current = null;
      lastShimmyAt.current = 0;
      keys.current.tuck = false;
      keys.current.brake = false;
      keys.current.left = false;
      keys.current.right = false;
      keys.current.spinL = false;
      keys.current.spinR = false;
      keys.current.up = false;
      keys.current.down = false;
      if (!SANDBOX_OPEN) challengeTracker.reset();
      playArmed.current = true;
    }
    if (status !== "PLAYING") {
      playArmed.current = false;
    }

    if (!enabled || status !== "PLAYING") return;
    const dt = Math.min(delta, 0.033);
    const p = snap.current;
    // Soterrado: sem controle, afunda na neve; AvalancheChase faz renascer
    if (p.buried > 0) {
      p.buried = Math.max(0, p.buried - dt);
      vel.current.x = 0;
      vel.current.s = 0;
      p.speed = 0;
      lastSpeed.current = 0;
      vy.current = 0;
      p.airborne = false;
      p.airHeight = 0;
      p.grinding = false;
      p.steer = 0;
      p.yawVel = 0;
      p.trickLabel = null;
      const sink = groundContactY(p.playerX, p.worldScroll, 1) - 1.8;
      p.playerY += (sink - p.playerY) * Math.min(1, 2.2 * dt);
      return;
    }
    const prevX = p.playerX;
    const prevScroll = p.worldScroll;
    if (!SANDBOX_OPEN) {
      challengeTracker.recordTick(dt, {
        speed: p.speed,
        steer: p.steer,
        tuck: p.tuck,
      });
    }
    p.justJumped = false;
    p.justLanded = false;
    cooldown.current = Math.max(0, cooldown.current - dt);
    if (trickTimer.current > 0) {
      trickTimer.current -= dt;
      if (trickTimer.current <= 0) {
        p.trickLabel = null;
        p.landingGrade = null;
      }
    }

    // —— Pop charge (segurar) ——
    if (popCharging.current && !p.airborne) {
      p.popCharge = Math.min(1, p.popCharge + POP_CHARGE_RATE * dt);
      p.compression = Math.max(p.compression, p.popCharge * POP_CROUCH);
      if (p.popCharge >= 1) {
        popCharging.current = false;
        doPop(1, "Max Pop!");
      }
    } else if (!p.airborne && p.popCharge > 0 && !popCharging.current) {
      p.popCharge = Math.max(0, p.popCharge - dt * 3);
    }

    // —— Input suave ——
    let steerInput = 0;
    if (keys.current.left) steerInput -= 1;
    if (keys.current.right) steerInput += 1;
    const pullBrake = keys.current.brake && !p.airborne && !p.grinding;
    // No ar: ← → (e Q/E) giram a prancha — 180°, 360°…
    if (p.airborne) {
      if (keys.current.spinL) steerInput = -1;
      if (keys.current.spinR) steerInput = 1;
    }
    p.steer += (steerInput - p.steer) * Math.min(1, STEER_SMOOTH * dt);
    p.tuck = keys.current.tuck;

    // —— Yaw livre (360°): a prancha aponta pra qualquer lado, inclusive morro acima ——
    const v = vel.current;
    const vAbs = Math.hypot(v.x, v.s);
    // Devagar gira mais rápido (pivot); rápido abre a curva
    const turnMax =
      TURN_RATE * (vAbs < 3 ? 1.35 : 1 - 0.35 * Math.min(1, vAbs / MAX_SPEED));
    const mel = useSnowboardProgress.getState().melhorias;
    let targetYawVel = p.airborne
      ? p.steer * AIR_SPIN_RATE
      : p.steer * turnMax * (1 + mel.controle * 0.06);
    // Freio = hockey stop: a prancha atravessa o movimento (pro lado mais perto)
    if (pullBrake && vAbs > 2) {
      const head = Math.atan2(v.x, v.s);
      const a = wrapPi(head + Math.PI / 2 - p.yaw);
      const b = wrapPi(head - Math.PI / 2 - p.yaw);
      const d = Math.abs(a) < Math.abs(b) ? a : b;
      targetYawVel = Math.max(-BRAKE_TURN_RATE, Math.min(BRAKE_TURN_RATE, d * 8));
    }
    p.yawVel += (targetYawVel - p.yawVel) * Math.min(1, (p.airborne ? 10 : TURN_RESPONSE) * dt);
    if (p.airborne) airSpinTotal.current += p.yawVel * dt;
    p.yaw = wrapPi(p.yaw + p.yawVel * dt);

    // —— Rotação 3 eixos (ar) ——
    if (p.airborne) {
      if (keys.current.up) flipVel.current = FLIP_RATE;
      else if (keys.current.down) flipVel.current = -FLIP_RATE;

      p.spin += spinVel.current * dt;
      p.flip += flipVel.current * dt;
      p.cork += corkVel.current * dt;
      airSpins.current = Math.max(airSpins.current, Math.abs(p.spin) / (Math.PI * 2));

      spinVel.current *= Math.exp(-AIR_ROT_DAMP * dt);
      flipVel.current *= Math.exp(-AIR_ROT_DAMP * dt);
      corkVel.current *= Math.exp(-(AIR_ROT_DAMP + 0.15) * dt);

      if (!keys.current.spinL && !keys.current.spinR && Math.abs(spinVel.current) < 0.08) {
        spinVel.current = 0;
      }
      if (!keys.current.up && !keys.current.down && Math.abs(flipVel.current) < 0.08) {
        flipVel.current = 0;
      }
    } else {
      // No solo: amortece tricks para zero
      p.spin *= Math.exp(-4 * dt);
      p.flip *= Math.exp(-5 * dt);
      p.cork *= Math.exp(-5 * dt);
      spinVel.current *= Math.exp(-8 * dt);
      flipVel.current *= Math.exp(-8 * dt);
      corkVel.current *= Math.exp(-8 * dt);
    }

    // —— Plano inclinado ——
    const bank = sampleBank(p.worldScroll);

    // No ar / grind: upright; solo: normal do terreno (nunca invertida)
    const nSample = sampleNormal(p.playerX, p.worldScroll);
    const meshHit =
      RESORT_MAP_GLB && !p.airborne && !p.grinding
        ? sampleGroundHit(p.playerX, p.worldScroll)
        : null;
    const nBlend = p.airborne ? 0.06 : p.grinding ? 0.25 : Math.min(1, 14 * dt);
    const flat = p.airborne || p.grinding;
    // Heightmap Z → Three.js Z (hmZ = −threeZ ⇒ flip nz)
    // Mesh normal já está em espaço Three — sem flip.
    let nTx = flat ? 0 : nSample.x;
    let nTy = flat ? 1 : nSample.y;
    let nTz = flat ? 0 : -nSample.z;
    if (!flat && meshHit?.fromMesh) {
      nTx = meshHit.nx;
      nTy = meshHit.ny;
      nTz = meshHit.nz;
    }
    if (!flat && nTy < 0.2) nTy = 0.35;
    p.normalX += (nTx - p.normalX) * nBlend;
    p.normalY += (nTy - p.normalY) * nBlend;
    p.normalZ += (nTz - p.normalZ) * nBlend;
    const nLen = Math.hypot(p.normalX, p.normalY, p.normalZ) || 1;
    p.normalX /= nLen;
    p.normalY /= nLen;
    p.normalZ /= nLen;
    if (p.normalY < 0) {
      p.normalX *= -1;
      p.normalY *= -1;
      p.normalZ *= -1;
    }

    p.slopePitch = Math.max(
      -PLAYER_SLOPE_TILT_MAX,
      Math.min(PLAYER_SLOPE_TILT_MAX, Math.atan2(-p.normalZ, p.normalY))
    );
    p.slopeRoll = Math.max(
      -PLAYER_SLOPE_TILT_MAX,
      Math.min(PLAYER_SLOPE_TILT_MAX, Math.atan2(-p.normalX, p.normalY))
    );

    const fallAlign = Math.cos(p.yaw);
    const across = Math.sin(p.yaw);
    const steerMag = Math.abs(p.steer);

    // Edições externas de p.speed (pop, pouso, colisão, rampa, lift) escalam o vetor
    if (Math.abs(p.speed - lastSpeed.current) > 1e-3) {
      const want = Math.abs(p.speed);
      if (vAbs > 0.05) {
        v.x *= want / vAbs;
        v.s *= want / vAbs;
      } else {
        v.x = across * p.speed;
        v.s = fallAlign * p.speed;
      }
    }
    // Impulsos laterais (colisão, rebolada, slam) entram no vetor uma vez
    v.x += lateralVel.current;
    lateralVel.current = 0;

    // Referencial da prancha: f = nariz, l = direita da prancha
    const bv = boardVel.current;
    bv.f = v.x * across + v.s * fallAlign;
    bv.l = v.x * fallAlign - v.s * across;
    const speedAbs = Math.hypot(bv.f, bv.l);
    const sideslip = speedAbs > 0.3 ? Math.abs(bv.l) / speedAbs : 0;

    // —— Tipo de neve + halfpipe (Etapa 9) ——
    p.snowType = sampleSnowType(p.playerX, p.worldScroll);
    const pipeEnv = sampleHalfpipeEnvelope(p.worldScroll);
    p.inHalfpipe = pipeEnv > 0.2;
    const snowGrip = SNOW_GRIP_MUL[p.snowType];
    const surfaceFriction = SURFACE_FRICTION[p.snowType];
    const snowFlow = SNOW_FLOW_MUL[p.snowType];
    const sprayMul = SNOW_SPRAY_MUL[p.snowType];

    const skidWanted =
      pullBrake ||
      steerMag > SKID_STEER_THRESH ||
      sideslip > 0.5 ||
      (steerMag > 0.55 && speedAbs > MAX_SPEED * 0.85);
    const gripTarget = p.airborne
      ? 0.15
      : skidWanted
        ? GRIP_SKID + (1 - steerMag) * 0.25
        : GRIP_CARVE;
    let grip = p.airborne
      ? 0.1
      : gripTarget * (0.55 + Math.min(1, sideslip + steerMag * 0.4) * 0.45) * snowGrip;
    if (p.grinding) grip = 0.95;
    p.slip += ((1 - grip) - p.slip) * Math.min(1, 3.2 * dt);

    // Prancha atravessada em relação ao movimento = freio (hockey stop)
    const hockey = Math.max(0, sideslip - 0.28) ** 2;
    p.brake = p.airborne || p.grinding ? 0 : Math.max(hockey * (0.25 + steerMag * 0.45), pullBrake ? 0.88 : 0);
    const brakingHard = p.brake > 0.7 && speedAbs > 12;
    if (brakingHard && !brakeHigh.current) emitSplash(0.35 + (speedAbs / MAX_SPEED) * 0.5);
    brakeHigh.current = brakingHard;

    let shimmyPush = 0;
    if (!p.airborne && !p.grinding && shimmyEnergy.current > 0.04) {
      const e = shimmyEnergy.current;
      const hL = sampleHeightFast(p.playerX - 2.8, p.worldScroll);
      const hR = sampleHeightFast(p.playerX + 2.8, p.worldScroll);
      const seek = hL < hR - 0.12 ? -1 : hR < hL - 0.12 ? 1 : 0;
      lateralVel.current += seek * e * SHIMMY_SEEK_LATERAL * dt;
      // Rebolada empurra no nariz — só ajuda devagar (sair do plano / subir)
      shimmyPush = speedAbs < 12 ? e * SHIMMY_ACCEL * 1.2 : 0;
    }
    if (shimmyEnergy.current > 0) {
      shimmyEnergy.current = Math.max(
        0,
        shimmyEnergy.current - SHIMMY_ENERGY_DECAY * dt
      );
    }

    if (!p.airborne && !p.grinding) {
      // Gravidade projetada no plano (normal em espaço Three; scroll = −z)
      const gx = SLOPE_GRAVITY * p.normalY * p.normalX;
      const gs = -SLOPE_GRAVITY * p.normalY * p.normalZ;
      stepGround(
        bv,
        gx * across + gs * fallAlign,
        gx * fallAlign - gs * across,
        {
          edgeGrip: (pullBrake ? EDGE_GRIP_BRAKE : EDGE_GRIP) * snowGrip * (1 + mel.controle * 0.05),
          decel:
            SNOW_MU * (surfaceFriction / SURFACE_FRICTION.packed) * SLOPE_GRAVITY * p.normalY +
            (pullBrake ? BRAKE_DECEL : 0) +
            hockey * HOCKEY_DECEL,
          drag: AIR_DRAG_K * (p.tuck ? TUCK_DRAG_MUL : 1) * (1 - mel.velocidade * 0.06),
          push: shimmyPush,
        },
        dt
      );
    } else if (p.airborne) {
      const k = Math.exp(-AIR_DRAG_K * speedAbs * dt);
      bv.f *= k;
      bv.l *= k;
    } else {
      // Grind: segue o rail morro abaixo
      bv.f = Math.max(Math.abs(bv.f), GRIND_MIN_SPEED + 1);
      bv.l = 0;
    }

    // De volta ao mundo (x, scroll) + teto de segurança
    v.x = bv.f * across + bv.l * fallAlign;
    v.s = bv.f * fallAlign - bv.l * across;
    let spNow = Math.hypot(v.x, v.s);
    const maxSp = p.snowType === "off" ? MAX_SPEED * 0.85 : MAX_SPEED;
    if (spNow > maxSp) {
      v.x *= maxSp / spNow;
      v.s *= maxSp / spNow;
      spNow = maxSp;
    }
    if (!p.airborne && !p.grinding && spNow < STOP_SPEED && pullBrake) {
      v.x = 0;
      v.s = 0;
      spNow = 0;
    }
    // Velocidade assinada: negativa = andando de costas (switch)
    p.speed = bv.f < -0.05 ? -spNow : spNow;
    lastSpeed.current = p.speed;

    p.spraySide =
      Math.abs(p.yawVel) > 0.05
        ? Math.sign(p.yawVel)
        : p.steer !== 0
          ? Math.sign(p.steer)
          : p.spraySide;
    p.spray =
      p.airborne || p.grinding || spNow < 0.2
        ? 0
        : Math.min(
            3.2,
            (0.35 + spNow / 9) *
              sprayMul *
              (0.45 +
                p.slip * 1.15 +
                hockey * 1.65 +
                Math.abs(p.lean) * 0.55 +
                steerMag * 0.5 +
                (pullBrake ? 1.45 : 0) +
                (p.snowType === "ice" || p.snowType === "piste_fast" ? 0.55 : 0))
          );

    // —— Grind ——
    const rail = sampleGrindRail(p.worldScroll);
    if (p.grinding) {
      if (!rail || p.speed < GRIND_MIN_SPEED * 0.65) {
        p.grinding = false;
        p.trickLabel = "Bail!";
        trickTimer.current = 0.7;
        useSnowboardState.getState().breakCombo();
        p.flow = Math.max(0, p.flow - 0.12);
        lateralVel.current += (Math.random() - 0.5) * 4;
      } else {
        p.playerX += (rail.x - p.playerX) * Math.min(1, 14 * dt);
        p.airborne = false;
        p.airHeight = 0;
        vy.current = 0;
        lateralVel.current *= Math.exp(-8 * dt);
        p.yaw *= Math.exp(-2 * dt);
        p.trickLabel = "Grind!";
        trickTimer.current = Math.max(trickTimer.current, 0.25);
        const grindStep = Math.max(0, p.speed) * dt;
        grindLenAcc.current += grindStep;
        if (grindLenAcc.current >= 1.2) {
          const len = grindLenAcc.current;
          grindLenAcc.current = 0;
          if (!SANDBOX_OPEN) scoreRail(len);
          p.flow = Math.min(FLOW_MAX, p.flow + 0.025);
        }
      }
    } else if (
      rail &&
      p.speed >= GRIND_MIN_SPEED &&
      Math.abs(p.playerX - rail.x) <
        (rail.kind === "box" ? 1.85 : GRIND_MOUNT_DIST) &&
      (p.airborne
        ? p.airHeight < 1.15
        : p.tuck || Math.abs(p.playerX - rail.x) < (rail.kind === "box" ? 1.2 : 0.9))
    ) {
      p.grinding = true;
      p.airborne = false;
      p.airHeight = 0;
      grindLenAcc.current = 0;
      p.trickLabel = "Grind!";
      trickTimer.current = 0.8;
      if (!SANDBOX_OPEN) scoreRail(2);
    }

    if (!p.grinding) p.playerX += v.x * dt;
    {
      const soft = TRACK_HALF_WIDTH * 0.94;
      const hard = TRACK_HALF_WIDTH * 1.08;
      const ax = Math.abs(p.playerX);
      if (ax > soft) {
        const over = ax - soft;
        lateralVel.current -=
          Math.sign(p.playerX || 1) * over * 4.2 * dt;
        /* borda suave — sem empurrar velocidade */
      }
      if (Math.abs(p.playerX) > hard) v.x = 0;
      p.playerX = Math.max(-hard, Math.min(hard, p.playerX));
    }
    p.worldScroll += v.s * dt;
    if (p.worldScroll < START_SCROLL - 10 || p.worldScroll > RIDE_END_SCROLL) v.s = 0;
    p.worldScroll = Math.max(
      START_SCROLL - 10,
      Math.min(RIDE_END_SCROLL, p.worldScroll)
    );

    // Fora da malha: penhasco / borda → queda (sem parede invisível).
    // Só no fim da pista com baixa velocidade recua um passo (evita void no terminus).
    if (RESORT_MAP_GLB && !p.airborne && isTerrainReady()) {
      if (!sampleGroundHit(p.playerX, p.worldScroll).fromMesh) {
        const nearEnd = p.worldScroll > RUN_FINISH_SCROLL - 40;
        if (nearEnd && Math.abs(p.speed) < 6) {
          p.playerX = prevX;
          p.worldScroll = prevScroll;
          p.speed *= 0.35;
          lateralVel.current = 0;
        } else {
          p.airborne = true;
          vy.current = Math.min(0, groundVy.current);
          airTime.current = 0;
          airSpinTotal.current = 0;
        }
      }
    }

    // Colisão com props do mapa (árvore / casa / rede / pylon)
    if (RESORT_MAP_GLB && cooldown.current <= 0) {
      const hit = queryPropHit(p.playerX, p.worldScroll, p.airHeight);
      if (hit) {
        const { collider: c, nx, nz, overlap } = hit;
        p.playerX += nx * (overlap + 0.05);
        p.worldScroll += nz * (overlap + 0.05);
        // nx em X, nz em scroll (= −threeZ); empurrão lateral
        lateralVel.current += nx * (c.kind === "hard" ? 10 : 5);
        if (c.kind === "hard") {
          const impact = Math.min(
            1,
            Math.abs(p.speed) / 16 + overlap * 0.8
          );
          p.speed *= 0.42;
          p.yawVel += (nx >= 0 ? 1 : -1) * 2.4;
          p.compression = Math.max(p.compression, 0.55);
          p.flow = Math.max(0, p.flow - 0.25);
          if (isTreeColliderId(c.id)) {
            // Árvore: lean/spring + shake leve (0,35–0,6)
            punchTree(c.id, nx, nz, impact);
            p.shakeBoost = Math.max(
              p.shakeBoost,
              0.35 + impact * 0.25
            );
          } else {
            p.shakeBoost = Math.max(p.shakeBoost, 0.85);
          }
          cooldown.current = 0.45;
        } else if (c.kind === "netA") {
          p.speed *= 0.55;
          p.yawVel += (nx >= 0 ? 1 : -1) * 1.2;
          p.shakeBoost = Math.max(p.shakeBoost, 0.55);
          cooldown.current = 0.35;
        } else if (c.kind === "netB") {
          p.speed *= 0.72;
          p.yawVel += (nx >= 0 ? 1 : -1) * 0.7;
          p.shakeBoost = Math.max(p.shakeBoost, 0.28);
          cooldown.current = 0.28;
        } else {
          // soft (bush/bench/lamp): quase nada
          p.speed *= 0.92;
          cooldown.current = 0.12;
        }
      }
    }

    // Soft bump com NPCs (não mata velocidade como árvore)
    if (RESORT_MAP_GLB && cooldown.current <= 0) {
      const npcHit = queryNpcSoftHit(p.playerX, p.worldScroll);
      if (npcHit) {
        p.playerX += npcHit.nx * (npcHit.overlap + 0.04);
        p.worldScroll += npcHit.nz * (npcHit.overlap + 0.04);
        lateralVel.current += npcHit.nx * 4;
        p.speed *= 0.88;
        p.yawVel += (npcHit.nx >= 0 ? 1 : -1) * 0.55;
        p.shakeBoost = Math.max(p.shakeBoost, 0.18);
        cooldown.current = 0.22;
      }
    }

    if (!SANDBOX_OPEN && p.worldScroll >= RUN_FINISH_SCROLL - 8 && v.s > 0.2) {
      p.speed = Math.max(0, p.speed - 9 * dt);
      if (p.worldScroll >= RUN_FINISH_SCROLL) {
        p.speed = Math.max(0, p.speed - 10 * dt);
      }
    }

    const groundY = p.grinding && rail
      ? rail.y + PLAYER_GROUND_OFFSET
      : groundContactY(p.playerX, p.worldScroll, p.normalY);

    /** Decola (rampa, crista ou queda) mantendo a velocidade horizontal. */
    const launch = (vy0: number, label: string | null) => {
      p.airborne = true;
      p.justJumped = true;
      p.landingGrade = null;
      vy.current = vy0;
      airTime.current = 0;
      airSpinTotal.current = 0;
      if (label) {
        p.trickLabel = label;
        trickTimer.current = 0.7;
      }
    };

    // Rampa (kicker do mapa): sobe mais quanto mais rápido
    const boost = sampleRampBoost(p.playerX, p.worldScroll);
    if (!p.airborne && !p.grinding && boost > 0.5 && Math.abs(p.speed) > 8) {
      launch(kickVy(p.speed, groundVy.current, 1 + mel.salto * 0.08), "Rampa!");
      sfx.salto();
    }

    // Inclinação física da curva: tan(θ) = v·ω / g (curva rápida = prancha de lado)
    const leanTarget = p.airborne
      ? p.lean * 0.9
      : -Math.atan2(p.speed * p.yawVel, SLOPE_GRAVITY) -
        p.steer * 0.12 -
        bank * 0.9 -
        p.brake * p.spraySide * 0.25;
    p.lean += (leanTarget - p.lean) * Math.min(1, 6 * dt);
    p.lean = Math.max(-PLAYER_LEAN_MAX, Math.min(PLAYER_LEAN_MAX, p.lean));

    const pitchTarget = p.airborne
      ? 0.05
      : (p.tuck ? 0.14 : 0.02) - p.speed * 0.003 + p.popCharge * 0.2;
    p.pitch += (pitchTarget - p.pitch) * Math.min(1, 6 * dt);
    p.pitch = Math.max(
      -PLAYER_SLOPE_TILT_MAX,
      Math.min(PLAYER_SLOPE_TILT_MAX, p.pitch)
    );

    if (!popCharging.current) {
      p.compression = Math.max(0, p.compression - dt * 2.8);
    }
    if (!p.airborne && p.brake > 0.4 && p.speed > 3) {
      p.compression = Math.max(p.compression, 0.1 + p.brake * 0.16);
    }

    // Velocidade vertical do chão sob o rider (lábios, cristas)
    const gVyNow =
      prevGroundY.current == null
        ? 0
        : Math.max(-30, Math.min(30, (groundY - prevGroundY.current) / dt));
    prevGroundY.current = groundY;

    // Crista/lábio: o chão "foge" mais rápido que a gravidade → voa
    if (
      !p.airborne &&
      !p.grinding &&
      shouldTakeOff(p.playerY, groundVy.current, groundY, dt, p.speed)
    ) {
      launch(groundVy.current, null);
    }

    if (p.airborne) {
      // Voo balístico em Y absoluto: o chão descendo deixa o salto maior
      vy.current -= AIR_G * dt;
      p.playerY += vy.current * dt;
      airTime.current += dt;
      airTravel.current += Math.abs(p.speed) * dt;
      p.airHeight = Math.max(0, p.playerY - groundY);
      if (p.playerY <= groundY) {
        const mis = boardMisalign(p.yaw, Math.atan2(v.x, v.s));
        const impact = Math.max(0, gVyNow - vy.current);
        const grade = landingGrade(mis, impact);
        const spinDeg = spinDegrees(airSpinTotal.current);
        const bonus = trickBonus(airTime.current, spinDeg, grade);
        const label =
          grade === "slam"
            ? "Caiu!"
            : spinDeg >= 180
              ? `${spinDeg}!`
              : airTime.current >= 0.6
                ? `Salto ${airTime.current.toFixed(1)}s`
                : null;

        p.landingGrade = grade === "clean" ? "clean" : grade === "shaky" ? "shaky" : "slam";
        p.justLanded = true;
        p.airborne = false;
        p.airHeight = 0;
        p.playerY = groundY;
        vy.current = 0;
        groundVy.current = gVyNow;
        flipVel.current = 0;
        corkVel.current = 0;
        p.flip = wrapPi(p.flip);
        p.cork = wrapPi(p.cork);
        if (Math.abs(p.flip) > Math.PI * 0.5) p.flip = wrapPi(p.flip - Math.PI);
        if (Math.abs(p.cork) > Math.PI * 0.5) p.cork = wrapPi(p.cork - Math.PI);

        // Joelho absorve o pouso; queda trava a prancha
        if (grade === "clean") {
          p.compression = 0.18 + impact * 0.018;
        } else if (grade === "shaky") {
          p.compression = 0.35 + impact * 0.02;
          p.speed *= 0.88;
        } else {
          p.compression = 0.8;
          p.speed *= 0.45;
          p.yawVel += (Math.random() > 0.5 ? 1 : -1) * 2;
          lateralVel.current += (Math.random() - 0.5) * 5;
        }
        p.trickLabel = label;
        trickTimer.current = 1.15;
        if (impact > 7 || grade === "slam") emitSplash(impact / 18 + (grade === "slam" ? 0.5 : 0));
        if (bonus > 0) {
          useSnowboardState.setState((st) => ({ score: st.score + bonus }));
          emitPickupPopup({ sx: 0.5, sy: 0.46, xp: bonus, label: label ?? "Salto" });
        }
        airSpinTotal.current = 0;
        airTime.current = 0;
        airTravel.current = 0;
        keys.current.up = false;
        keys.current.down = false;
      }
    } else {
      groundVy.current += (gVyNow - groundVy.current) * Math.min(1, 20 * dt);
      // Snap firme no solo (evita afundar na largada / após pouso)
      const settle = groundY - p.compression * 0.12;
      if (Math.abs(settle - p.playerY) > 0.45) {
        p.playerY = settle;
      } else {
        p.playerY += (settle - p.playerY) * Math.min(1, 22 * dt);
      }
      p.airHeight = 0;
    }

    const stable =
      (1 - Math.min(1, p.slip * 1.1 + Math.abs(p.steer) * 0.35)) *
      (p.airborne ? 0.35 : 1) *
      (p.grinding ? 1.15 : 1);
    p.flow = Math.min(
      FLOW_MAX,
      Math.max(
        0,
        p.flow +
          FLOW_GAIN_PER_SEC * stable * snowFlow * dt -
          p.slip * 0.12 * dt +
          (p.tuck ? 0.05 * dt : 0) +
          (p.inHalfpipe && Math.abs(p.slopeRoll) > 0.3 ? 0.08 * dt : 0)
      )
    );
    const storeFlow = useSnowboardState.getState().flow;
    // Só absorve eventos externos (hit ↓ / gate ↑); não anula o carve frame-a-frame
    const flowDelta = storeFlow - p.flow;
    if (flowDelta < -0.02 || flowDelta > 0.02) {
      p.flow = storeFlow;
    }

    comboAcc.current += dt;
    if (comboAcc.current >= 0.1) {
      useSnowboardState.getState().tickCombo(comboAcc.current);
      comboAcc.current = 0;
    }

    elapsedAcc.current += dt;
    if (elapsedAcc.current >= 0.25) {
      useSnowboardState.getState().tickElapsed(elapsedAcc.current);
      elapsedAcc.current = 0;
    }

    displayAcc.current += dt;
    if (displayAcc.current >= 0.2) {
      displayAcc.current = 0;
      setPhysicsDisplay({
        playerX: p.playerX,
        worldScroll: p.worldScroll,
        yaw: p.yaw,
        speed: p.speed,
        flow: p.flow,
        trickLabel: p.trickLabel,
        snowType: p.snowType,
        grinding: p.grinding,
        inHalfpipe: p.inHalfpipe,
      });
    }
  }, 1);

  const reset = useCallback(() => {
    snap.current = blankSnap();
    vy.current = 0;
    cooldown.current = 0;
    spinVel.current = 0;
    flipVel.current = 0;
    corkVel.current = 0;
    popCharging.current = false;
    airSpins.current = 0;
    airTime.current = 0;
    airTravel.current = 0;
    trickTimer.current = 0;
    lateralVel.current = 0;
    vel.current = { x: 0, s: INITIAL_SPEED };
    lastSpeed.current = INITIAL_SPEED;
    grindLenAcc.current = 0;
    keys.current.tuck = false;
    keys.current.brake = false;
  }, []);

  return { snap, reset, triggerManeuver, releaseManeuver };
}

export type PhysicsRef = ReturnType<typeof useSnowboardPhysics>["snap"];
