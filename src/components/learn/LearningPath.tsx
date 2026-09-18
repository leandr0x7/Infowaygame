"use client";

import { motion } from "framer-motion";
import { LessonNode } from "./LessonNode";
import { ModuleSectionHeader } from "./ModuleSectionHeader";
import { staggerContainer } from "@/lib/motion/presets";
import type { ModuloPath } from "@/lib/data/learn-core";

interface LearningPathProps {
  modulos: ModuloPath[];
}

function VerticalConnector({
  completed,
  height = 28,
}: {
  completed: boolean;
  height?: number;
}) {
  return (
    <div
      className="relative mx-auto flex justify-center"
      style={{ height }}
      aria-hidden
    >
      <div className="w-1.5 h-full rounded-full bg-surface-border" />
      <motion.div
        className="absolute top-0 left-1/2 w-1.5 -translate-x-1/2 rounded-full bg-accent origin-top"
        style={{ height: "100%" }}
        initial={{ scaleY: 0 }}
        animate={{ scaleY: completed ? 1 : 0.2, opacity: completed ? 1 : 0.3 }}
        transition={{ duration: 0.5, ease: "easeOut" }}
      />
    </div>
  );
}

/** Zigzag suave estilo Duolingo */
function nodeOffset(index: number): number {
  const pattern = [-32, 0, 32, 0];
  return pattern[index % pattern.length];
}

export function LearningPath({ modulos }: LearningPathProps) {
  let globalLessonIndex = 0;
  let prevLessonCompleted = true;

  const allLicoes = modulos.flatMap((m) => m.licoes);
  const ativas = allLicoes.filter((l) => !l.comingSoon);
  const currentGlobalIndex = allLicoes.findIndex(
    (l) => !l.comingSoon && l.status === "available"
  );
  const completedCount = ativas.filter((l) => l.status === "completed").length;
  const ringProgress =
    ativas.length > 0 ? completedCount / ativas.length : 0;

  return (
    <motion.div
      variants={staggerContainer}
      initial="hidden"
      animate="visible"
      className="relative py-2"
    >
      {modulos.map((modulo, modIndex) => {
        if (modulo.licoes.length === 0) return null;

        const isFirstModule = modIndex === 0;

        return (
          <div key={modulo.id} className="flex flex-col">
            {!isFirstModule && (
              <VerticalConnector completed={prevLessonCompleted} height={36} />
            )}

            <ModuleSectionHeader modulo={modulo} index={modIndex} />

            <VerticalConnector
              completed={modulo.status !== "locked"}
              height={20}
            />

            <div className="flex flex-col items-center">
              {modulo.licoes.map((licao) => {
                const gi = globalLessonIndex++;
                const offset = nodeOffset(gi);
                const isCurrent = gi === currentGlobalIndex;
                const showConnector = gi > 0;

                const connectorDone = prevLessonCompleted;
                if (!licao.comingSoon) {
                  prevLessonCompleted = licao.status === "completed";
                }

                return (
                  <div
                    key={licao.id}
                    className="flex flex-col items-center w-full"
                    style={{ transform: `translateX(${offset}px)` }}
                  >
                    {showConnector && (
                      <VerticalConnector completed={connectorDone} />
                    )}
                    <LessonNode
                      licao={licao}
                      isCurrent={isCurrent}
                      ringProgress={Math.max(ringProgress, 0.12)}
                    />
                  </div>
                );
              })}
            </div>
          </div>
        );
      })}

      <div className="h-10" />
    </motion.div>
  );
}
