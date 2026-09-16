"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { profilePublicName } from "@/lib/profile/display-name";
import { censurarTextoChat } from "@/lib/social/chat-filter";
import type { AmigoComRanking } from "@/types/arena-duelo";

interface Mensagem {
  id: string;
  remetente_id: string;
  destinatario_id: string;
  texto: string;
  created_at: string;
  pending?: boolean;
}

interface AmigoChatProps {
  amigos: AmigoComRanking[];
  currentUserId?: string;
  initialUsername?: string | null;
  initialChatUserId?: string | null;
  onAmigoChange?: (friendId: string | null) => void;
  onMessagesRead?: () => void;
}

function resolveAmigoId(
  amigos: AmigoComRanking[],
  username?: string | null,
  userId?: string | null
): string | null {
  if (userId) {
    const byId = amigos.find((a) => a.id === userId);
    if (byId) return byId.id;
  }
  if (!username?.trim()) return null;
  const found = amigos.find(
    (a) => a.username.toLowerCase() === username.toLowerCase()
  );
  return found?.id ?? null;
}

function appendMensagem(list: Mensagem[], msg: Mensagem): Mensagem[] {
  if (list.some((m) => m.id === msg.id)) return list;
  const withoutDuplicatePending = list.filter(
    (m) =>
      !(
        m.pending &&
        m.remetente_id === msg.remetente_id &&
        m.texto === msg.texto
      )
  );
  return [...withoutDuplicatePending, msg];
}

