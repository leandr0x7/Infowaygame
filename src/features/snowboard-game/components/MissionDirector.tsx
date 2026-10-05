"use client";

import { useEffect, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { CHEGADA_SCROLL, RESORT_MAP_GLB, START_SCROLL } from "../constants";
import { sfx } from "../lib/fxBus";
import { getMapSpots } from "../lib/mapSpots";
import { PONTOS, ZONAS_MAPA, distribuirItens, faseEm, planejarDescida } from "../lib/missions";
import { isTerrainReady } from "../lib/terrainRaycast";
import { useMissionState } from "../useMissionState";
import { useSnowboardProgress } from "../useSnowboardProgress";
import { useSnowboardState } from "../useSnowboardState";
import type { PhysicsRef } from "../useSnowboardPhysics";
import { emitPickupPopup } from "./PickupPopups";

/**
 * Dono do ciclo da missão: sorteia as fases da descida, troca de fase,
 * paga o bônus de missão cumprida e fecha a partida na chegada.
 */
export function MissionDirector({
  physicsRef,
  playing,
}: {
  physicsRef: PhysicsRef;
  playing: boolean;
}) {
  const lastScroll = useRef<number | null>(null);
  const finished = useRef(false);

  // Nova partida = missão nova
  useEffect(() => {
    useMissionState.getState().iniciar([]);
    finished.current = false;
  }, []);

  useFrame(() => {
    if (!playing || (RESORT_MAP_GLB && !isTerrainReady())) return;
    const p = physicsRef.current;
    const m = useMissionState.getState();
    const subiu = lastScroll.current != null && p.worldScroll < lastScroll.current - 200;
    lastScroll.current = p.worldScroll;

    if (!m.fases.length || subiu) {
      const spots = getMapSpots();
      if (RESORT_MAP_GLB && spots.length === 0) return; // GLB ainda registrando
      const zonas = ZONAS_MAPA.map((z) => ({
        ...z,
        inicio: START_SCROLL + z.inicio,
        fim: Math.min(START_SCROLL + z.fim, CHEGADA_SCROLL - 10),
      }));
      const fases = planejarDescida(Math.random, zonas);
      const itens = distribuirItens(Math.random, fases, spots);
      m.iniciar(fases);
      useMissionState.getState().setSpotItens(itens);
      sfx.fase();
      return;
    }

    const idx = faseEm(m.fases, p.worldScroll);
    if (idx !== m.faseIdx) {
      m.entrarFase(idx);
      sfx.fase();
    }

    const f = m.fases[m.faseIdx]!;
    if (f.tipo === "coleta" && !m.faseConcluida && m.progresso >= f.meta) {
      m.concluirFase();
      useSnowboardState.setState((s) => ({ score: s.score + PONTOS.faseCompleta }));
      sfx.fase();
      emitPickupPopup({ sx: 0.5, sy: 0.38, xp: PONTOS.faseCompleta, label: "Missão cumprida!" });
    }

    if (!finished.current && p.worldScroll >= CHEGADA_SCROLL) {
      finished.current = true;
      const pontos = useSnowboardState.getState().score;
      const cristais = useSnowboardProgress.getState().registrarCorrida(m.resultados, pontos);
      useMissionState.setState({ cristaisGanhos: cristais });
      useSnowboardState.getState().finishRun();
    }
  });

  return null;
}
