"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import {
  ArrowLeft,
  BellOff,
  Check,
  CheckCheck,
  CrossMark,
  Medal,
  Swords,
  Trash2,
} from "@/lib/icons/game";
import { NotificacaoTypeIcon } from "@/components/notifications/NotificacaoTypeIcon";
import { useRouter } from "next/navigation";
import { useNotifications } from "@/hooks/useNotifications";
import { useAmigos } from "@/hooks/useAmigos";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import type { Notificacao } from "@/types/database";

function tempoRelativo(iso: string): string {
  const diff = Date.now() - new Date(iso).getTime();
  const min = Math.floor(diff / 60000);
  if (min < 1) return "agora";
  if (min < 60) return `${min} min`;
  const h = Math.floor(min / 60);
  if (h < 24) return `${h} h`;
  const d = Math.floor(h / 24);
  return `${d} d`;
}

function pedidoJaAceito(n: Notificacao, aceitosLocais: Set<string>): boolean {
  if (n.data?.respondido === "aceito") return true;
  const amizadeId =
    typeof n.data?.amizade_id === "string" ? n.data.amizade_id : null;
  return amizadeId ? aceitosLocais.has(amizadeId) : false;
}

function hrefConquistaNotificacao(n: Notificacao): string {
  const href =
    typeof n.data?.href === "string" && n.data.href.length > 0
      ? n.data.href
      : "/perfil";
  const hash =
    typeof n.data?.hash === "string" && n.data.hash.length > 0
      ? n.data.hash
      : "conquistas";
  return `${href}#${hash}`;
}

function isConquistaNotificacao(tipo: Notificacao["tipo"]): boolean {
  return tipo === "conquista" || tipo === "conquista_moedas";
}

function NotifRow({
  n,
  onMarcarLida,
  onExcluir,
  onResponderAmizade,
  onIrArena,
  onIrPerfil,
  respondendo,
  pedidoAceito,
}: {
  n: Notificacao;
  onMarcarLida: () => void;
  onExcluir: () => void;
  onResponderAmizade?: (amizadeId: string, aceitar: boolean) => void;
  onIrArena?: () => void;
  onIrPerfil?: () => void;
  respondendo?: boolean;
  pedidoAceito?: boolean;
}) {
  const isPedidoAmizade = n.tipo === "pedido_amizade";
  const isDesafioDuelo = n.tipo === "desafio_duelo";
  const isConquista = isConquistaNotificacao(n.tipo);
  const amizadeId =
    isPedidoAmizade && typeof n.data?.amizade_id === "string"
      ? n.data.amizade_id
      : null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      className={`rounded-xl border px-3 py-3 transition-colors ${
        n.lida
          ? "border-surface-border bg-surface-elevated/40"
          : "border-accent/40 bg-accent/10"
      }`}
    >
      <div className="flex items-start gap-2">
        <button
          type="button"
          onClick={isConquista && onIrPerfil ? onIrPerfil : onMarcarLida}
          className="flex flex-1 items-start gap-3 text-left min-w-0"
        >
          <NotificacaoTypeIcon tipo={n.tipo} size={28} />
          <div className="flex-1 min-w-0">
            <p className="font-semibold leading-snug">{n.titulo}</p>
            <p className="text-sm text-muted">{n.mensagem}</p>
            <p className="text-[11px] text-muted mt-1">
              {tempoRelativo(n.created_at)}
            </p>
          </div>
          {!n.lida && (
            <span className="mt-1 h-2 w-2 shrink-0 rounded-full bg-accent" />
          )}
        </button>
        <button
          type="button"
          onClick={onExcluir}
          className="shrink-0 rounded-lg p-1.5 text-muted hover:bg-surface-border hover:text-foreground transition-colors"
          aria-label="Apagar notificação"
          title="Apagar"
        >
          <Trash2 size={16} />
        </button>
      </div>

      {isPedidoAmizade && amizadeId && onResponderAmizade && (
        <div className="mt-3 flex gap-2 pl-11">
          {pedidoAceito ? (
            <Button
              type="button"
              size="sm"
              variant="ghost"
              disabled
              className="gap-1 text-accent font-semibold"
            >
              <Check size={14} />
              Pedido aceito
            </Button>
          ) : (
            <>
              <Button
                type="button"
                size="sm"
                variant="ghost"
                disabled={respondendo}
                onClick={() => onResponderAmizade(amizadeId, false)}
                className="gap-1 text-muted"
              >
                <CrossMark size={14} />
                Recusar
              </Button>
              <Button
                type="button"
                size="sm"
                variant="duolingo"
                disabled={respondendo}
                onClick={() => onResponderAmizade(amizadeId, true)}
                className="gap-1"
              >
                <Check size={14} />
                Aceitar
              </Button>
            </>
          )}
        </div>
      )}

      {isDesafioDuelo && onIrArena && (
        <div className="mt-3 pl-11">
          <Button
            type="button"
            size="sm"
            variant="duolingo"
            onClick={onIrArena}
            className="gap-1"
          >
            <Swords size={14} />
            Ir para Arena
          </Button>
        </div>
      )}

      {isConquista && onIrPerfil && (
        <div className="mt-3 pl-11">
          <Button
            type="button"
            size="sm"
            variant="duolingo"
            onClick={onIrPerfil}
            className="gap-1"
          >
            <Medal size={14} />
            Ver conquistas
          </Button>
        </div>
      )}
    </motion.div>
  );
}

