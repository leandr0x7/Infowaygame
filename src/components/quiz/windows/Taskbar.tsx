"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Globe, Search, Table } from "lucide-react";
import { squashStretch } from "@/lib/motion/presets";

interface TaskbarProps {
  startMenuOpen: boolean;
  onToggleStart: () => void;
}

function WindowsLogo() {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5" aria-hidden>
      <path fill="currentColor" d="M3 5.5L10.5 4.2v7.3H3V5.5zm0 13V11.8h7.5v7.5L3 18.5zM12.8 3.8L21 2.2v9.3h-8.2V3.8zm0 16.4V11.8H21v9.3l-8.2-1.6z" />
    </svg>
  );
}

export function Taskbar({ startMenuOpen, onToggleStart }: TaskbarProps) {
  const [clock, setClock] = useState("");

  useEffect(() => {
    function tick() {
      setClock(
        new Date().toLocaleTimeString("pt-BR", {
          hour: "2-digit",
          minute: "2-digit",
        })
      );
    }
    tick();
    const id = setInterval(tick, 30_000);
    return () => clearInterval(id);
  }, []);

  return (
    <div className="absolute bottom-0 left-0 right-0 z-40 flex h-11 items-center justify-between border-t border-white/15 bg-white/10 px-2 backdrop-blur-xl">
      <div className="flex flex-1 items-center justify-center gap-1">
        <motion.button
          type="button"
          aria-label="Menu Iniciar"
          aria-pressed={startMenuOpen}
          onClick={onToggleStart}
          {...squashStretch}
          className={`flex h-9 w-9 items-center justify-center rounded-lg text-white transition-colors ${
            startMenuOpen ? "bg-white/20" : "hover:bg-white/10"
          }`}
        >
          <WindowsLogo />
        </motion.button>

        <motion.button
          type="button"
          aria-label="Pesquisar"
          {...squashStretch}
          className="flex h-9 w-9 items-center justify-center rounded-lg text-white/80 hover:bg-white/10"
        >
          <Search size={18} />
        </motion.button>

        {[Globe, Table].map((Icon, i) => (
          <motion.div
            key={i}
            {...squashStretch}
            className="flex h-9 w-9 items-center justify-center rounded-lg text-white/70"
          >
            <Icon size={18} />
          </motion.div>
        ))}
      </div>

      <div className="flex shrink-0 items-center gap-2 px-2 text-[11px] font-medium tabular-nums text-white/90">
        <span>{clock}</span>
      </div>
    </div>
  );
}
