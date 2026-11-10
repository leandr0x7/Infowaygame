"use client";

import { useCallback, useEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import { createClient } from "@/lib/supabase/client";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { profilePublicName } from "@/lib/profile/display-name";
import { censurarTextoChat } from "@/lib/social/chat-filter";
import {
  agruparMensagensPorDia,
  formatHoraMensagem,
} from "@/lib/social/chat-time";
import {
  armChatKeyboardEstimate,
  captureChatKeyboardBaseline,
  disarmChatKeyboardEstimate,
  ensureVirtualKeyboardOverlays,
  useChatComposerBottom,
  useChatKeyboardLift,
} from "@/hooks/useKeyboardOpen";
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
  onComposingChange?: (composing: boolean) => void;
  /** Preenche o painel do Chat geral (sem Card / altura fixa). */
  embedded?: boolean;
  /** Esconde seletor e título — a conversa já foi escolhida fora. */
  hidePicker?: boolean;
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

function removeMensagem(list: Mensagem[], id: string): Mensagem[] {
  return list.filter((m) => m.id !== id);
}

const LONG_PRESS_MS = 450;

export function AmigoChat({
  amigos,
  currentUserId,
  initialUsername,
  initialChatUserId,
  onAmigoChange,
  onMessagesRead,
  onComposingChange,
  embedded = false,
  hidePicker = false,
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
  const [apagarId, setApagarId] = useState<string | null>(null);
  const [apagando, setApagando] = useState(false);

  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const composerRef = useRef<HTMLFormElement>(null);
  const stickToBottomRef = useRef(true);
  const isInitialScrollRef = useRef(true);
  const [inputFocused, setInputFocused] = useState(false);
  /** Teclado de fato aberto — sobe o campo; ao fechar, desce mesmo com foco. */
  const [keyboardRaised, setKeyboardRaised] = useState(false);
  const [touchUi, setTouchUi] = useState(false);
  const keyboardLift = useChatKeyboardLift(keyboardRaised);
  const composing = keyboardRaised;
  const docked = keyboardRaised && (touchUi || keyboardLift > 24 || inputFocused);
  const composerBottom = useChatComposerBottom(docked);
  const mensagensByAmigoRef = useRef(mensagensByAmigo);
  mensagensByAmigoRef.current = mensagensByAmigo;
  const onMessagesReadRef = useRef(onMessagesRead);
  onMessagesReadRef.current = onMessagesRead;
  const pressTimerRef = useRef<number | null>(null);
  const pressStartRef = useRef<{ x: number; y: number } | null>(null);

  const amigo = amigos.find((a) => a.id === amigoId);
  const mensagens = amigoId ? (mensagensByAmigo[amigoId] ?? []) : [];
  const gruposDia = useMemo(
    () => agruparMensagensPorDia(mensagens),
    [mensagens]
  );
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

  const clearPress = useCallback(() => {
    if (pressTimerRef.current != null) {
      window.clearTimeout(pressTimerRef.current);
      pressTimerRef.current = null;
    }
    pressStartRef.current = null;
  }, []);

  const startPress = useCallback(
    (msgId: string, x: number, y: number) => {
      clearPress();
      pressStartRef.current = { x, y };
      pressTimerRef.current = window.setTimeout(() => {
        pressTimerRef.current = null;
        pressStartRef.current = null;
        if (typeof navigator !== "undefined" && "vibrate" in navigator) {
          navigator.vibrate(12);
        }
        setApagarId(msgId);
      }, LONG_PRESS_MS);
    },
    [clearPress]
  );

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
      // as 200 MAIS RECENTES (ascending + limit cortava as novas em conversas longas)
      .order("created_at", { ascending: false })
      .limit(200);

    setMensagensByAmigo((prev) => ({
      ...prev,
      [amigoId]: ((data as Mensagem[]) ?? []).reverse(),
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
    await supabase.rpc("marcar_notificacoes_mensagem_lidas", {
      p_remetente_id: amigoId,
    });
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
            void supabase.rpc("marcar_notificacoes_mensagem_lidas", {
              p_remetente_id: amigoId,
            });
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
      .on(
        "postgres_changes",
        {
          event: "DELETE",
          schema: "public",
          table: "mensagens_amigos",
          filter: `destinatario_id=eq.${currentUserId}`,
        },
        (payload) => {
          const id = (payload.old as { id?: string } | null)?.id;
          if (!id || !amigoId) return;
          setMensagensByAmigo((prev) => ({
            ...prev,
            [amigoId]: removeMensagem(prev[amigoId] ?? [], id),
          }));
        }
      )
      .on(
        "postgres_changes",
        {
          event: "DELETE",
          schema: "public",
          table: "mensagens_amigos",
          filter: `remetente_id=eq.${currentUserId}`,
        },
        (payload) => {
          const id = (payload.old as { id?: string } | null)?.id;
          if (!id || !amigoId) return;
          setMensagensByAmigo((prev) => ({
            ...prev,
            [amigoId]: removeMensagem(prev[amigoId] ?? [], id),
          }));
        }
      )
      .subscribe();

    return () => {
      void supabase.removeChannel(channel);
    };
  }, [supabase, currentUserId, amigoId]);

  useEffect(() => () => clearPress(), [clearPress]);

  useEffect(() => {
    ensureVirtualKeyboardOverlays();
  }, []);

  // Quando o teclado fecha (API ou blur), desce o campo
  useEffect(() => {
    if (!keyboardRaised) return;

    const vk = (
      navigator as Navigator & {
        virtualKeyboard?: {
          boundingRect?: DOMRect;
          addEventListener: (type: string, fn: () => void) => void;
          removeEventListener: (type: string, fn: () => void) => void;
        };
      }
    ).virtualKeyboard;

    let sawOpen = false;

    function onGeometry() {
      const h = vk?.boundingRect?.height ?? 0;
      if (h > 80) {
        sawOpen = true;
        return;
      }
      // Fechou depois de ter aberto
      if (sawOpen && h < 40) {
        disarmChatKeyboardEstimate();
        setKeyboardRaised(false);
        setInputFocused(false);
        inputRef.current?.blur();
      }
    }

    vk?.addEventListener("geometrychange", onGeometry);
    return () => vk?.removeEventListener("geometrychange", onGeometry);
  }, [keyboardRaised]);

  useEffect(() => {
    const mq = window.matchMedia("(pointer: coarse)");
    const narrow = window.matchMedia("(max-width: 48rem)");
    const sync = () => setTouchUi(mq.matches || narrow.matches);
    sync();
    mq.addEventListener("change", sync);
    narrow.addEventListener("change", sync);
    return () => {
      mq.removeEventListener("change", sync);
      narrow.removeEventListener("change", sync);
    };
  }, []);

  useEffect(() => {
    document.body.classList.toggle("chat-keyboard-open", composing);
    return () => document.body.classList.remove("chat-keyboard-open");
  }, [composing]);

  useEffect(() => {
    onComposingChange?.(composing);
    return () => onComposingChange?.(false);
  }, [composing, onComposingChange]);

  useEffect(() => {
    if (!stickToBottomRef.current && !isInitialScrollRef.current) return;
    const behavior: ScrollBehavior = isInitialScrollRef.current
      ? "auto"
      : "smooth";
    isInitialScrollRef.current = false;
    requestAnimationFrame(() => scrollToBottom(behavior));
  }, [mensagens, amigoId, composing, keyboardLift, scrollToBottom]);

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

  async function confirmarApagar() {
    if (!amigoId || !apagarId || apagando) return;
    const id = apagarId;
    setApagando(true);

    try {
      const res = await fetch(`/api/chat/mensagem?id=${encodeURIComponent(id)}`, {
        method: "DELETE",
      });
      const payload = (await res.json().catch(() => null)) as
        | { error?: string }
        | null;
      if (!res.ok) {
        throw new Error(payload?.error ?? "Não foi possível apagar.");
      }
      setMensagensByAmigo((prev) => ({
        ...prev,
        [amigoId]: removeMensagem(prev[amigoId] ?? [], id),
      }));
      setApagarId(null);
    } catch {
      setApagarId(null);
    } finally {
      setApagando(false);
    }
  }

  if (amigos.length === 0) {
    const empty = (
      <p className="text-sm text-muted">
        Adicione amigos para conversar pelo chat.
      </p>
    );
    return embedded ? (
      <div className="flex flex-1 items-center justify-center px-4 py-6 text-center">{empty}</div>
    ) : (
      <Card className="py-6 text-center">{empty}</Card>
    );
  }

  if (preSelected && (initialUsername || initialChatUserId) && !amigo) {
    const missing = (
      <p className="text-sm text-muted">
        {initialUsername
          ? `@${initialUsername} não está na sua lista de amigos ou ainda está carregando.`
          : "Amigo não encontrado ou ainda está carregando."}
      </p>
    );
    return embedded ? (
      <div className="flex flex-1 items-center justify-center px-4 py-6 text-center">{missing}</div>
    ) : (
      <Card className="py-6 text-center">{missing}</Card>
    );
  }

  const hideDropdown =
    hidePicker ||
    (preSelected &&
      Boolean(
        (initialChatUserId && amigo?.id === initialChatUserId) ||
          (initialUsername &&
            amigo?.username.toLowerCase() === initialUsername.toLowerCase())
      ));

  const composerStyle: CSSProperties | undefined = docked
    ? {
        bottom: composerBottom,
        left: 0,
        right: 0,
        // Garante que sobe mesmo se a 1ª medição for 0 (Android)
        transform: "translateZ(0)",
      }
    : undefined;

  const shellClass = embedded
    ? "flex min-h-0 flex-1 flex-col"
    : "flex min-h-0 flex-col p-0";
  const Shell = embedded ? "div" : Card;

  return (
    <>
      <Shell className={shellClass}>
      {!hidePicker && (
      <div className="border-b border-surface-border p-3 space-y-2 shrink-0">
        <p className="text-sm font-bold">
          {hideDropdown && amigo
            ? `Chat com ${profilePublicName(amigo)}`
            : "Chat com amigos"}
        </p>
        {!hideDropdown && !composing && (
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
      )}

      <div
        ref={scrollRef}
        onScroll={handleScroll}
        onPointerDown={() => {
          // Toque nas mensagens fecha o teclado e desce o campo
          if (keyboardRaised || inputFocused) {
            disarmChatKeyboardEstimate();
            setKeyboardRaised(false);
            setInputFocused(false);
            inputRef.current?.blur();
          }
        }}
        className={
          embedded
            ? "min-h-0 flex-1 overflow-y-auto overflow-x-hidden p-3 bg-surface-elevated/30"
            : "h-72 overflow-y-auto overflow-x-hidden p-3 bg-surface-elevated/30"
        }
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
          gruposDia.map((grupo) => (
            <div key={grupo.key} className="relative">
              <div className="sticky top-0 z-10 mb-2 flex justify-center pt-0.5">
                <span className="rounded-full border border-surface-border bg-surface-elevated/90 px-2.5 py-0.5 text-[11px] font-medium text-muted shadow-sm backdrop-blur-sm">
                  {grupo.rotulo}
                </span>
              </div>
              <div className="space-y-2 pb-3">
                {grupo.mensagens.map((m) => {
                  const eu = m.remetente_id === currentUserId;
                  const podeApagar = eu && !m.pending;
                  return (
                    <div
                      key={m.id}
                      className={`flex ${eu ? "justify-end" : "justify-start"}`}
                    >
                      <span
                        className={`max-w-[80%] rounded-xl px-3 py-1.5 text-sm select-none ${
                          eu
                            ? m.pending
                              ? "bg-accent/70 text-white"
                              : "bg-accent text-white"
                            : "bg-surface-elevated border border-surface-border"
                        }`}
                        onPointerDown={
                          podeApagar
                            ? (e) => {
                                if (e.pointerType === "mouse" && e.button !== 0)
                                  return;
                                startPress(m.id, e.clientX, e.clientY);
                              }
                            : undefined
                        }
                        onPointerMove={
                          podeApagar
                            ? (e) => {
                                const start = pressStartRef.current;
                                if (!start) return;
                                const dx = e.clientX - start.x;
                                const dy = e.clientY - start.y;
                                if (dx * dx + dy * dy > 100) clearPress();
                              }
                            : undefined
                        }
                        onPointerUp={podeApagar ? clearPress : undefined}
                        onPointerCancel={podeApagar ? clearPress : undefined}
                        onContextMenu={
                          podeApagar
                            ? (e) => {
                                e.preventDefault();
                                clearPress();
                                setApagarId(m.id);
                              }
                            : undefined
                        }
                      >
                        <span className="block whitespace-pre-wrap break-words">
                          {censurarTextoChat(m.texto)}
                        </span>
                        <span
                          className={`mt-0.5 block text-right text-[10px] leading-none tabular-nums ${
                            eu ? "text-white/70" : "text-muted"
                          }`}
                        >
                          {formatHoraMensagem(m.created_at)}
                        </span>
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          ))
        )}
      </div>

      {docked ? <div className="h-[4.25rem] shrink-0" aria-hidden /> : null}
      <form
        ref={composerRef}
        onSubmit={enviar}
        className={
          docked
            ? "chat-composer-dock mx-auto flex w-full max-w-lg gap-2 border-t border-surface-border bg-background px-4 py-3 shadow-[0_-8px_24px_rgba(0,0,0,0.45)]"
            : "flex shrink-0 gap-2 border-t border-surface-border bg-background p-3"
        }
        style={composerStyle}
      >
        <input
          ref={inputRef}
          type="text"
          value={texto}
          onChange={(e) => setTexto(e.target.value)}
          onPointerDown={() => {
            captureChatKeyboardBaseline();
            armChatKeyboardEstimate();
          }}
          onFocus={() => {
            captureChatKeyboardBaseline();
            armChatKeyboardEstimate();
            setInputFocused(true);
            setKeyboardRaised(true);
            stickToBottomRef.current = true;
            requestAnimationFrame(() => scrollToBottom("auto"));
          }}
          onBlur={() => {
            window.setTimeout(() => {
              const active = document.activeElement;
              if (active === inputRef.current) return;
              if (composerRef.current?.contains(active)) return;
              disarmChatKeyboardEstimate();
              setInputFocused(false);
              setKeyboardRaised(false);
            }, 80);
          }}
          onKeyDown={() => {
            // Se o teclado voltar a abrir com o campo ainda focado
            if (!keyboardRaised) {
              armChatKeyboardEstimate();
              setKeyboardRaised(true);
            }
          }}
          placeholder="Digite uma mensagem..."
          maxLength={2000}
          enterKeyHint="send"
          autoComplete="off"
          className="flex-1 rounded-lg border border-surface-border bg-surface-elevated px-3 py-2 text-base"
        />
        <Button type="submit" disabled={enviando || !texto.trim()}>
          Enviar
        </Button>
      </form>
      </Shell>
      <ConfirmDialog
        open={Boolean(apagarId)}
        title="Apagar mensagem?"
        message="Essa mensagem some para você e para o amigo."
        confirmLabel="Apagar"
        cancelLabel="Cancelar"
        loading={apagando}
        loadingLabel="Apagando…"
        onConfirm={() => void confirmarApagar()}
        onCancel={() => {
          if (!apagando) setApagarId(null);
        }}
      />
    </>
  );
}