export function AmigoChat({
  amigos,
  currentUserId,
  initialUsername,
  initialChatUserId,
  onAmigoChange,
  onMessagesRead,
}: AmigoChatProps) {
  const supabase = useMemo(() => createClient(), []);
  const preSelected = Boolean(initialUsername?.trim() || initialChatUserId);
  const [amigoId, setAmigoId] = useState<string | null>(() =>
    resolveAmigoId(amigos, initialUsername, initialChatUserId) ?? amigos[0]?.id ?? null
  );
  const [mensagensByAmigo, setMensagensByAmigo] = useState<
    Record<string, Mensagem[]>
  >({});
  const [bootstrappingId, setBootstrappingId] = useState<string | null>(null);
  const [texto, setTexto] = useState("");
  const [enviando, setEnviando] = useState(false);

  const scrollRef = useRef<HTMLDivElement>(null);
  const stickToBottomRef = useRef(true);
  const isInitialScrollRef = useRef(true);
  const mensagensByAmigoRef = useRef(mensagensByAmigo);
  mensagensByAmigoRef.current = mensagensByAmigo;
  const onMessagesReadRef = useRef(onMessagesRead);
  onMessagesReadRef.current = onMessagesRead;

  const amigo = amigos.find((a) => a.id === amigoId);
  const mensagens = amigoId ? (mensagensByAmigo[amigoId] ?? []) : [];
  const bootstrapping =
    Boolean(amigoId) && bootstrappingId === amigoId && mensagens.length === 0;

  const scrollToBottom = useCallback((behavior: ScrollBehavior = "auto") => {
    const el = scrollRef.current;
    if (!el) return;
    el.scrollTo({ top: el.scrollHeight, behavior });
  }, []);

  const handleScroll = useCallback(() => {
    const el = scrollRef.current;
    if (!el) return;
    const distance = el.scrollHeight - el.scrollTop - el.clientHeight;
    stickToBottomRef.current = distance < 48;
  }, []);

  useEffect(() => {
    const id = resolveAmigoId(amigos, initialUsername, initialChatUserId);
    if (id) setAmigoId(id);
  }, [initialUsername, initialChatUserId, amigos]);

  useEffect(() => {
    isInitialScrollRef.current = true;
    stickToBottomRef.current = true;
  }, [amigoId]);

  const loadMensagens = useCallback(async () => {
    if (!currentUserId || !amigoId) return;

    const cached = mensagensByAmigoRef.current[amigoId];
    if (!cached?.length) {
      setBootstrappingId(amigoId);
    }

    const { data } = await supabase
      .from("mensagens_amigos")
      .select("id, remetente_id, destinatario_id, texto, created_at")
      .or(
        `and(remetente_id.eq.${currentUserId},destinatario_id.eq.${amigoId}),and(remetente_id.eq.${amigoId},destinatario_id.eq.${currentUserId})`
      )
      .order("created_at", { ascending: true })
      .limit(100);

    setMensagensByAmigo((prev) => ({
      ...prev,
      [amigoId]: (data as Mensagem[]) ?? [],
    }));
    setBootstrappingId((current) => (current === amigoId ? null : current));

    const { data: marked } = await supabase
      .from("mensagens_amigos")
      .update({ lida: true })
      .eq("remetente_id", amigoId)
      .eq("destinatario_id", currentUserId)
      .eq("lida", false)
      .select("id");

    if (marked && marked.length > 0) onMessagesReadRef.current?.();
  }, [supabase, currentUserId, amigoId]);

  useEffect(() => {
    if (!currentUserId || !amigoId) return;
    void loadMensagens();
  }, [currentUserId, amigoId, loadMensagens]);

  useEffect(() => {
    if (!currentUserId || !amigoId) return;

    const channel = supabase
      .channel(`chat-${currentUserId}-${amigoId}`)
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "mensagens_amigos",
          filter: `destinatario_id=eq.${currentUserId}`,
        },
        (payload) => {
          const msg = payload.new as Mensagem;
          const envolvido =
            (msg.remetente_id === currentUserId &&
              msg.destinatario_id === amigoId) ||
            (msg.remetente_id === amigoId &&
              msg.destinatario_id === currentUserId);
          if (!envolvido) return;

          setMensagensByAmigo((prev) => ({
            ...prev,
            [amigoId]: appendMensagem(prev[amigoId] ?? [], msg),
          }));

          if (msg.remetente_id === amigoId) {
            void supabase
              .from("mensagens_amigos")
              .update({ lida: true })
              .eq("id", msg.id)
              .then(() => onMessagesReadRef.current?.());
          }
        }
      )
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "mensagens_amigos",
          filter: `remetente_id=eq.${currentUserId}`,
        },
        (payload) => {
          const msg = payload.new as Mensagem;
          if (msg.destinatario_id !== amigoId) return;
          setMensagensByAmigo((prev) => ({
            ...prev,
            [amigoId]: appendMensagem(prev[amigoId] ?? [], msg),
          }));
        }
      )
      .subscribe();

    return () => {
      void supabase.removeChannel(channel);
    };
  }, [supabase, currentUserId, amigoId]);

  useEffect(() => {
    if (!stickToBottomRef.current && !isInitialScrollRef.current) return;
    const behavior: ScrollBehavior = isInitialScrollRef.current
      ? "auto"
      : "smooth";
    isInitialScrollRef.current = false;
    requestAnimationFrame(() => scrollToBottom(behavior));
  }, [mensagens, amigoId, scrollToBottom]);

  function handleSelectAmigo(nextId: string | null) {
    setAmigoId(nextId);
    onAmigoChange?.(nextId);
  }

  async function enviar(e: React.FormEvent) {
    e.preventDefault();
    if (!currentUserId || !amigoId || !texto.trim() || enviando) return;

    const trimmed = texto.trim();
    const censurado = censurarTextoChat(trimmed);
    const tempId = `pending-${crypto.randomUUID()}`;
    const optimistic: Mensagem = {
      id: tempId,
      remetente_id: currentUserId,
      destinatario_id: amigoId,
      texto: censurado,
      created_at: new Date().toISOString(),
      pending: true,
    };

    stickToBottomRef.current = true;
    setMensagensByAmigo((prev) => ({
      ...prev,
      [amigoId]: appendMensagem(prev[amigoId] ?? [], optimistic),
    }));
    setTexto("");
    setEnviando(true);

    try {
      const res = await fetch("/api/chat/mensagem", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          destinatario_id: amigoId,
          texto: trimmed,
        }),
      });

      const payload = (await res.json()) as {
        mensagem?: Mensagem;
        error?: string;
      };

      if (!res.ok || !payload.mensagem) {
        throw new Error(payload.error ?? "Não foi possível enviar.");
      }

      setMensagensByAmigo((prev) => ({
        ...prev,
        [amigoId]: appendMensagem(
          (prev[amigoId] ?? []).filter((m) => m.id !== tempId),
          payload.mensagem!
        ),
      }));
    } catch {
      setMensagensByAmigo((prev) => ({
        ...prev,
        [amigoId]: (prev[amigoId] ?? []).filter((m) => m.id !== tempId),
      }));
      setTexto(trimmed);
    }

    setEnviando(false);
  }

  if (amigos.length === 0) {
    return (
      <Card className="py-6 text-center">
        <p className="text-sm text-muted">
          Adicione amigos para conversar pelo chat.
        </p>
      </Card>
    );
  }

  if (preSelected && (initialUsername || initialChatUserId) && !amigo) {
    return (
      <Card className="py-6 text-center">
        <p className="text-sm text-muted">
          {initialUsername
            ? `@${initialUsername} não está na sua lista de amigos ou ainda está carregando.`
            : "Amigo não encontrado ou ainda está carregando."}
        </p>
      </Card>
    );
  }

  const hideDropdown =
    preSelected &&
    Boolean(
      (initialChatUserId && amigo?.id === initialChatUserId) ||
        (initialUsername &&
          amigo?.username.toLowerCase() === initialUsername.toLowerCase())
    );

  return (
    <Card className="flex flex-col overflow-hidden p-0">
      <div className="border-b border-surface-border p-3 space-y-2 shrink-0">
        <p className="text-sm font-bold">
          {hideDropdown && amigo
            ? `Chat com ${profilePublicName(amigo)}`
            : "Chat com amigos"}
        </p>
        {!hideDropdown && (
          <select
            value={amigoId ?? ""}
            onChange={(e) => handleSelectAmigo(e.target.value || null)}
            className="w-full rounded-lg border border-surface-border bg-surface-elevated px-3 py-2 text-sm"
          >
            {amigos.map((a) => (
              <option key={a.id} value={a.id}>
                {profilePublicName(a)}
              </option>
            ))}
          </select>
        )}
      </div>

      <div
        ref={scrollRef}
        onScroll={handleScroll}
        className="h-72 overflow-y-auto overflow-x-hidden p-3 space-y-2 bg-surface-elevated/30"
      >
        {bootstrapping ? (
          <div className="flex h-full items-center justify-center">
            <p className="text-xs text-muted">Carregando...</p>
          </div>
        ) : mensagens.length === 0 ? (
          <div className="flex h-full items-center justify-center">
            <p className="text-xs text-muted text-center px-4">
              Nenhuma mensagem com {amigo ? profilePublicName(amigo) : "amigo"}{" "}
              ainda.
            </p>
          </div>
        ) : (
          mensagens.map((m) => {
            const eu = m.remetente_id === currentUserId;
            return (
              <div
                key={m.id}
                className={`flex ${eu ? "justify-end" : "justify-start"}`}
              >
                <span
                  className={`max-w-[80%] rounded-xl px-3 py-1.5 text-sm ${
                    eu
                      ? m.pending
                        ? "bg-accent/70 text-white"
                        : "bg-accent text-white"
                      : "bg-surface-elevated border border-surface-border"
                  }`}
                >
                  {censurarTextoChat(m.texto)}
                </span>
              </div>
            );
          })
        )}
      </div>

      <form
        onSubmit={enviar}
        className="flex gap-2 border-t border-surface-border p-3 shrink-0"
      >
        <input
          type="text"
          value={texto}
          onChange={(e) => setTexto(e.target.value)}
          placeholder="Digite uma mensagem..."
          maxLength={2000}
          className="flex-1 rounded-lg border border-surface-border bg-surface-elevated px-3 py-2 text-sm"
        />
        <Button type="submit" disabled={enviando || !texto.trim()}>
          Enviar
        </Button>
      </form>
    </Card>
  );
}
