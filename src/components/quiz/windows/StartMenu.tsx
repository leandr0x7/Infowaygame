"use client";

import { motion, AnimatePresence } from "framer-motion";
import { FileText, Globe, Presentation, Settings, Table } from "lucide-react";
import { squashStretch } from "@/lib/motion/presets";

interface StartMenuProps {
  open: boolean;
  onOpenExcel: () => void;
  onOpenWord: () => void;
  onOpenPowerPoint: () => void;
  onClose: () => void;
}

const APPS = [
  { id: "edge", label: "Edge", icon: Globe, action: null },
  { id: "word", label: "Word", icon: FileText, action: "word" as const },
  { id: "excel", label: "Excel", icon: Table, action: "excel" as const },
  {
    id: "powerpoint",
    label: "PowerPoint",
    icon: Presentation,
    action: "powerpoint" as const,
  },
  { id: "settings", label: "Configurações", icon: Settings, action: null },
];

export function StartMenu({
  open,
  onOpenExcel,
  onOpenWord,
  onOpenPowerPoint,
  onClose,
}: StartMenuProps) {
  function handleAppClick(action: (typeof APPS)[number]["action"]) {
    if (action === "excel") onOpenExcel();
    if (action === "word") onOpenWord();
    if (action === "powerpoint") onOpenPowerPoint();
  }

  return (
    <AnimatePresence>
      {open && (
        <>
          <button
            type="button"
            aria-label="Fechar menu iniciar"
            className="absolute inset-0 z-20 bg-black/20"
            onClick={onClose}
          />
          <motion.div
            initial={{ opacity: 0, y: 24, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.98 }}
            transition={{ type: "spring", stiffness: 400, damping: 28 }}
            className="absolute bottom-14 left-1/2 z-30 w-[92%] max-w-[280px] -translate-x-1/2 rounded-2xl border border-white/20 bg-white/10 p-4 shadow-2xl backdrop-blur-2xl"
          >
            <p className="mb-3 text-xs font-semibold uppercase tracking-wide text-white/60">
              Aplicativos fixados
            </p>
            <div className="grid grid-cols-3 gap-3">
              {APPS.map((app) => {
                const Icon = app.icon;
                return (
                  <motion.button
                    key={app.id}
                    type="button"
                    {...squashStretch}
                    onClick={() => handleAppClick(app.action)}
                    className="flex flex-col items-center gap-1.5 rounded-xl p-2 transition-colors hover:bg-white/10"
                  >
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/15 border border-white/10">
                      <Icon size={22} className="text-white" />
                    </div>
                    <span className="text-[10px] font-medium text-white/90">
                      {app.label}
                    </span>
                  </motion.button>
                );
              })}
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
