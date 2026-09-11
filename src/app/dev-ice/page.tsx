"use client";

/**
 * Harness de debug do INFO ICE (somente dev) — monta a cena sem guard de
 * sessão/perfil, para testes automatizados de render. Não existe em produção.
 */

import dynamic from "next/dynamic";

const SnowboardGame = dynamic(
  () => import("@/features/snowboard-game/SnowboardGame"),
  { ssr: false, loading: () => <div>Carregando INFO ICE…</div> }
);

export default function DevIcePage() {
  if (process.env.NODE_ENV === "production") return null;
  return <SnowboardGame />;
}
