"use client";

import { motion } from "framer-motion";
import { Swords } from "@/lib/icons/game";
import { Loader2 } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";

interface ArenaDueloWaitingProps {
  oponenteNome: string;
  meusPontos: number;
  acertos: number;
  total: number;
  onSair?: () => void | Promise<void>;
  saindo?: boolean;
  mensagem?: string | null;
  oponenteDesconectado?: boolean;
}

export function ArenaDueloWaiting({
  oponenteNome,
  meusPontos,
  acertos,
  total,
  onSair,
  saindo,
  mensagem,
  oponenteDesconectado,
}: ArenaDueloWaitingProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-6 py-8 text-center"
    >
      <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-accent/20">
        <Loader2 className="text-accent animate-spin" size={36} />
      </div>
      <div className="space-y-2">
        <h2 className="text-xl font-bold flex items-center justify-center gap-2">
          <Swords size={22} className="text-accent" />
          Aguardando oponente…
        </h2>
        <p className="text-sm text-muted">
          {oponenteDesconectado ? (
            <>
              Carregando… esperando{" "}
              <span className="font-semibold text-foreground">{oponenteNome}</span>{" "}
              reconectar. O tempo está pausado.
            </>
          ) : (
            <>
              Você terminou! Esperando{" "}
              <span className="font-semibold text-foreground">{oponenteNome}</span>{" "}
              concluir as questões.
            </>
          )}
        </p>
        {mensagem ? (
          <p className="text-sm text-yellow-400">{mensagem}</p>
        ) : null}
      </div>
      <Card className="py-4 px-6 inline-block mx-auto">
        <p className="text-xs text-muted mb-1">Sua pontuação</p>
        <p className="text-2xl font-black text-accent tabular-nums">{meusPontos} pts</p>
        <p className="text-xs text-muted mt-1">
          {acertos}/{total} acertos
        </p>
      </Card>
      {onSair ? (
        <Button
          type="button"
          variant="ghost"
          size="sm"
          disabled={saindo}
          onClick={() => void onSair()}
        >
          {saindo ? "Saindo…" : "Sair da espera"}
        </Button>
      ) : null}
    </motion.div>
  );
}
