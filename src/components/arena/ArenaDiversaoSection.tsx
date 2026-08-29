"use client";

import Image from "next/image";
import { motion } from "framer-motion";
import { Gamepad2 } from "lucide-react";
import { ARCADE_GAMES, type ArcadeGame } from "@/lib/games/arcade-catalog";
import { springBounce } from "@/lib/motion/presets";

function ArcadeThumb({
  game,
  className = "",
}: {
  game: ArcadeGame;
  className?: string;
}) {
  return (
    <Image
      src={game.thumbUrl}
      alt={game.nome}
      width={204}
      height={204}
      unoptimized
      className={`object-cover ${className}`}
    />
  );
}

export function ArenaDiversaoSection() {
  return (
    <motion.section
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.05, ...springBounce }}
      className="space-y-3"
      aria-labelledby="arena-diversao-title"
    >
      <div>
        <h1
          id="arena-diversao-title"
          className="flex items-center gap-2 text-xl font-bold text-foreground"
        >
          <Gamepad2 className="text-violet-400" size={22} />
          Área Diversão
        </h1>
        <p className="mt-1 text-sm text-muted">
          Escolha um jogo para relaxar no intervalo. Sem XP da Arena.
        </p>
      </div>

      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
        {ARCADE_GAMES.map((g, i) => (
          <motion.a
            key={g.id}
            href={g.url}
            target="_blank"
            rel="noopener noreferrer"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.08 + i * 0.04, ...springBounce }}
            className="group overflow-hidden rounded-2xl border border-white/10 bg-gradient-to-b from-white/[0.06] to-white/[0.02] text-left shadow-sm transition hover:border-white/25 active:scale-[0.98]"
            aria-label={`${g.nome} — abrir em nova aba`}
          >
            <div className="relative aspect-square w-full overflow-hidden bg-black/20">
              <ArcadeThumb
                game={g}
                className="h-full w-full transition duration-300 group-hover:scale-105"
              />
              <span
                className="absolute bottom-2 right-2 rounded-full px-2 py-0.5 text-[9px] font-black uppercase tracking-wide text-white shadow-md"
                style={{ backgroundColor: g.accent }}
              >
                Jogar
              </span>
            </div>
            <div className="p-2.5">
              <p className="truncate text-sm font-black text-foreground">{g.nome}</p>
              <p className="mt-0.5 truncate text-[11px] text-muted">{g.subtitle}</p>
            </div>
          </motion.a>
        ))}
      </div>
    </motion.section>
  );
}
