"use client";

import { type ButtonHTMLAttributes, type Ref } from "react";
import { useSounds } from "@/contexts/SoundsContext";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "ghost" | "outline" | "duolingo";
  size?: "sm" | "md" | "lg";
  fullWidth?: boolean;
  /** React 19: ref chega como prop comum. */
  ref?: Ref<HTMLButtonElement>;
}

const variants = {
  primary:
    "bg-accent hover:bg-accent-hover text-white shadow-lg shadow-accent/25",
  duolingo:
    "bg-[var(--jogo)] hover:brightness-110 text-white border-b-4 border-[var(--jogo-escuro)] translate-y-[4px] active:border-b-0 active:translate-y-1 uppercase tracking-wide font-bold shadow-md",
  secondary: "bg-surface-elevated hover:bg-surface-border text-foreground",
  ghost: "hover:bg-surface-elevated text-muted",
  outline:
    "border border-surface-border hover:border-accent text-foreground bg-transparent",
};

const sizes = {
  sm: "px-3 py-1.5 text-sm rounded-lg",
  md: "px-5 py-2.5 text-sm rounded-xl",
  lg: "px-6 py-3.5 text-base rounded-2xl font-semibold",
};

export function Button({
  variant = "primary",
  size = "md",
  fullWidth,
  className = "",
  children,
  onClick,
  type = "button",
  ...props
}: ButtonProps) {
  const { playTap } = useSounds();
  const isDuolingo = variant === "duolingo";

  return (
    <button
      {...props}
      type={type}
      className={`inline-flex items-center justify-center font-medium transition-all duration-75 disabled:opacity-50 disabled:pointer-events-none ${
        isDuolingo ? "" : "active:scale-[0.98]"
      } ${variants[variant]} ${sizes[size]} ${fullWidth ? "w-full" : ""} ${className}`}
      onClick={(e) => {
        playTap();
        onClick?.(e);
      }}
    >
      {children}
    </button>
  );
}
