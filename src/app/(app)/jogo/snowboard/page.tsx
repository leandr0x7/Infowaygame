"use client";

import dynamic from "next/dynamic";
import { useProfile } from "@/hooks/useProfile";
import { canAccessInfoIce } from "@/lib/games/info-ice-access";

function GameLoadingSkeleton() {
  return (
    <div className="flex h-[100dvh] items-center justify-center bg-slate-950 text-slate-400">
      Carregando INFO ICE…
    </div>
  );
}

const SnowboardGame = dynamic(
  () => import("@/features/snowboard-game/SnowboardGame"),
  { ssr: false, loading: () => <GameLoadingSkeleton /> }
);

export default function SnowboardPage() {
  const { profile, loading } = useProfile();
  const liberado = canAccessInfoIce(profile?.username);

  if (loading) {
    return <GameLoadingSkeleton />;
  }

  if (!liberado) {
    return (
      <div className="flex h-[100dvh] flex-col items-center justify-center gap-2 bg-slate-950 px-6 text-center">
        <p className="text-lg font-bold text-white">INFO ICE</p>
        <p className="text-sm text-slate-400">Estará disponível em breve!!</p>
      </div>
    );
  }

  return <SnowboardGame />;
}
