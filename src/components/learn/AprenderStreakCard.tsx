"use client";

import { motion } from "framer-motion";
import { Flame } from "@/lib/icons/game";
import { StreakFlame } from "@/components/rewards/StreakFlame";
import { bounceIn } from "@/lib/motion/presets";
import { streakFlameState } from "@/lib/gamification/streak";

interface AprenderStreakCardProps {
  diasConsecutivos: number;
  estudouHoje: boolean;
  ultimoDiaAtivo?: string | null;
  ultimoGapDias?: number;
}

export function AprenderStreakCard({
  diasConsecutivos,
  estudouHoje,
  ultimoDiaAtivo = null,
  ultimoGapDias = 0,
}: AprenderStreakCardProps) {
  const flames = streakFlameState(
    diasConsecutivos,
    ultimoDiaAtivo,
    ultimoGapDias
  );
  const lit = flames.showOrange;
  const blue = flames.showBlue;

  return (
    <motion.div
      variants={bounceIn}
      initial="hidden"
      animate="visible"
      role="status"
      aria-live="polite"
    >
      <div
        className={`flex items-center gap-3 rounded-xl border-l-4 px-3.5 py-3 pointer-events-none select-none ${
          lit
            ? "border-l-orange-400 border border-orange-400/25 bg-orange-500/10"
            : blue
              ? "border-l-sky-400 border border-sky-400/25 bg-sky-500/10"
              : "border-l-muted border border-surface-border bg-surface-elevated/80"
        }`}
      >
        <div className="shrink-0" aria-hidden>
          {lit || blue ? (
            <StreakFlame
              streak={diasConsecutivos}
              ultimoDiaAtivo={ultimoDiaAtivo}
              ultimoGapDias={ultimoGapDias}
              size="md"
              showMessage={false}
            />
          ) : (
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-surface-border/50">
              <Flame size={20} className="text-muted" />
            </div>
          )}
        </div>
        <div className="min-w-0 flex-1">
          <p className="font-semibold text-sm leading-snug">
            {estudouHoje
              ? "Ofensiva acesa hoje"
              : lit
                ? "Mantenha a ofensiva acesa"
                : blue
                  ? "Ofensiva apagada"
                  : "Comece sua ofensiva"}
          </p>
          <p className="text-xs text-muted mt-0.5">
            {lit ? (
              <>
                <span className="font-semibold text-orange-400">
                  {diasConsecutivos}
                </span>{" "}
                {diasConsecutivos === 1 ? "dia" : "dias"} seguidos jogando
              </>
            ) : blue ? (
              <>
                <span className="font-semibold text-sky-400">
                  {flames.diasSemEntrar}
                </span>{" "}
                {flames.diasSemEntrar === 1 ? "dia" : "dias"} sem jogar
              </>
            ) : (
              "Jogue qualquer partida hoje para acender a ofensiva."
            )}
          </p>
          {!estudouHoje && lit && (
            <p className="text-[11px] text-orange-400/90 mt-1 font-medium">
              Jogue hoje para não perder a sequência.
            </p>
          )}
          {blue && (
            <p className="text-[11px] text-sky-400/90 mt-1 font-medium">
              Jogue para reacender o foguinho laranja.
            </p>
          )}
        </div>
      </div>
    </motion.div>
  );
}
