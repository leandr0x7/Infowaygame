"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import {
  ArrowLeft,
  BellOff,
  Check,
  CrossMark,
  Medal,
  Rocket,
  Swords,
  MessageCircle,
  Trash2,
} from "@/lib/icons/game";
import { NotificacaoTypeIcon } from "@/components/notifications/NotificacaoTypeIcon";
import { useRouter } from "next/navigation";
import { useNotifications } from "@/hooks/useNotifications";
import { useAmigos } from "@/hooks/useAmigos";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import type { Notificacao } from "@/types/database";
import { isNotificacaoImportante } from "@/lib/notifications/importance";
import { buildAmigosChatUrl } from "@/lib/social/chat-url";
import { responderConviteClan } from "@/lib/data/clans";
import { createClient } from "@/lib/supabase/client";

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
  if (n.tipo === "pedido_amizade") {
    const amizadeId =
      typeof n.data?.amizade_id === "string" ? n.data.amizade_id : null;
    return amizadeId ? aceitosLocais.has(amizadeId) : false;
  }
  if (n.tipo === "convite_clan") {
    const conviteId =
      typeof n.data?.convite_id === "string" ? n.data.convite_id : null;
    return conviteId ? aceitosLocais.has(conviteId) : false;
  }
  return false;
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

function hrefSistemaNotificacao(n: Notificacao): string {
  if (typeof n.data?.href === "string" && n.data.href.startsWith("/")) {
    return n.data.href;
  }
  return "/notificacoes";
}

