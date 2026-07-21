"use client";

import { motion } from "framer-motion";
import { Swords, Trophy, Minus } from "@/lib/icons/game";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { feedbackSpring } from "@/lib/motion/presets";
import {
  isSalaCustomFfa,
  type SalaCustomResultData,
} from "@/types/sala-custom";

interface SalaCustomResultProps {
  result: SalaCustomResultData;
  onContinue: () => void;
}

export function SalaCustomResult({ result, onContinue }: SalaCustomResultProps) {
  const ffa =
    result.modo === "ffa" || isSalaCustomFfa(result.formato);

  if (ffa) {
    const ranking = [...result.membros].sort(
      (a, b) => b.pontos - a.pontos || a.ordem_entrada - b.ordem_entrada
    );
    const titulo = result.empate
      ? "Empate!"
      : result.sou_vencedor
        ? "Você venceu!"
        : "Partida encerrada";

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
            Todos contra todos · {result.acertos}/{result.total} acertos ·{" "}
            {result.meus_pontos} pts
          </p>
        </div>

        <Card className="space-y-2 py-4">
          <p className="text-xs font-bold text-muted uppercase px-1">Ranking</p>
          <ol className="space-y-2">
            {ranking.map((m, i) => {
              const isWinner =
                result.vencedor_profile_id != null &&
                m.profile_id === result.vencedor_profile_id;
              return (
                <li
                  key={m.profile_id}
                  className={`flex items-center gap-3 rounded-xl px-3 py-2 ${
                    isWinner
                      ? "bg-yellow-400/10 border border-yellow-400/30"
                      : "bg-surface-elevated"
                  }`}
                >
                  <span className="w-6 text-sm font-black text-muted tabular-nums">
                    {i + 1}º
                  </span>
                  <span className="flex-1 truncate text-sm font-medium">
                    {m.display_name}
                  </span>
                  <span className="text-sm font-bold tabular-nums">
                    {m.pontos} pts
                  </span>
                </li>
              );
            })}
          </ol>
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
