"use client";

import { motion } from "framer-motion";
import { Flame } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { StreakFlame } from "@/components/rewards/StreakFlame";
import { bounceIn } from "@/lib/motion/presets";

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
  const lit = estudouHoje || diasConsecutivos > 0;

  return (
    <motion.div variants={bounceIn} initial="hidden" animate="visible">
      <Card
        className={`flex items-center gap-4 p-4 ${
          lit
            ? "border-orange-400/40 bg-gradient-to-r from-orange-500/10 to-yellow-500/5"
            : "border-surface-border bg-surface-elevated"
        }`}
      >
        <div className="shrink-0">
          {diasConsecutivos > 0 ? (
            <StreakFlame
              streak={diasConsecutivos}
              ultimoDiaAtivo={ultimoDiaAtivo}
              ultimoGapDias={ultimoGapDias}
              size="lg"
            />
          ) : (
            <div className="flex h-14 w-14 items-center justify-center rounded-full bg-surface-border/50">
              <Flame size={28} className="text-muted" />
            </div>
          )}
        </div>
        <div className="min-w-0 flex-1">
          <p className="font-bold text-sm">
            {estudouHoje
              ? "Foguinho aceso hoje! 🔥"
              : diasConsecutivos > 0
                ? "Mantenha o foguinho aceso!"
                : "Comece sua ofensiva!"}
          </p>
          <p className="text-xs text-muted mt-0.5">
            {diasConsecutivos > 0 ? (
              <>
                <span className="font-semibold text-orange-400">
                  {diasConsecutivos}
                </span>{" "}
                {diasConsecutivos === 1 ? "dia" : "dias"} seguidos estudando
              </>
            ) : (
              "Complete uma lição hoje para acender o foguinho."
            )}
          </p>
          {!estudouHoje && diasConsecutivos > 0 && (
            <p className="text-[11px] text-orange-400/90 mt-1 font-medium">
              Estude hoje em Aprender para não perder a sequência.
            </p>
          )}
        </div>
      </Card>
    </motion.div>
  );
}
