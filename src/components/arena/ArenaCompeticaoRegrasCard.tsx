"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { TrendingUp, TrendingDown, Target, Trophy, DoorOpen, Moon, Timer } from "@/lib/icons/game";
import { ChevronDown } from "lucide-react";
import { Card } from "@/components/ui/Card";
import {
  ARENA_ACERTO,
  ARENA_ACERTO_BOOST,
  ARENA_ACERTO_BOOST_ATE_PA,
  ARENA_ERRO,
  ARENA_BONUS_GABARITO,
  ARENA_ENUNCIADO_GRANDE_MIN_PA,
  ARENA_COMPETICAO_AVANCADO_MIN_PA,
} from "@/lib/gamification/arena-scoring";

const GANHA = [
  {
    icon: Target,
    titulo: "Acertar a questão",
    texto:
      `Até Platina (antes de ${ARENA_ACERTO_BOOST_ATE_PA} PA / Diamante) cada acerto vale mais, para os primeiros rankings não ficarem tão duros. Em Diamante volta o valor normal.`,
    destaque: `Até Platina: fácil +${ARENA_ACERTO_BOOST.basico} · média +${ARENA_ACERTO_BOOST.intermediario} · difícil +${ARENA_ACERTO_BOOST.avancado}. Diamante+: +${ARENA_ACERTO.basico} · +${ARENA_ACERTO.intermediario} · +${ARENA_ACERTO.avancado}`,
  },
  {
    icon: Trophy,
    titulo: "Gabaritar a rodada (8/8)",
    texto:
      "Se acertar todas as 8 questões da partida, você ganha um bônus extra no final.",
    destaque: `+${ARENA_BONUS_GABARITO} pts de bônus no fim da rodada perfeita`,
  },
  {
    icon: Trophy,
    titulo: "Até 3 rodadas por dia",
    texto:
      "Alunos podem jogar até 3 rodadas por dia. Professor e admin jogam à vontade, sem esse teto. Os pontos de cada rodada somam no ranking da temporada.",
    destaque: "Aluno: 3/dia · Professor e admin: sem limite",
  },
  {
    icon: Target,
    titulo: "Perguntas sem repetir cedo",
    texto:
      "As questões que já apareceram pra você ficam “riscadas” e só voltam depois que o banco daquele tipo (mistas ou redes) tiver sido todo usado.",
    destaque: "O sorteio continua aleatório — só entre as que ainda não saíram no ciclo.",
  },
  {
    icon: Target,
    titulo: `Fácil e médio até ${ARENA_COMPETICAO_AVANCADO_MIN_PA} PA`,
    texto:
      `Nos primeiros ${ARENA_COMPETICAO_AVANCADO_MIN_PA} pontos da temporada a Competição só puxa perguntas fáceis e medianas, para você subir com mais facilidade.`,
    destaque: `Depois de ${ARENA_COMPETICAO_AVANCADO_MIN_PA} PA o difícil entra no sorteio.`,
  },
  {
    icon: Trophy,
    titulo: `Redes a partir de ${ARENA_ENUNCIADO_GRANDE_MIN_PA} PA`,
    texto:
      `Enquanto você tem menos de ${ARENA_ENUNCIADO_GRANDE_MIN_PA} pontos na temporada, a rodada é só com perguntas mistas. A questão de redes entra como a 8ª depois dessa marca.`,
    destaque: "Assim o banco pequeno de redes não se esgota no começo da temporada.",
  },
  {
    icon: Target,
    titulo: `Perguntas curtas até ${ARENA_ENUNCIADO_GRANDE_MIN_PA} PA`,
    texto:
      `Enunciados longos cansam no começo. Até ${ARENA_ENUNCIADO_GRANDE_MIN_PA} pontos na temporada a Competição, o Treino e o Duelo só puxam perguntas curtas. Textão marcado como básico vira médio.`,
    destaque: `Depois de ${ARENA_ENUNCIADO_GRANDE_MIN_PA} PA o textão volta — no Duelo, os dois precisam da marca.`,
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
      "Sair no meio da partida (botão voltar ou fechar a página) desconta pontos. Para o aluno, também gasta uma das 3 rodadas do dia.",
    destaque: "−25 pts na temporada",
  },
  {
    icon: Moon,
    titulo: "Ficar muito tempo parado",
    texto:
      "Depois de 5 dias seguidos sem jogar a Competição, você perde pontos automaticamente a cada dia.",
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
