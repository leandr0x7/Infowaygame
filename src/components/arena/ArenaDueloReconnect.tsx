"use client";

import { Loader2, Swords } from "@/lib/icons/game";

interface ArenaDueloReconnectProps {
  oponenteNome: string;
}

export function ArenaDueloReconnect({ oponenteNome }: ArenaDueloReconnectProps) {
  return (
    <div className="flex min-h-[50vh] flex-col items-center justify-center gap-4 py-12 text-center">
      <div className="flex h-20 w-20 items-center justify-center rounded-full bg-fuchsia-500/20 ring-2 ring-fuchsia-400/40">
        <Loader2 className="animate-spin text-fuchsia-300" size={36} />
      </div>
      <p className="flex items-center gap-2 text-sm font-semibold text-foreground">
        <Swords size={16} className="text-fuchsia-400" />
        Carregando…
      </p>
      <p className="max-w-xs text-sm text-muted">
        Esperando{" "}
        <span className="font-semibold text-foreground">{oponenteNome}</span>{" "}
        reconectar. O tempo dos dois está pausado.
      </p>
    </div>
  );
}