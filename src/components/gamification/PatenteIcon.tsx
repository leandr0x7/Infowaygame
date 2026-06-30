"use client";

import {
  Award,
  Crown,
  Diamond,
  Flame,
  Gem,
  Medal,
  Sparkles,
  Star,
  type LucideIcon,
} from "lucide-react";
import type { Patente, PatenteSlug } from "@/lib/gamification/patentes";

const ICON_BY_SLUG: Record<PatenteSlug, LucideIcon> = {
  bronze: Medal,
  prata: Award,
  ouro: Star,
  platina: Gem,
  diamante: Diamond,
  mestre: Flame,
  elite: Sparkles,
  desafiante: Crown,
};

interface PatenteIconProps {
  patente: Patente;
  size?: "sm" | "md" | "lg";
  showEmoji?: boolean;
  className?: string;
}

export function PatenteIcon({
  patente,
  size = "md",
  showEmoji = false,
  className = "",
}: PatenteIconProps) {
  const px = size === "sm" ? 16 : size === "md" ? 20 : 26;
  const Icon = ICON_BY_SLUG[patente.slug];

  if (showEmoji) {
    return (
      <span
        className={`inline-flex items-center justify-center leading-none ${className}`}
        role="img"
        aria-hidden
        style={{ fontSize: px }}
      >
        {patente.emoji}
      </span>
    );
  }

  return (
    <Icon
      size={px}
      className={`shrink-0 ${patente.iconClass} ${className}`}
      aria-hidden
    />
  );
}
