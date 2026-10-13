"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowLeft, Plus, Users } from "lucide-react";
import { AmigoChat } from "@/components/arena/social/AmigoChat";
import { ConversasList } from "@/components/arena/social/ConversasList";
import { AvatarImage } from "@/components/profile/AvatarImage";
import { useAmigos } from "@/hooks/useAmigos";
import { useConversasAmigos } from "@/hooks/useConversasAmigos";
import { AVATAR_FACE_CLASS } from "@/lib/avatars";
import { profilePublicName } from "@/lib/profile/display-name";

type Vista = "lista" | "nova" | "chat";

/**
 * Atalho do chat entre amigos dentro do painel do Chat geral:
 * conversas abertas + iniciar outra + thread embutida.
 */
export function MeuChatPanel({
  userId,
  onCloseSheet,
}: {
  userId?: string | null;
  onCloseSheet: () => void;
}) {
  const { amigos, loading: amigosLoading } = useAmigos();
  const { conversas, loading: conversasLoading, refresh } = useConversasAmigos();
  const [vista, setVista] = useState<Vista>("lista");
  const [amigoId, setAmigoId] = useState<string | null>(null);

  const amigoAtivo = useMemo(
    () => amigos.find((a) => a.id === amigoId) ?? null,
    [amigos, amigoId]
  );

  const naoLidas = useMemo(
    () => conversas.reduce((acc, c) => acc + (c.unread_count || 0), 0),
    [conversas]
  );

  function abrirConversa(id: string) {
    setAmigoId(id);
    setVista("chat");
  }

  function voltarLista() {
    setVista("lista");
    setAmigoId(null);
    void refresh({ silent: true });
  }

  if (vista === "chat" && amigoId) {
    return (
      <div className="flex min-h-0 flex-1 flex-col">
        <div className="flex shrink-0 items-center gap-2 border-b border-surface-border px-3 py-2">
          <button
            type="button"
            onClick={voltarLista}
            className="inline-flex items-center gap-1 rounded-full px-2 py-1.5 text-sm font-semibold text-muted hover:bg-surface-elevated hover:text-foreground"
          >
            <ArrowLeft size={16} />
            Conversas
          </button>
          <p className="min-w-0 flex-1 truncate text-sm font-bold">
            {amigoAtivo ? profilePublicName(amigoAtivo) : "Chat"}
          </p>
        </div>
        <AmigoChat
          embedded
          hidePicker
          amigos={amigos}
          currentUserId={userId ?? undefined}
          initialChatUserId={amigoId}
          onAmigoChange={(id) => {
            if (id) setAmigoId(id);
          }}
          onMessagesRead={() => void refresh({ silent: true })}
        />
      </div>
    );
  }

  if (vista === "nova") {
    return (
      <div className="flex min-h-0 flex-1 flex-col">
        <div className="flex shrink-0 items-center gap-2 border-b border-surface-border px-3 py-2">
          <button
            type="button"
            onClick={() => setVista("lista")}
            className="inline-flex items-center gap-1 rounded-full px-2 py-1.5 text-sm font-semibold text-muted hover:bg-surface-elevated hover:text-foreground"
          >
            <ArrowLeft size={16} />
            Voltar
          </button>
          <p className="text-sm font-bold">Nova conversa</p>
        </div>
        <div className="min-h-0 flex-1 space-y-1 overflow-y-auto px-3 py-3">
          {amigosLoading ? (
            <p className="py-8 text-center text-sm text-muted">Carregando amigos…</p>
          ) : amigos.length === 0 ? (
            <div className="space-y-3 py-8 text-center">
              <Users size={28} className="mx-auto text-muted/50" />
              <p className="text-sm text-muted">
                Você ainda não tem amigos. Adicione alguém para conversar.
              </p>
              <Link
                href="/amigos"
                onClick={onCloseSheet}
                className="inline-flex rounded-full bg-accent px-4 py-2 text-sm font-bold text-slate-950"
              >
                Ir para Amigos
              </Link>
            </div>
          ) : (
            amigos.map((a) => {
              const initial = (a.username || "A").charAt(0).toUpperCase();
              return (
                <button
                  key={a.id}
                  type="button"
                  onClick={() => abrirConversa(a.id)}
                  className="flex w-full items-center gap-3 rounded-xl border border-surface-border bg-surface-elevated/40 px-3 py-2.5 text-left transition-colors hover:bg-surface-elevated"
                >
                  {a.avatar_url ? (
                    <div className="relative h-10 w-10 shrink-0 overflow-hidden rounded-full border border-surface-border">
                      <AvatarImage
                        src={a.avatar_url}
                        alt=""
                        fill
                        className={AVATAR_FACE_CLASS}
                      />
                    </div>
                  ) : (
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-accent/60 to-accent/30 text-sm font-bold">
                      {initial}
                    </div>
                  )}
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold">
                      {profilePublicName(a)}
                    </p>
                    <p className="truncate text-xs text-muted">@{a.username}</p>
                  </div>
                </button>
              );
            })
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="flex shrink-0 items-center justify-between gap-2 border-b border-surface-border px-3 py-2">
        <div className="min-w-0">
          <p className="text-sm font-bold">Conversas</p>
          {naoLidas > 0 ? (
            <p className="text-[11px] text-muted">
              {naoLidas} não lida{naoLidas === 1 ? "" : "s"}
            </p>
          ) : (
            <p className="text-[11px] text-muted">Mensagens com seus amigos</p>
          )}
        </div>
        <button
          type="button"
          onClick={() => setVista("nova")}
          className="inline-flex shrink-0 items-center gap-1 rounded-full border border-accent/40 bg-accent/15 px-3 py-1.5 text-xs font-bold text-accent"
        >
          <Plus size={14} />
          Nova
        </button>
      </div>
      <div className="min-h-0 flex-1 overflow-y-auto px-3 py-3">
        <ConversasList
          conversas={conversas}
          loading={conversasLoading || amigosLoading}
          selectedFriendId={amigoId}
          onSelect={abrirConversa}
        />
        {amigos.length === 0 && !amigosLoading && conversas.length === 0 && (
          <div className="mt-4 text-center">
            <Link
              href="/amigos"
              onClick={onCloseSheet}
              className="text-sm font-semibold text-accent hover:underline"
            >
              Adicionar amigos →
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
