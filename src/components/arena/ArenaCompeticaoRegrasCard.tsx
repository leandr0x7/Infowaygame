"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  ChevronDown,
  TrendingUp,
  TrendingDown,
  Zap,
  Timer,
  Target,
  Trophy,
  DoorOpen,
  Moon,
} from "lucide-react";
import { Card } from "@/components/ui/Card";
import {
  ARENA_BASE,
  ARENA_MULT,
  ARENA_TEMPO_MAX,
} from "@/lib/gamification/arena-scoring";
import type { Dificuldade } from "@/types/database";

function maxPontosAcerto(d: Dificuldade): number {
  const base = ARENA_BASE[d];
  const mult = ARENA_MULT[d];
  const maxSeg = ARENA_TEMPO_MAX[d];
  return base + maxSeg * mult;
}

const GANHA = [
  {
    icon: Target,
    titulo: "Acertar a questão",
    texto:
      "Cada acerto vale pontos de base — quanto mais difícil a pergunta, maior o prêmio.",
    destaque: `Básica até ${maxPontosAcerto("basico")} · Intermediária até ${maxPontosAcerto("intermediario")} · Avançada até ${maxPontosAcerto("avancado")} pts`,
  },
  {
    icon: Zap,
    titulo: "Responder rápido",
    texto:
      "Sobrou tempo no cronômetro? Você ganha um bônus extra por cada segundo restante.",
    destaque: "Quanto mais ágil, mais pontos na questão!",
  },
  {
    icon: Trophy,
    titulo: "Melhor rodada do dia",
    texto:
      "Você pode jogar até 3 rodadas por dia, mas só a sua melhor pontuação de cada dia entra no ranking da temporada.",
    destaque: "Vale a pena tentar de novo se a rodada não foi boa!",
  },
] as const;

const PERDE = [
  {
    icon: Target,
    titulo: "Errar a questão",
    texto: "Naquela pergunta você não ganha pontos — mas não leva penalidade extra.",
    destaque: "0 pts na questão",
  },
  {
    icon: Timer,
    titulo: "Tempo esgotar",
    texto: "Se o cronômetro zerar antes de responder, a questão conta como erro com penalidade.",
    destaque: "−40 (básica) · −50 (intermediária) · −60 (avançada) pts",
  },
  {
    icon: DoorOpen,
    titulo: "Abandonar a rodada",
    texto:
      "Sair no meio da partida (botão voltar ou fechar a página) desconta pontos e gasta uma das suas 3 rodadas do dia.",
    destaque: "−75 pts na temporada",
  },
  {
    icon: Moon,
    titulo: "Ficar muito tempo parado",
    texto:
      "Depois de 5 dias seguidos sem jogar a Competição, você perde pontos automaticamente a cada dia.",
    destaque: "−50 pts por dia de inatividade",
  },
] as const;

export function ArenaCompeticaoRegrasCard() {
  const [aberto, setAberto] = useState(true);

  return (
    <Card className="overflow-hidden border-surface-border bg-surface-elevated">
      <button
        type="button"
        onClick={() => setAberto((v) => !v)}
        className="flex w-full items-center justify-between gap-3 p-4 text-left transition-colors hover:bg-white/[0.02]"
        aria-expanded={aberto}
      >
        <div>
          <p className="font-semibold text-foreground">
            Como funcionam os pontos? 🎯
          </p>
          <p className="mt-0.5 text-xs text-muted">
            O que te faz subir — e o que pode te derrubar no ranking
          </p>
        </div>
        <motion.span
          animate={{ rotate: aberto ? 180 : 0 }}
          transition={{ duration: 0.2 }}
          className="shrink-0 text-muted"
        >
          <ChevronDown size={20} />
        </motion.span>
      </button>

      <AnimatePresence initial={false}>
        {aberto && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="overflow-hidden"
          >
            <div className="space-y-4 border-t border-surface-border px-4 pb-4 pt-3">
              <section>
                <div className="mb-2 flex items-center gap-2 text-sm font-semibold text-[#58cc02]">
                  <TrendingUp size={16} />
                  Você ganha pontos quando…
                </div>
                <ul className="space-y-2.5">
                  {GANHA.map((item) => {
                    const Icon = item.icon;
                    return (
                      <li
                        key={item.titulo}
                        className="rounded-xl border border-[#58cc02]/20 bg-[#58cc02]/5 p-3"
                      >
                        <div className="flex items-start gap-2.5">
                          <div className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#58cc02]/15">
                            <Icon size={14} className="text-[#58cc02]" />
                          </div>
                          <div className="min-w-0">
                            <p className="text-sm font-medium text-foreground">
                              {item.titulo}
                            </p>
                            <p className="mt-0.5 text-xs leading-relaxed text-muted">
                              {item.texto}
                            </p>
                            <p className="mt-1.5 text-[11px] font-semibold text-[#58cc02]">
                              {item.destaque}
                            </p>
                          </div>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              </section>

              <section>
                <div className="mb-2 flex items-center gap-2 text-sm font-semibold text-red-400">
                  <TrendingDown size={16} />
                  Cuidado — você perde pontos quando…
                </div>
                <ul className="space-y-2.5">
                  {PERDE.map((item) => {
                    const Icon = item.icon;
                    return (
                      <li
                        key={item.titulo}
                        className="rounded-xl border border-red-500/20 bg-red-500/5 p-3"
                      >
                        <div className="flex items-start gap-2.5">
                          <div className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-red-500/15">
                            <Icon size={14} className="text-red-400" />
                          </div>
                          <div className="min-w-0">
                            <p className="text-sm font-medium text-foreground">
                              {item.titulo}
                            </p>
                            <p className="mt-0.5 text-xs leading-relaxed text-muted">
                              {item.texto}
                            </p>
                            <p className="mt-1.5 text-[11px] font-semibold text-red-400">
                              {item.destaque}
                            </p>
                          </div>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              </section>

              <p className="text-center text-[11px] text-muted">
                Duelos entre amigos são só diversão — não mexem no seu ranking da
                temporada.
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </Card>
  );
}
