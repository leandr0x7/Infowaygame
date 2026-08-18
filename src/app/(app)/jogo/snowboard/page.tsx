"use client";

import dynamic from "next/dynamic";
import { useAreaBloqueada } from "@/hooks/useAreasApp";

function GameLoadingSkeleton() {
  return (
    <div className="flex h-[100dvh] items-center justify-center bg-slate-950 text-slate-400">
      Carregando Snowboard Data Run…
    </div>
  );
}

const SnowboardGame = dynamic(
  () => import("@/features/snowboard-game/SnowboardGame"),
  { ssr: false, loading: () => <GameLoadingSkeleton /> }
);

export default function SnowboardPage() {
  const bloqueado = useAreaBloqueada("snowboard");
  if (bloqueado) {
    return (
      <div className="flex h-[100dvh] flex-col items-center justify-center gap-2 bg-slate-950 px-6 text-center">
        <p className="text-lg font-bold text-white">Snowboard Data Run</p>
        <p className="text-sm text-slate-400">
          Esta área está temporariamente bloqueada.
        </p>
      </div>
    );
  }
  return <SnowboardGame />;
}
