"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { createPortal } from "react-dom";
import { motion, AnimatePresence } from "framer-motion";
import { ExternalLink, Gamepad2, X } from "lucide-react";
import {
  ARCADE_GAMES,
  openArcadeExternal,
  type ArcadeGame,
} from "@/lib/games/arcade-catalog";
import { useArenaFocus } from "@/contexts/ArenaFocusContext";
import { springBounce } from "@/lib/motion/presets";

const IFRAME_ALLOW =
  "autoplay; fullscreen; gamepad; accelerometer; gyroscope; magnetometer; pointer-lock; clipboard-write";
const IFRAME_SANDBOX =
  "allow-scripts allow-same-origin allow-pointer-lock allow-popups allow-popups-to-escape-sandbox allow-forms allow-modals allow-orientation-lock";

function ArcadeThumb({
  game,
  className = "",
}: {
  game: ArcadeGame;
  className?: string;
}) {
  if (game.thumbUrl) {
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

  const initial = game.nome.replace(/[^a-zA-Z0-9]/g, "").charAt(0) || "?";
  return (
    <div
      className={`flex h-full w-full items-center justify-center bg-gradient-to-br from-white/10 to-black/40 ${className}`}
      style={{
        backgroundImage: `linear-gradient(135deg, ${game.accent}55 0%, ${game.accent}22 45%, var(--fundo-card) 100%)`,
      }}
      aria-hidden
    >
      <span className="text-3xl font-black text-white/90 drop-shadow-md">{initial}</span>
    </div>
  );
}

function ArcadeCardBody({ game }: { game: ArcadeGame }) {
  return (
    <>
      <div className="relative aspect-square w-full overflow-hidden bg-black/20">
        <ArcadeThumb
          game={game}
          className="h-full w-full transition duration-300 group-hover:scale-105"
        />
        <span
          className="absolute bottom-2 right-2 rounded-full px-2 py-0.5 text-[9px] font-black uppercase tracking-wide text-white shadow-md"
          style={{ backgroundColor: game.accent }}
        >
          {game.embed ? "Jogar" : "Abrir"}
        </span>
      </div>
      <div className="p-2.5">
        <p className="truncate text-sm font-black text-foreground">{game.nome}</p>
        <p className="mt-0.5 truncate text-[11px] text-muted">{game.subtitle}</p>
      </div>
    </>
  );
}

function ArcadeEmbedPlayer({
  game,
  onClose,
}: {
  game: ArcadeGame;
  onClose: () => void;
}) {
  const { setActive } = useArenaFocus();
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    setActive(true);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      setActive(false);
      document.body.style.overflow = prev;
    };
  }, [setActive]);

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const ui = (
    <motion.div
      className="tema-escuro fixed inset-0 z-[90] flex flex-col bg-black"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.2 }}
      role="dialog"
      aria-modal
      aria-label={game.nome}
    >
      <header className="flex shrink-0 items-center justify-between gap-3 border-b border-white/10 bg-[var(--fundo-card)] px-3 py-2 pt-[max(0.5rem,env(safe-area-inset-top))]">
        <div className="min-w-0">
          <p className="truncate text-sm font-black text-white">{game.nome}</p>
          <p className="truncate text-[11px] text-white/50">{game.subtitle}</p>
        </div>
        <div className="flex shrink-0 items-center gap-1.5">
          <button
            type="button"
            onClick={() => openArcadeExternal(game.url)}
            className="inline-flex h-10 items-center justify-center gap-1.5 rounded-full bg-white/10 px-3 text-xs font-bold text-white hover:bg-white/20"
          >
            <ExternalLink size={14} />
            Navegador
          </button>
          <button
            type="button"
            onClick={onClose}
            className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-white/10 text-white hover:bg-white/20"
            aria-label="Fechar jogo"
          >
            <X size={20} />
          </button>
        </div>
      </header>

      <div className="relative min-h-0 w-full flex-1 bg-black">
        {!loaded ? (
          <p className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center text-sm font-medium text-white/60">
            Carregando {game.nome}…
          </p>
        ) : null}
        <iframe
          src={game.url}
          title={game.nome}
          className="h-full w-full border-0 bg-black"
          allow={IFRAME_ALLOW}
          sandbox={IFRAME_SANDBOX}
          referrerPolicy="strict-origin-when-cross-origin"
          allowFullScreen
          onLoad={() => setLoaded(true)}
        />
      </div>
    </motion.div>
  );

  if (typeof document === "undefined") return null;
  return createPortal(ui, document.body);
}

export function ArenaDiversaoSection() {
  const [embedGame, setEmbedGame] = useState<ArcadeGame | null>(null);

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
          Escolha um jogo para relaxar no intervalo. Sem XP da Arena. A maioria abre
          no navegador para não travar nem sair daqui por engano.
        </p>
      </div>

      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
        {ARCADE_GAMES.map((g, i) =>
          g.embed ? (
            <motion.button
              key={g.id}
              type="button"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.08 + i * 0.04, ...springBounce }}
              onClick={() => setEmbedGame(g)}
              className="group overflow-hidden rounded-2xl border border-surface-border bg-gradient-to-b from-surface-elevated to-surface-elevated/60 text-left shadow-sm transition hover:border-white/25 active:scale-[0.98]"
              aria-label={`${g.nome} — jogar aqui`}
            >
              <ArcadeCardBody game={g} />
            </motion.button>
          ) : (
            <motion.button
              key={g.id}
              type="button"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.08 + i * 0.04, ...springBounce }}
              onClick={() => openArcadeExternal(g.url)}
              className="group overflow-hidden rounded-2xl border border-surface-border bg-gradient-to-b from-surface-elevated to-surface-elevated/60 text-left shadow-sm transition hover:border-white/25 active:scale-[0.98]"
              aria-label={`${g.nome} — abrir em nova aba`}
            >
              <ArcadeCardBody game={g} />
            </motion.button>
          )
        )}
      </div>

      <AnimatePresence>
        {embedGame ? (
          <ArcadeEmbedPlayer
            key={embedGame.id}
            game={embedGame}
            onClose={() => setEmbedGame(null)}
          />
        ) : null}
      </AnimatePresence>
    </motion.section>
  );
}
