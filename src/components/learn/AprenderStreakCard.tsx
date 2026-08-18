"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { Flame } from "@/lib/icons/game";
import { StreakFlame } from "@/components/rewards/StreakFlame";
import { bounceIn } from "@/lib/motion/presets";
import { streakFlameState } from "@/lib/gamification/streak";
import { useAreaBloqueada } from "@/hooks/useAreasApp";

interface AprenderStreakCardProps {
  diasConsecutivos: number;
  estudouHoje: boolean;
  ultimoDiaAtivo?: string | null;
  ultimoGapDias?: number;
  ofensivaPerdidaDias?: number;
}

export function AprenderStreakCard({
  diasConsecutivos,
  estudouHoje,
  ultimoDiaAtivo = null,
  ultimoGapDias = 0,
  ofensivaPerdidaDias = 0,
}: AprenderStreakCardProps) {
  const flames = streakFlameState(
    diasConsecutivos,
    ultimoDiaAtivo,
    ultimoGapDias
  );
  const lit = flames.showOrange;
  const blue = flames.showBlue;
  const podeRecuperar = blue && ofensivaPerdidaDias > 0;
  const lojaBloqueada = useAreaBloqueada("loja");

  return (
    <motion.div
      variants={bounceIn}
      initial="hidden"
      animate="visible"
      role="status"
      aria-live="polite"
      className="mb-2"
    >
      <div
        className={`rounded-lg px-3 py-2.5 ${
          lit
            ? "pointer-events-none select-none bg-orange-500/[0.08] ring-1 ring-inset ring-orange-400/25"
            : blue
              ? "bg-sky-500/[0.08] ring-1 ring-inset ring-sky-400/25"
              : "pointer-events-none select-none bg-surface-elevated/40 ring-1 ring-inset ring-surface-border/60"
        }`}
      >
        <div className="flex items-center gap-2.5">
          <div className="shrink-0 scale-90 origin-left" aria-hidden>
            {lit || blue ? (
              <StreakFlame
                streak={diasConsecutivos}
                ultimoDiaAtivo={ultimoDiaAtivo}
                ultimoGapDias={ultimoGapDias}
                size="sm"
                showMessage={false}
                showCounts
              />
            ) : (
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-surface-border/40">
                <Flame size={16} className="text-muted/70" />
              </div>
            )}
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-[11px] font-semibold uppercase tracking-wide text-muted/80">
              Ofensiva
            </p>
            <p className="text-sm font-medium leading-snug text-foreground/90">
              {estudouHoje
                ? "Acesa hoje"
                : lit
                  ? "Mantenha acesa — jogue hoje"
                  : blue
                    ? `${flames.diasSemEntrar} ${flames.diasSemEntrar === 1 ? "dia" : "dias"} sem jogar`
                    : "Jogue hoje para acender"}
            </p>
            {lit && (
              <p className="mt-0.5 text-[11px] text-orange-400/90">
                {diasConsecutivos}{" "}
                {diasConsecutivos === 1 ? "dia" : "dias"} seguidos
              </p>
            )}
            {blue && (
              <p className="mt-0.5 text-[11px] text-sky-400/90">
                {podeRecuperar
                  ? lojaBloqueada
                    ? "Recuperação na loja em breve"
                    : `Você pode recuperar ${ofensivaPerdidaDias} dias na loja`
                  : "Jogue para reacender o foguinho laranja"}
              </p>
            )}
            {podeRecuperar && !lojaBloqueada && (
              <Link
                href="/loja"
                className="mt-1.5 inline-flex rounded-full bg-yellow-400/15 border border-yellow-400/40 px-2.5 py-1 text-[11px] font-bold text-yellow-300 pointer-events-auto"
              >
                Recuperar com moedas
              </Link>
            )}
            {podeRecuperar && lojaBloqueada && (
              <span className="mt-1.5 inline-flex rounded-full bg-surface-border/40 border border-surface-border px-2.5 py-1 text-[11px] font-bold text-muted pointer-events-none">
                Loja indisponível
              </span>
            )}
          </div>
        </div>
      </div>
    </motion.div>
  );
}
