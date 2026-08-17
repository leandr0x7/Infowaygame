"use client";

import dynamic from "next/dynamic";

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
  return <SnowboardGame />;
}