function NotifRow({
  n,
  onMarcarLida,
  onExcluir,
  onResponderAmizade,
  onResponderConviteClan,
  onIrArena,
  onIrPerfil,
  onIrChat,
  onIrSistema,
  respondendo,
  pedidoAceito,
}: {
  n: Notificacao;
  onMarcarLida: () => void;
  onExcluir: () => void;
  onResponderAmizade?: (amizadeId: string, aceitar: boolean) => void;
  onResponderConviteClan?: (conviteId: string, aceitar: boolean) => void;
  onIrArena?: () => void;
  onIrPerfil?: () => void;
  onIrChat?: () => void;
  onIrSistema?: () => void;
  respondendo?: boolean;
  pedidoAceito?: boolean;
}) {
  const isPedidoAmizade = n.tipo === "pedido_amizade";
  const isConviteClan = n.tipo === "convite_clan";
  const isDesafioDuelo = n.tipo === "desafio_duelo";
  const isConquista = isConquistaNotificacao(n.tipo);
  const isMensagem = n.tipo === "mensagem";
  const isSistema = n.tipo === "sistema";
  const sistemaHref = isSistema ? hrefSistemaNotificacao(n) : null;
  const amizadeId =
    isPedidoAmizade && typeof n.data?.amizade_id === "string"
      ? n.data.amizade_id
      : null;
  const conviteClanId =
    isConviteClan && typeof n.data?.convite_id === "string"
      ? n.data.convite_id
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
          onClick={
            isConquista && onIrPerfil
              ? onIrPerfil
              : isMensagem && onIrChat
                ? onIrChat
                : isSistema && onIrSistema
                  ? onIrSistema
                  : onMarcarLida
          }
          className="flex flex-1 items-start gap-3 text-left min-w-0"
        >
          <NotificacaoTypeIcon tipo={n.tipo} size={28} />
          <div className="flex-1 min-w-0">
            <p className="font-semibold leading-snug">{n.titulo}</p>
            <p className="whitespace-pre-wrap break-words text-sm text-muted">
              {n.mensagem}
            </p>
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

      {isConviteClan && conviteClanId && onResponderConviteClan && (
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
              Convite aceito
            </Button>
          ) : (
            <>
              <Button
                type="button"
                size="sm"
                variant="ghost"
                disabled={respondendo}
                onClick={() => onResponderConviteClan(conviteClanId, false)}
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
                onClick={() => onResponderConviteClan(conviteClanId, true)}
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
      {isMensagem && onIrChat && (
        <div className="mt-3 pl-11">
          <Button
            type="button"
            size="sm"
            variant="duolingo"
            onClick={onIrChat}
            className="gap-1"
          >
            <MessageCircle size={14} />
            Abrir conversa
          </Button>
        </div>
      )}
      {isSistema && onIrSistema && sistemaHref && sistemaHref !== "/notificacoes" && (
        <div className="mt-3 pl-11">
          <Button
            type="button"
            size="sm"
            variant="duolingo"
            onClick={onIrSistema}
            className="gap-1"
          >
            <Rocket size={14} />
            Abrir
          </Button>
        </div>
      )}
    </motion.div>
  );
}

function hrefChatNotificacao(n: Notificacao): string {
  if (typeof n.data?.href === "string" && n.data.href.length > 0) {
    return n.data.href;
  }
  const user = typeof n.data?.username === "string" ? n.data.username : "";
  return user ? buildAmigosChatUrl(user) : "/amigos?tab=mensagens";
}

function PontosNotifStack({
  items,
  onMarcarLida,
  onExcluir,
  onIrPerfil,
}: {
  items: Notificacao[];
  onMarcarLida: (id: string) => void;
  onExcluir: (id: string) => void;
  onIrPerfil: (n: Notificacao) => void;
}) {
  const [aberto, setAberto] = useState(false);
  if (items.length === 0) return null;

  const topo = items[0];
  const extras = items.slice(1);

  return (
    <section className="mt-4">
      <div className="mb-2 flex items-center justify-between">
        <h2 className="text-sm font-bold text-muted">Pontos e avisos</h2>
        {extras.length > 0 ? (
          <button
            type="button"
            onClick={() => setAberto((v) => !v)}
            className="text-xs font-semibold text-accent hover:underline"
          >
            {aberto ? "Recolher" : `Ver mais (${extras.length})`}
          </button>
        ) : null}
      </div>
      {aberto ? (
        <div className="flex flex-col gap-2">
          {items.map((n) => (
            <NotifRow
              key={n.id}
              n={n}
              onMarcarLida={() => onMarcarLida(n.id)}
              onExcluir={() => onExcluir(n.id)}
              onIrPerfil={
                isConquistaNotificacao(n.tipo)
                  ? () => onIrPerfil(n)
                  : undefined
              }
            />
          ))}
        </div>
      ) : (
        <div className="relative pb-2">
          {extras.slice(0, 2).map((n, i) => (
            <div
              key={n.id}
              aria-hidden
              className="absolute inset-x-2 rounded-xl border border-surface-border bg-surface-elevated/50"
              style={{
                top: (i + 1) * 8,
                bottom: -(i + 1) * 8,
                zIndex: 0,
                opacity: 0.45 - i * 0.12,
              }}
            />
          ))}
          <div className="relative z-[1]">
            <NotifRow
              n={topo}
              onMarcarLida={() => onMarcarLida(topo.id)}
              onExcluir={() => onExcluir(topo.id)}
              onIrPerfil={
                isConquistaNotificacao(topo.tipo)
                  ? () => onIrPerfil(topo)
                  : undefined
              }
            />
          </div>
        </div>
      )}
    </section>
  );
}

export default function NotificacoesPage() {
  const {
    items,
    loading,
    anyUnread,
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
  const [erroAcao, setErroAcao] = useState<string | null>(null);

  useEffect(() => {
    if (loading || !anyUnread) return;
    void marcarTodasLidas();
  }, [loading, anyUnread, marcarTodasLidas]);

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

  async function handleResponderConviteClan(conviteId: string, aceitar: boolean) {
    setRespondendoId(conviteId);
    setErroAcao(null);
    const supabase = createClient();
    try {
      await responderConviteClan(supabase, conviteId, aceitar);
      if (aceitar) {
        setAceitosLocais((prev) => new Set(prev).add(conviteId));
      } else {
        const notif = items.find(
          (n) => n.tipo === "convite_clan" && n.data?.convite_id === conviteId
        );
        if (notif) await excluirNotificacao(notif.id);
      }
      await refetch();
    } catch (e) {
      setErroAcao(e instanceof Error ? e.message : "Não foi possível responder");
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

  function handleIrChat(n: Notificacao) {
    void marcarLida(n.id);
    router.push(hrefChatNotificacao(n));
  }

  function handleIrSistema(n: Notificacao) {
    void marcarLida(n.id);
    const href = hrefSistemaNotificacao(n);
    if (href !== "/notificacoes") router.push(href);
  }

  const importantes = items.filter((n) => isNotificacaoImportante(n.tipo));
  const pontos = items.filter((n) => !isNotificacaoImportante(n.tipo));

  return (
    <div className="space-y-4">
      <button
        type="button"
        onClick={handleVoltar}
        className="inline-flex items-center gap-1.5 min-w-[10rem] py-3 pr-8 text-sm text-muted hover:text-accent transition-colors"
      >
        <ArrowLeft size={16} />
        Voltar
      </button>
      <h1 className="text-xl font-bold">Notificações</h1>
      {erroAcao ? <p className="text-sm text-red-400">{erroAcao}</p> : null}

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
          {importantes.map((n) => {
            const amizadeId =
              n.tipo === "pedido_amizade" &&
              typeof n.data?.amizade_id === "string"
                ? n.data.amizade_id
                : null;
            const conviteClanId =
              n.tipo === "convite_clan" &&
              typeof n.data?.convite_id === "string"
                ? n.data.convite_id
                : null;
            const acaoId = amizadeId ?? conviteClanId;

            return (
              <NotifRow
                key={n.id}
                n={n}
                onMarcarLida={() => marcarLida(n.id)}
                onExcluir={() => excluirNotificacao(n.id)}
                onResponderAmizade={handleResponderAmizade}
                onResponderConviteClan={handleResponderConviteClan}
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
                onIrChat={
                  n.tipo === "mensagem" ? () => handleIrChat(n) : undefined
                }
                onIrSistema={
                  n.tipo === "sistema" ? () => handleIrSistema(n) : undefined
                }
                respondendo={acaoId !== null && respondendoId === acaoId}
                pedidoAceito={
                  n.tipo === "pedido_amizade" || n.tipo === "convite_clan"
                    ? pedidoJaAceito(n, aceitosLocais)
                    : false
                }
              />
            );
          })}
          <PontosNotifStack
            items={pontos}
            onMarcarLida={marcarLida}
            onExcluir={excluirNotificacao}
            onIrPerfil={handleIrPerfil}
          />
        </div>
      )}
    </div>
  );
}
