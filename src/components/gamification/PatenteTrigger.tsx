"use client";

import {
  useState,
  type ButtonHTMLAttributes,
  type MouseEvent,
  type ReactNode,
} from "react";
import type { Patente } from "@/lib/gamification/patentes";
import { PatenteDetailModal } from "@/components/gamification/PatenteDetailModal";

interface PatenteTriggerProps
  extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, "onClick"> {
  patente: Patente;
  /** PA do usuário (opcional, para progresso no popup). */
  pontosAtuais?: number;
  children: ReactNode;
}

/** Torna qualquer conteúdo clicável para abrir o popup da patente. */
export function PatenteTrigger({
  patente,
  pontosAtuais,
  children,
  className = "",
  ...props
}: PatenteTriggerProps) {
  const [open, setOpen] = useState(false);

  function handleClick(e: MouseEvent<HTMLButtonElement>) {
    e.preventDefault();
    e.stopPropagation();
    setOpen(true);
  }

  return (
    <>
      <button
        type="button"
        onClick={handleClick}
        aria-label={`Ver detalhes da patente ${patente.nome}`}
        title={`Patente ${patente.nome}`}
        className={`cursor-pointer appearance-none bg-transparent p-0 text-left border-0 ${className}`}
        {...props}
      >
        {children}
      </button>
      <PatenteDetailModal
        patente={patente}
        open={open}
        onClose={() => setOpen(false)}
        pontosAtuais={pontosAtuais}
      />
    </>
  );
}
