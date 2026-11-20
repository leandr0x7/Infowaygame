"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { TrendingUp, TrendingDown, Target, Trophy, DoorOpen, Moon, Timer } from "@/lib/icons/game";
import { ChevronDown } from "lucide-react";
import { Card } from "@/components/ui/Card";
import {
  ARENA_ACERTO,
  ARENA_ERRO,
  ARENA_BONUS_GABARITO,
} from "@/lib/gamification/arena-scoring";

const GANHA = [
  {
    icon: Target,
    titulo: "Acertar a questão",
    texto:
      "Cada acerto soma pontos conforme a dificuldade da pergunta (fácil, média ou difícil).",
    destaque: `Fácil +${ARENA_ACERTO.basico} · Média +${ARENA_ACERTO.intermediario} · Difícil +${ARENA_ACERTO.avancado}`,
  },
  {
    icon: Trophy,
    titulo: "Gabaritar a rodada (8/8)",
    texto:
      "Se acertar todas as 8 questões da partida, você ganha um bônus extra no final.",
    destaque: `+${ARENA_BONUS_GABARITO} pts de bônus no fim da rodada perfeita`,
  },
] as const;

const PERDE = [
  {
    icon: Target,
    titulo: "Errar a questão",
    texto: "Cada erro desconta pontos conforme a dificuldade da questão.",
    destaque: `Fácil ${ARENA_ERRO.basico} · Média ${ARENA_ERRO.intermediario} · Difícil ${ARENA_ERRO.avancado} pts`,
  },
  {
    icon: Timer,
    titulo: "Tempo esgotar",
    texto: "Se o cronômetro zerar, a questão conta como erro com a mesma penalidade.",
    destaque: `Fácil ${ARENA_ERRO.basico} · Média ${ARENA_ERRO.intermediario} · Difícil ${ARENA_ERRO.avancado} pts`,
  },
  {
    icon: DoorOpen,
    titulo: "Abandonar a rodada",
    texto:
      "Clicar em Sair ou Cancelar no meio da partida desconta pontos. Atualizar a página ou trocar de aba só pausa o cronômetro.",
    destaque: "−25 pts na temporada",
  },
  {
    icon: Moon,
    titulo: "Ficar muito tempo parado",
    texto:
      "Depois de 5 dias seguidos sem jogar a Ranqueada, você perde pontos automaticamente a cada dia.",
    destaque: "−15 pts por dia de inatividade (nunca abaixo de 0 PA)",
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
                <div className="mb-2 flex items-center gap-2 text-sm font-semibold text-[var(--jogo)]">
                  <TrendingUp size={16} />
                  Você ganha pontos quando…
                </div>
                <ul className="space-y-2.5">
                  {GANHA.map((item) => {
                    const Icon = item.icon;
                    return (
                      <li
                        key={item.titulo}
                        className="rounded-xl border border-[var(--jogo)]/20 bg-[var(--jogo)]/5 p-3"
                      >
                        <div className="flex items-start gap-2.5">
                          <div className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[var(--jogo)]/15">
                            <Icon size={14} className="text-[var(--jogo)]" />
                          </div>
                          <div className="min-w-0">
                            <p className="text-sm font-medium text-foreground">
                              {item.titulo}
                            </p>
                            <p className="mt-0.5 text-xs leading-relaxed text-muted">
                              {item.texto}
                            </p>
                            <p className="mt-1.5 text-[11px] font-semibold text-[var(--jogo)]">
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
                Duelo sem aposta é só diversão. Se vocês apostarem PA, o vencedor
                leva os pontos do amigo (até 600 PA por conta no dia).
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </Card>
  );
}
