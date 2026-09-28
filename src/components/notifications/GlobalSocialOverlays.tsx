"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { ConviteDueloModal } from "@/components/arena/social/ConviteDueloModal";
import { ConviteRecusadoToast } from "@/components/notifications/ConviteRecusadoToast";
import { IncomingNotifToast } from "@/components/notifications/IncomingNotifToast";
import { PedidoAmizadeToast } from "@/components/notifications/PedidoAmizadeToast";
import { useArenaMatchmakingContext } from "@/contexts/ArenaMatchmakingContext";
import { useIsInGameplay } from "@/hooks/useIsInGameplay";
import { useNotifications } from "@/hooks/useNotifications";
import { buildAmigosChatUrl } from "@/lib/social/chat-url";
import type { Notificacao } from "@/types/database";

const TOAST_TIPOS = new Set(["mensagem", "ultrapassagem", "conquista", "sistema"]);

function notifKey(n: Notificacao): string {
  return `${n.id}:${n.created_at}`;
}

function hrefNotificacao(n: Notificacao): string {
  if (typeof n.data?.href === "string" && n.data.href.length > 0) {
    return n.data.href;
  }
  if (n.tipo === "mensagem") {
    const user =
      typeof n.data?.username === "string" ? n.data.username : "";
    return user ? buildAmigosChatUrl(user) : "/amigos?tab=mensagens";
  }
  if (n.tipo === "conquista") return "/perfil#conquistas";
  if (n.tipo === "ultrapassagem") return "/pratica";
  if (n.tipo === "convite_clan") return "/notificacoes";
  return "/notificacoes";
}

function viewingThisChat(
  n: Notificacao,
  pathname: string,
  chatParam: string | null
): boolean {
  if (n.tipo !== "mensagem") return false;
  if (!pathname.startsWith("/amigos")) return false;
  const chat = chatParam?.replace(/^@/, "").toLowerCase() ?? "";
  const user =
    typeof n.data?.username === "string"
      ? n.data.username.replace(/^@/, "").toLowerCase()
      : "";
  return Boolean(chat && user && chat === user);
}

export function GlobalSocialOverlays() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const chatParam = searchParams.get("chat");
  const inGameplay = useIsInGameplay();
  const { matchmaking } = useArenaMatchmakingContext();
  const { items, marcarLida, loading } = useNotifications();
  const [aceitando, setAceitando] = useState(false);
  const [erroAceite, setErroAceite] = useState("");
  const [toastDismissedId, setToastDismissedId] = useState<string | null>(null);
  const [dismissedIncoming, setDismissedIncoming] = useState<Set<string>>(
    () => new Set()
  );
  const knownKeysRef = useRef(new Set<string>());
  const [primed, setPrimed] = useState(false);

  const limparConvite = matchmaking.limparConvite;
  const pauseConviteExpiry = matchmaking.pauseConviteExpiry;
  const resumeConviteExpiry = matchmaking.resumeConviteExpiry;

  const handleDismissRecusa = useCallback(() => {
    limparConvite();
  }, [limparConvite]);

  useEffect(() => {
    if (!inGameplay) return;
    pauseConviteExpiry();
    return () => resumeConviteExpiry();
  }, [inGameplay, pauseConviteExpiry, resumeConviteExpiry]);

  useEffect(() => {
    if (loading || primed) return;
    for (const n of items) {
      knownKeysRef.current.add(notifKey(n));
    }
    setPrimed(true);
  }, [loading, items, primed]);

  const pedidoAmizade = useMemo(() => {
    if (inGameplay) return null;
    return (
      items.find(
        (n) =>
          (n.tipo === "pedido_amizade" || n.tipo === "convite_clan") &&
          !n.lida &&
          n.id !== toastDismissedId
      ) ?? null
    );
  }, [items, toastDismissedId, inGameplay]);

  const incoming = useMemo(() => {
    if (!primed || inGameplay) return null;
    if (pathname.startsWith("/notificacoes")) return null;
    return (
      items.find((n) => {
        if (n.lida || !TOAST_TIPOS.has(n.tipo)) return false;
        const key = notifKey(n);
        if (knownKeysRef.current.has(key)) return false;
        if (dismissedIncoming.has(key)) return false;
        if (viewingThisChat(n, pathname, chatParam)) return false;
        return true;
      }) ?? null
    );
  }, [items, primed, inGameplay, pathname, chatParam, dismissedIncoming]);

  const incomingKey = incoming ? notifKey(incoming) : null;

  const handleDismissToast = useCallback(() => {
    if (pedidoAmizade) {
      setToastDismissedId(pedidoAmizade.id);
      void marcarLida(pedidoAmizade.id);
    }
  }, [pedidoAmizade, marcarLida]);

  const handleDismissIncoming = useCallback(() => {
    if (!incomingKey) return;
    knownKeysRef.current.add(incomingKey);
    setDismissedIncoming((prev) => {
      const next = new Set(prev);
      next.add(incomingKey);
      return next;
    });
  }, [incomingKey]);

  async function handleAceitarDuelo() {
    setErroAceite("");
    setAceitando(true);
    const res = await matchmaking.aceitarConvite();
    setAceitando(false);
    if (res?.success) {
      router.push("/pratica/duelo");
      return;
    }
    setErroAceite(res?.error || "Não foi possível iniciar o duelo.");
  }

  const showDuelInvite = !inGameplay && Boolean(matchmaking.conviteAtivo);
  const conviteId = matchmaking.conviteAtivo?.convite_id ?? null;

  useEffect(() => {
    setErroAceite("");
  }, [conviteId]);

  return (
    <>
      <div className="pointer-events-none fixed inset-x-0 top-0 z-[75] px-3 pt-[max(0.4rem,env(safe-area-inset-top))]">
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
        <IncomingNotifToast
          notificacao={incoming}
          href={incoming ? hrefNotificacao(incoming) : undefined}
          onDismiss={handleDismissIncoming}
          onOpen={
            incoming
              ? () => {
                  void marcarLida(incoming.id);
                }
              : undefined
          }
        />
      </div>

      <ConviteDueloModal
        convite={showDuelInvite ? matchmaking.conviteAtivo : null}
        onAceitar={() => void handleAceitarDuelo()}
        onRecusar={() => {
          setErroAceite("");
          matchmaking.recusarConvite();
        }}
        loading={aceitando}
        erro={erroAceite}
      />
    </>
  );
}