export default function NotificacoesPage() {
  const {
    items,
    loading,
    unread,
    marcarLida,
    marcarTodasLidas,
    excluirNotificacao,
    resolverDesafioDuelo,
    refetch,
  } = useNotifications();
  const { responderPedido } = useAmigos();
  const router = useRouter();
  const [respondendoId, setRespondendoId] = useState<string | null>(null);
  const [aceitosLocais, setAceitosLocais] = useState<Set<string>>(new Set());

  async function handleResponderAmizade(amizadeId: string, aceitar: boolean) {
    setRespondendoId(amizadeId);
    const res = await responderPedido(amizadeId, aceitar);
    if (res.success) {
      if (aceitar) {
        setAceitosLocais((prev) => new Set(prev).add(amizadeId));
      } else {
        const notif = items.find(
          (n) =>
            n.tipo === "pedido_amizade" && n.data?.amizade_id === amizadeId
        );
        if (notif) await excluirNotificacao(notif.id);
      }
      await refetch();
    }
    setRespondendoId(null);
  }

  function handleVoltar() {
    if (typeof window !== "undefined" && window.history.length > 1) {
      router.back();
    } else {
      router.push("/aprender");
    }
  }

  function handleIrArena(n: Notificacao) {
    if (typeof n.data?.convite_id === "string") {
      void resolverDesafioDuelo(n.data.convite_id);
    }
    void excluirNotificacao(n.id);
    router.push("/pratica/duelo");
  }

  function handleIrPerfil(n: Notificacao) {
    void marcarLida(n.id);
    router.push(hrefConquistaNotificacao(n));
  }

  return (
    <div className="space-y-4">
      <button
        type="button"
        onClick={handleVoltar}
        className="inline-flex items-center gap-1.5 text-sm text-muted hover:text-accent transition-colors"
      >
        <ArrowLeft size={16} />
        Voltar
      </button>
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-bold">Notificações</h1>
        {unread > 0 && (
          <button
            onClick={marcarTodasLidas}
            className="flex items-center gap-1 text-sm text-accent hover:underline"
          >
            <CheckCheck size={16} />
            Marcar todas
          </button>
        )}
      </div>

      {loading ? (
        <p className="text-center text-muted py-8">Carregando...</p>
      ) : items.length === 0 ? (
        <Card className="text-center py-12">
          <BellOff size={40} className="mx-auto text-muted mb-3" />
          <p className="font-semibold mb-1">Nenhuma notificação ainda</p>
          <p className="text-sm text-muted">
            Pratique e suba no ranking para receber novidades aqui.
          </p>
        </Card>
      ) : (
        <div className="flex flex-col gap-2">
          {items.map((n) => {
            const amizadeId =
              n.tipo === "pedido_amizade" &&
              typeof n.data?.amizade_id === "string"
                ? n.data.amizade_id
                : null;

            return (
              <NotifRow
                key={n.id}
                n={n}
                onMarcarLida={() => marcarLida(n.id)}
                onExcluir={() => excluirNotificacao(n.id)}
                onResponderAmizade={handleResponderAmizade}
                onIrArena={
                  n.tipo === "desafio_duelo"
                    ? () => handleIrArena(n)
                    : undefined
                }
                onIrPerfil={
                  isConquistaNotificacao(n.tipo)
                    ? () => handleIrPerfil(n)
                    : undefined
                }
                respondendo={amizadeId !== null && respondendoId === amizadeId}
                pedidoAceito={
                  n.tipo === "pedido_amizade"
                    ? pedidoJaAceito(n, aceitosLocais)
                    : false
                }
              />
            );
          })}
        </div>
      )}
    </div>
  );
}
