"use client";

import { motion } from "framer-motion";
import { Swords, Trophy, Minus } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { feedbackSpring } from "@/lib/motion/presets";
import type { DueloResultData } from "@/types/arena-duelo";

interface ArenaDueloResultProps {
  result: DueloResultData;
  onContinue: () => void;
}

export function ArenaDueloResult({ result, onContinue }: ArenaDueloResultProps) {
  const titulo = result.empate
    ? "Empate!"
    : result.sou_vencedor
      ? "Você venceu!"
      : "Duelo encerrado";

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
        {result.oponente_nome && (
          <p className="text-sm text-muted">vs {result.oponente_nome}</p>
        )}
      </div>

      <Card className="grid grid-cols-2 gap-4 text-center py-6">
        <div>
          <p className="text-xs text-muted mb-1">Você</p>
          <p className="text-2xl font-black text-accent tabular-nums">
            {result.meus_pontos}
          </p>
          <p className="text-xs text-muted">{result.acertos}/{result.total} acertos</p>
        </div>
        <div>
          <p className="text-xs text-muted mb-1">Oponente</p>
          <p className="text-2xl font-black tabular-nums">{result.oponente_pontos}</p>
        </div>
      </Card>

      <p className="text-center text-xs text-muted">
        Duelo amistoso — não conta no ranking mensal da Arena
      </p>

      <Button fullWidth size="lg" variant="duolingo" onClick={onContinue}>
        Voltar à Arena
      </Button>
    </motion.div>
  );
}
