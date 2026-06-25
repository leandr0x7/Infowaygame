import { type ReactNode } from "react";

interface CardProps {
  children: ReactNode;
  className?: string;
  onClick?: () => void;
}

export function Card({ children, className = "", onClick }: CardProps) {
  return (
    <div
      onClick={onClick}
      className={`rounded-2xl bg-surface-elevated border border-surface-border p-4 ${onClick ? "cursor-pointer hover:border-accent/50 transition-colors" : ""} ${className}`}
    >
      {children}
    </div>
  );
}
