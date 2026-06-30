"use client";

import type { ReactNode } from "react";
import { getPatente, type Patente } from "@/lib/gamification/patentes";
import { PatenteIcon } from "@/components/gamification/PatenteIcon";

interface PatenteBadgeProps {
  pontos: number;
  isTop3Global?: boolean;
  size?: "sm" | "md" | "lg";
  showPoints?: boolean;
  className?: string;
}

export function PatenteBadge({
  pontos,
  isTop3Global = false,
  size = "md",
  showPoints = false,
  className = "",
}: PatenteBadgeProps) {
  const patente = getPatente(pontos, isTop3Global);
  const textSize =
    size === "sm" ? "text-xs" : size === "md" ? "text-sm" : "text-base";

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 font-semibold ${textSize} ${patente.textClass} ${patente.borderClass} ${patente.badgeClass} ${className}`}
    >
      <PatenteIcon patente={patente} size={size} />
      <span>Patente {patente.nome}</span>
      {showPoints && (
        <span className="text-muted font-normal tabular-nums">
          · {pontos.toLocaleString("pt-BR")} PA
        </span>
      )}
    </span>
  );
}

export function PatenteCard({
  pontos,
  isTop3Global = false,
  children,
  className = "",
}: {
  pontos: number;
  isTop3Global?: boolean;
  children?: ReactNode;
  className?: string;
}) {
  const patente = getPatente(pontos, isTop3Global);
  return (
    <div
      className={`rounded-2xl border p-4 ${patente.borderClass} ${patente.cardClass} ${patente.badgeClass} ${className}`}
    >
      {children ?? (
        <PatenteBadge
          pontos={pontos}
          isTop3Global={isTop3Global}
          size="md"
          showPoints
        />
      )}
    </div>
  );
}
