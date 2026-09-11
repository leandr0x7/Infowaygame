"use client";

import { useFrame } from "@react-three/fiber";
import { tickTreeReactions } from "../lib/treeReaction";

/** Aplica lean/spring das árvores hitadas (Etapa 19). */
export function TreeReaction() {
  useFrame((_, delta) => {
    tickTreeReactions(Math.min(delta, 0.05));
  });
  return null;
}
