"use client";

import { motion } from "framer-motion";
import { FolderPlus, Trash2 } from "lucide-react";
import type { ContextTarget } from "@/lib/simulator/types";

export interface ContextMenuItem {
  id: string;
  label: string;
  icon: typeof FolderPlus;
  action: () => void;
}

interface ContextMenuProps {
  x: number;
  y: number;
  target: ContextTarget;
  onAction: (actionId: string) => void;
  onClose: () => void;
}

function itemsForTarget(
  target: ContextTarget,
  onAction: (id: string) => void
): ContextMenuItem[] {
  switch (target) {
    case "recycle_bin":
      return [
        {
          id: "empty_recycle",
          label: "Esvaziar lixeira",
          icon: Trash2,
          action: () => onAction("empty_recycle"),
        },
      ];
    case "desktop":
    case "documents":
      return [
        {
          id: "new_folder",
          label: "Nova pasta",
          icon: FolderPlus,
          action: () => onAction("new_folder"),
        },
      ];
    default:
      return [];
  }
}

export function ContextMenu({ x, y, target, onAction, onClose }: ContextMenuProps) {
  const items = itemsForTarget(target, onAction);

  if (items.length === 0) return null;

  return (
    <>
      <button
        type="button"
        aria-label="Fechar menu"
        className="absolute inset-0 z-40 touch-manipulation"
        onPointerDown={(e) => {
          e.preventDefault();
          onClose();
        }}
      />
      <motion.div
        initial={{ opacity: 0, scale: 0.92, y: 4 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ type: "spring", stiffness: 400, damping: 22 }}
        style={{ left: x, top: y }}
        className="absolute z-50 min-w-[160px] overflow-hidden rounded-xl border border-white/20 bg-surface-elevated/95 shadow-xl backdrop-blur-xl"
      >
        {items.map((item) => {
          const Icon = item.icon;
          return (
            <button
              key={item.id}
              type="button"
              onPointerDown={(e) => {
                e.preventDefault();
                item.action();
                onClose();
              }}
              className="flex w-full touch-manipulation items-center gap-2 border-b-4 border-surface-border bg-surface-elevated px-3 py-2.5 text-left text-sm font-medium text-foreground transition-all duration-75 last:border-b-0 active:translate-y-1 active:border-b-0 hover:bg-accent/10"
            >
              <Icon size={16} className="text-accent" />
              {item.label}
            </button>
          );
        })}
      </motion.div>
    </>
  );
}
