"use client";

import { motion } from "framer-motion";
import { Swords, Trophy, Minus } from "@/lib/icons/game";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { feedbackSpring } from "@/lib/motion/presets";
import type { SalaCustomResultData } from "@/types/sala-custom";

interface SalaCustomResultProps {
  result: SalaCustomResultData;
  onContinue: () => void;
}

export function SalaCustomResult({ result, onContinue }: SalaCustomResultProps) {
  const titulo = result.empate
    ? "Empate!"
    : result.sou_vencedor
      ? "Seu time venceu!"
      : "Partida encerrada";

  const timeA = result.membros.filter((m) => m.time === "A");
  const timeB = result.membros.filter((m) => m.time === "B");

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={feedbackSpring}
      className="space-y-6 py-4"
    >
      <div className="text-center space-y-2">
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={feedbackSpring}
          className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-accent/20"
        >
          {result.empate ? (
            <Minus className="text-muted" size={40} />
          ) : result.sou_vencedor ? (
            <Trophy className="text-yellow-400" size={40} />
          ) : (
            <Swords className="text-muted" size={40} />
          )}
        </motion.div>
        <h2 className="text-2xl font-bold">{titulo}</h2>
        <p className="text-sm text-muted">
          Você no Time {result.meu_time} · {result.acertos}/{result.total}{" "}
          acertos · {result.meus_pontos} pts
        </p>
      </div>

      <Card className="grid grid-cols-2 gap-4 text-center py-6">
        <div>
          <p className="text-xs text-sky-400 mb-1 font-bold">Time A</p>
          <p className="text-2xl font-black text-sky-400 tabular-nums">
            {result.pontos_time_a}
          </p>
          <ul className="mt-2 space-y-0.5 text-xs text-muted">
            {timeA.map((m) => (
              <li key={m.profile_id}>
                {m.display_name} ({m.pontos})
              </li>
            ))}
          </ul>
        </div>
        <div>
          <p className="text-xs text-rose-400 mb-1 font-bold">Time B</p>
          <p className="text-2xl font-black text-rose-400 tabular-nums">
            {result.pontos_time_b}
          </p>
          <ul className="mt-2 space-y-0.5 text-xs text-muted">
            {timeB.map((m) => (
              <li key={m.profile_id}>
                {m.display_name} ({m.pontos})
              </li>
            ))}
          </ul>
        </div>
      </Card>

      <p className="text-center text-xs text-muted">
        Sala personalizada — não conta no ranking mensal da Arena
      </p>

      <Button fullWidth size="lg" variant="duolingo" onClick={onContinue}>
        Voltar ao Duelo
      </Button>
    </motion.div>
  );
}
