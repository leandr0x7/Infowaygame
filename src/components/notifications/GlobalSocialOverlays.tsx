"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { ConviteDueloModal } from "@/components/arena/social/ConviteDueloModal";
import { ConviteRecusadoToast } from "@/components/notifications/ConviteRecusadoToast";
import { PedidoAmizadeToast } from "@/components/notifications/PedidoAmizadeToast";
import { useArenaMatchmakingContext } from "@/contexts/ArenaMatchmakingContext";
import { useIsInGameplay } from "@/hooks/useIsInGameplay";
import { useNotifications } from "@/hooks/useNotifications";

export function GlobalSocialOverlays() {
  const router = useRouter();
  const inGameplay = useIsInGameplay();
  const { matchmaking } = useArenaMatchmakingContext();
  const { items, marcarLida } = useNotifications();
  const [aceitando, setAceitando] = useState(false);
  const [toastDismissedId, setToastDismissedId] = useState<string | null>(null);

  const limparConvite = matchmaking.limparConvite;
  const pauseConviteExpiry = matchmaking.pauseConviteExpiry;
  const resumeConviteExpiry = matchmaking.resumeConviteExpiry;

  const handleDismissRecusa = useCallback(() => {
    limparConvite();
  }, [limparConvite]);

  // Congela o TTL do convite enquanto o aluno está em partida — senão o modal
  // fica oculto e o timer zera antes de sair do quiz/duelo.
  useEffect(() => {
    if (!inGameplay) return;
    pauseConviteExpiry();
    return () => resumeConviteExpiry();
  }, [inGameplay, pauseConviteExpiry, resumeConviteExpiry]);

  const pedidoAmizade = useMemo(() => {
    return (
      items.find(
        (n) =>
          n.tipo === "pedido_amizade" && !n.lida && n.id !== toastDismissedId
      ) ?? null
    );
  }, [items, toastDismissedId]);

  const handleDismissToast = useCallback(() => {
    if (pedidoAmizade) {
      setToastDismissedId(pedidoAmizade.id);
      void marcarLida(pedidoAmizade.id);
    }
  }, [pedidoAmizade, marcarLida]);

  async function handleAceitarDuelo() {
    setAceitando(true);
    const res = await matchmaking.aceitarConvite();
    setAceitando(false);
    if (res?.success) {
      router.push("/pratica/duelo");
    }
  }

  const showDuelInvite = !inGameplay && Boolean(matchmaking.conviteAtivo);

  return (
    <>
      <div className="pointer-events-none fixed inset-x-0 top-[calc(env(safe-area-inset-top)+3.25rem)] z-[60] px-4">
        <ConviteRecusadoToast
          nome={
            matchmaking.conviteRecusado
              ? matchmaking.conviteRecusadoNome ?? "O amigo"
              : null
          }
          onDismiss={handleDismissRecusa}
        />
        <PedidoAmizadeToast
          notificacao={pedidoAmizade}
          onDismiss={handleDismissToast}
        />
      </div>

      <ConviteDueloModal
        convite={showDuelInvite ? matchmaking.conviteAtivo : null}
        onAceitar={() => void handleAceitarDuelo()}
        onRecusar={matchmaking.recusarConvite}
        loading={aceitando}
      />
    </>
  );
}
