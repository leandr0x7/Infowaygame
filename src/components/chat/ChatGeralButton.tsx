"use client";

import { useCallback, useEffect, useRef, useState, type CSSProperties } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { Check, Flag, MessageCircle, Pencil, Send, Trash2, Users, X } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { useAuthUser } from "@/hooks/useAuthUser";
import { AvatarImage } from "@/components/profile/AvatarImage";
import { MeuChatPanel } from "@/components/chat/MeuChatPanel";
import { scheduleIdle } from "@/lib/idle";
import { MedalhaIcone } from "@/components/loja/LojaPreview";
import {
  armChatKeyboardEstimate,
  captureChatKeyboardBaseline,
  disarmChatKeyboardEstimate,
  ensureVirtualKeyboardOverlays,
  useChatComposerBottom,
  useChatKeyboardLift,
} from "@/hooks/useKeyboardOpen";
import { useHistoryBackLayer } from "@/contexts/HistoryBackContext";
import { useConversasAmigos } from "@/hooks/useConversasAmigos";
import { VerifiedRoleBadge } from "@/components/profile/TeacherVerifiedBadge";
import { EmblemaMarcoBadge } from "@/components/profile/EmblemaMarcoBadge";
import { useEmblemasMarcoAtivos } from "@/hooks/useEmblemasMarcoAtivos";

type AbaChat = "geral" | "meu";

type Mensagem = {
  id: string;
  profile_id: string;
  texto: string;
  created_at: string;
  editado_em?: string | null;
  nome: string;
  username: string;
  avatar_url: string | null;
  role: string | null;
  efeito_nome?: string | null;
  medalha?: Record<string, unknown> | null;
};

const MAX = 300;

function hora(iso: string) {
  return new Date(iso).toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" });
}

function erroRpc(e: { message?: string } | null | undefined, padrao: string) {
  return e?.message?.replace(/^.*?ERROR:\s*/i, "").trim() || padrao;
}

/** Ícone de mensagem no cabeçalho. Abre o "Chat geral". */
export function ChatGeralButton() {
  const { userId } = useAuthUser();
  const supabase = useRef(createClient()).current;
  const [aberto, setAberto] = useState(false);
  const [naoLidas, setNaoLidas] = useState(0);
  const [msgs, setMsgs] = useState<Mensagem[]>([]);
  const [carregou, setCarregou] = useState(false);
  const abertoRef = useRef(false);
  abertoRef.current = aberto;

  const carregar = useCallback(async () => {
    const { data } = await supabase.rpc("listar_chat_geral", { p_limite: 500 });
    if (Array.isArray(data)) setMsgs(data as Mensagem[]);
    setCarregou(true);
  }, [supabase]);

  const marcarLido = useCallback(async () => {
    setNaoLidas(0);
    await supabase.rpc("marcar_chat_geral_lido");
  }, [supabase]);

  // Contador inicial + escuta em tempo real (leve; começa quando o app fica ocioso)
  useEffect(() => {
    if (!userId) return;
    let canal: ReturnType<typeof supabase.channel> | null = null;
    const parar = scheduleIdle(() => {
      void supabase.rpc("chat_geral_nao_lidas").then(({ data }) => {
        if (typeof data === "number") setNaoLidas(data);
      });
      canal = supabase
        .channel("chat_geral")
        .on("postgres_changes", { event: "INSERT", schema: "public", table: "chat_geral" }, (payload) => {
          const novo = payload.new as { profile_id?: string };
          if (abertoRef.current) {
            void carregar().then(() => supabase.rpc("marcar_chat_geral_lido"));
          } else if (novo.profile_id !== userId) {
            setNaoLidas((n) => n + 1);
          }
        })
        .on("postgres_changes", { event: "UPDATE", schema: "public", table: "chat_geral" }, () => {
          if (abertoRef.current) void carregar();
        })
        .subscribe();
    }, 1500);
    return () => {
      if (typeof parar === "function") parar();
      if (canal) void supabase.removeChannel(canal);
    };
  }, [userId, supabase, carregar]);

  function abrir() {
    setAberto(true);
    void carregar().then(() => marcarLido());
  }

  function fechar() {
    setAberto(false);
    void marcarLido();
  }

  useHistoryBackLayer(aberto, fechar);

  return (
    <>
      <button
        type="button"
        onClick={abrir}
        aria-label={naoLidas > 0 ? `Chat geral, ${naoLidas} mensagens novas` : "Chat geral"}
        title="Chat geral"
        className="relative inline-flex size-9 shrink-0 items-center justify-center rounded-full border border-surface-border bg-surface-elevated text-muted transition-colors hover:text-foreground"
      >
        <MessageCircle size={18} strokeWidth={2.2} className={naoLidas > 0 ? "text-accent" : ""} />
        <AnimatePresence>
          {naoLidas > 0 && (
            <motion.span
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0 }}
              transition={{ type: "spring", stiffness: 500, damping: 15 }}
              className="absolute -right-0.5 -top-0.5 flex h-[16px] min-w-[16px] items-center justify-center rounded-full bg-red-500 px-0.5 text-[9px] font-bold text-white"
            >
              {naoLidas > 9 ? "9+" : naoLidas}
            </motion.span>
          )}
        </AnimatePresence>
      </button>

      {aberto &&
        typeof document !== "undefined" &&
        createPortal(
          <PainelChat
            userId={userId}
            msgs={msgs}
            carregou={carregou}
            onFechar={fechar}
            onAtualizar={carregar}
          />,
          document.body
        )}
    </>
  );
}

function PainelChat({
  userId,
  msgs,
  carregou,
  onFechar,
  onAtualizar,
}: {
  userId?: string | null;
  msgs: Mensagem[];
  carregou: boolean;
  onFechar: () => void;
  onAtualizar: () => Promise<void>;
}) {
  const { byProfile: emblemasAtivos } = useEmblemasMarcoAtivos();
  const { conversas } = useConversasAmigos();
  const naoLidasAmigos = conversas.reduce((n, c) => n + (c.unread_count || 0), 0);
  const supabase = useRef(createClient()).current;
  const [aba, setAba] = useState<AbaChat>("geral");
  const [texto, setTexto] = useState("");
  const [enviando, setEnviando] = useState(false);
  const [erro, setErro] = useState("");
  const [meuRole, setMeuRole] = useState<string | null>(null);
  const [editandoId, setEditandoId] = useState<string | null>(null);
  const [editTexto, setEditTexto] = useState("");
  const [salvandoEdit, setSalvandoEdit] = useState(false);
  const listaRef = useRef<HTMLDivElement>(null);
  const fimRef = useRef<HTMLDivElement>(null);
  const stickToBottomRef = useRef(true);
  const inputRef = useRef<HTMLInputElement>(null);
  const composerRef = useRef<HTMLFormElement>(null);
  const editInputRef = useRef<HTMLInputElement>(null);
  const [inputFocused, setInputFocused] = useState(false);
  const [keyboardRaised, setKeyboardRaised] = useState(false);
  const [touchUi, setTouchUi] = useState(false);
  const keyboardLift = useChatKeyboardLift(keyboardRaised);
  const docked = keyboardRaised && (touchUi || keyboardLift > 24 || inputFocused);
  const composerBottom = useChatComposerBottom(docked);

  useEffect(() => {
    if (!userId) return;
    void supabase
      .from("profiles")
      .select("role")
      .eq("id", userId)
      .maybeSingle()
      .then(({ data }) => setMeuRole((data as { role?: string } | null)?.role ?? null));
  }, [userId, supabase]);

  useEffect(() => {
    if (!stickToBottomRef.current) return;
    fimRef.current?.scrollIntoView({ block: "end" });
  }, [msgs.length, carregou, docked]);

  useEffect(() => {
    ensureVirtualKeyboardOverlays();
  }, []);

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
    document.body.classList.toggle("chat-keyboard-open", docked);
    return () => document.body.classList.remove("chat-keyboard-open");
  }, [docked]);

  useEffect(() => {
    return () => {
      disarmChatKeyboardEstimate();
      document.body.classList.remove("chat-keyboard-open");
    };
  }, []);

  async function enviar() {
    const t = texto.trim();
    if (!t || enviando) return;
    setEnviando(true);
    setErro("");
    const { error } = await supabase.rpc("enviar_chat_geral", { p_texto: t });
    setEnviando(false);
    if (error) {
      setErro(erroRpc(error, "Não foi possível enviar."));
      return;
    }
    setTexto("");
    stickToBottomRef.current = true;
    await onAtualizar();
  }

  async function apagar(id: string) {
    await supabase.rpc("apagar_chat_geral", { p_id: id });
    if (editandoId === id) {
      setEditandoId(null);
      setEditTexto("");
    }
    await onAtualizar();
  }

  async function denunciar(id: string) {
    await supabase.rpc("denunciar_chat_geral", { p_id: id });
    setErro("Denúncia enviada. Obrigado!");
  }

  function comecarEditar(m: Mensagem) {
    setErro("");
    setEditandoId(m.id);
    setEditTexto(m.texto);
    requestAnimationFrame(() => editInputRef.current?.focus());
  }

  function cancelarEditar() {
    setEditandoId(null);
    setEditTexto("");
  }

  async function salvarEdicao() {
    if (!editandoId || salvandoEdit) return;
    const t = editTexto.trim();
    if (!t) {
      setErro("Escreva uma mensagem.");
      return;
    }
    setSalvandoEdit(true);
    setErro("");
    const { error } = await supabase.rpc("editar_chat_geral", {
      p_id: editandoId,
      p_texto: t,
    });
    setSalvandoEdit(false);
    if (error) {
      setErro(erroRpc(error, "Não foi possível editar."));
      return;
    }
    setEditandoId(null);
    setEditTexto("");
    await onAtualizar();
  }

  const moderador = meuRole === "teacher" || meuRole === "admin";

  const composerStyle: CSSProperties | undefined = docked
    ? {
        bottom: composerBottom,
        left: 0,
        right: 0,
        zIndex: 100,
        transform: "translateZ(0)",
      }
    : undefined;

  return (
    <div className="fixed inset-0 z-[95] flex items-end justify-center bg-black/60 backdrop-blur-sm sm:items-center sm:p-4" onClick={onFechar}>
      <div
        className="flex h-[85dvh] w-full max-w-md flex-col overflow-hidden rounded-t-3xl border border-surface-border bg-background shadow-2xl sm:h-[min(640px,90dvh)] sm:rounded-3xl"
        onClick={(e) => e.stopPropagation()}
      >
        <header className="shrink-0 border-b border-surface-border px-3 pb-2 pt-3">
          <div className="mb-2 flex items-center gap-2 px-1">
            <MessageCircle size={20} className="text-accent" />
            <div className="min-w-0 flex-1">
              <h2 className="font-bold leading-tight">
                {aba === "geral" ? "Chat geral" : "Meu chat"}
              </h2>
              <p className="text-[11px] text-muted">
                {aba === "geral" ? "Respeito acima de tudo" : "Conversas com amigos"}
              </p>
            </div>
            <button type="button" onClick={onFechar} aria-label="Fechar chat" className="rounded-full p-2 text-muted hover:bg-surface-elevated">
              <X size={18} />
            </button>
          </div>
          <div className="grid grid-cols-2 gap-1 rounded-xl bg-surface-elevated p-1">
            <button
              type="button"
              onClick={() => setAba("geral")}
              className={`flex items-center justify-center gap-1.5 rounded-lg px-2 py-2 text-xs font-bold transition-colors ${
                aba === "geral"
                  ? "bg-background text-foreground shadow-sm"
                  : "text-muted hover:text-foreground"
              }`}
            >
              <MessageCircle size={14} />
              Geral
            </button>
            <button
              type="button"
              onClick={() => setAba("meu")}
              className={`relative flex items-center justify-center gap-1.5 rounded-lg px-2 py-2 text-xs font-bold transition-colors ${
                aba === "meu"
                  ? "bg-background text-foreground shadow-sm"
                  : "text-muted hover:text-foreground"
              }`}
            >
              <Users size={14} />
              Meu chat
              {naoLidasAmigos > 0 && (
                <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-accent px-1 text-[9px] font-bold text-white">
                  {naoLidasAmigos > 9 ? "9+" : naoLidasAmigos}
                </span>
              )}
            </button>
          </div>
        </header>

        {aba === "meu" ? (
          <MeuChatPanel userId={userId} onCloseSheet={onFechar} />
        ) : (
        <>
        <div
          ref={listaRef}
          className="min-h-0 flex-1 space-y-3 overflow-y-auto px-3 py-3"
          onScroll={() => {
            const el = listaRef.current;
            if (!el) return;
            stickToBottomRef.current =
              el.scrollHeight - el.scrollTop - el.clientHeight < 96;
          }}
        >
          {!carregou ? (
            <p className="py-8 text-center text-sm text-muted">Carregando…</p>
          ) : msgs.length === 0 ? (
            <p className="py-8 text-center text-sm text-muted">Nenhuma mensagem ainda. Seja o primeiro! 👋</p>
          ) : (
            msgs.map((m) => {
              const minha = m.profile_id === userId;
              const editando = editandoId === m.id;
              const perfilHref = m.username
                ? `/perfil/${encodeURIComponent(m.username)}`
                : null;
              return (
                <div key={m.id} className={`group flex items-end gap-2 ${minha ? "flex-row-reverse" : ""}`}>
                  {perfilHref ? (
                    <Link
                      href={perfilHref}
                      onClick={onFechar}
                      title={`Ver perfil de ${m.nome}`}
                      aria-label={`Ver perfil de ${m.nome}`}
                      className="relative h-8 w-8 shrink-0 overflow-hidden rounded-full bg-accent/30 ring-offset-background transition hover:ring-2 hover:ring-accent/60"
                    >
                      {m.avatar_url ? (
                        <AvatarImage src={m.avatar_url} alt={m.nome} fill />
                      ) : (
                        <span className="flex h-full w-full items-center justify-center text-xs font-bold">{m.nome.charAt(0).toUpperCase()}</span>
                      )}
                    </Link>
                  ) : (
                    <span className="relative h-8 w-8 shrink-0 overflow-hidden rounded-full bg-accent/30">
                      {m.avatar_url ? (
                        <AvatarImage src={m.avatar_url} alt={m.nome} fill />
                      ) : (
                        <span className="flex h-full w-full items-center justify-center text-xs font-bold">{m.nome.charAt(0).toUpperCase()}</span>
                      )}
                    </span>
                  )}
                  <div className={`max-w-[78%] ${minha ? "items-end" : ""}`}>
                    <p className={`mb-0.5 flex items-center gap-1 text-[10px] text-muted ${minha ? "justify-end" : ""}`}>
                      {perfilHref ? (
                        <Link
                          href={perfilHref}
                          onClick={onFechar}
                          className={`truncate font-semibold hover:underline hover:text-foreground ${m.efeito_nome ?? ""}`}
                        >
                          {m.nome}
                        </Link>
                      ) : (
                        <span className={`truncate font-semibold ${m.efeito_nome ?? ""}`}>{m.nome}</span>
                      )}
                      {m.medalha && <MedalhaIcone payload={m.medalha} tamanho={14} />}
                      {m.role === "admin" || m.role === "teacher" ? (
                        <VerifiedRoleBadge role={m.role} size={14} />
                      ) : null}
                      {emblemasAtivos[m.profile_id] ? (
                        <EmblemaMarcoBadge
                          emblema={emblemasAtivos[m.profile_id]}
                          size={14}
                        />
                      ) : null}
                      <span>{hora(m.created_at)}</span>
                      {m.editado_em ? <span className="italic">editado</span> : null}
                    </p>
                    {editando ? (
                      <div className="flex w-full min-w-[12rem] flex-col gap-1.5">
                        <input
                          ref={editInputRef}
                          value={editTexto}
                          onChange={(e) => setEditTexto(e.target.value.slice(0, MAX))}
                          maxLength={MAX}
                          autoComplete="off"
                          className="w-full rounded-2xl border border-surface-border bg-surface-elevated px-3 py-2 text-sm"
                          onKeyDown={(e) => {
                            if (e.key === "Enter") {
                              e.preventDefault();
                              void salvarEdicao();
                            }
                            if (e.key === "Escape") cancelarEditar();
                          }}
                        />
                        <div className={`flex items-center gap-1 ${minha ? "justify-end" : ""}`}>
                          <button
                            type="button"
                            onClick={() => void salvarEdicao()}
                            disabled={salvandoEdit || !editTexto.trim()}
                            aria-label="Salvar edição"
                            className="flex h-8 items-center gap-1 rounded-full bg-accent px-2.5 text-xs font-bold text-slate-950 disabled:opacity-40"
                          >
                            <Check size={14} />
                            Salvar
                          </button>
                          <button
                            type="button"
                            onClick={cancelarEditar}
                            disabled={salvandoEdit}
                            aria-label="Cancelar edição"
                            className="flex h-8 items-center gap-1 rounded-full px-2.5 text-xs font-medium text-muted hover:bg-surface-elevated"
                          >
                            Cancelar
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div className={`flex items-center gap-1 ${minha ? "flex-row-reverse" : ""}`}>
                        <p
                          className={`whitespace-pre-wrap break-words rounded-2xl px-3 py-2 text-sm ${
                            minha ? "rounded-br-sm bg-accent text-slate-950" : "rounded-bl-sm bg-surface-elevated"
                          }`}
                        >
                          {m.texto}
                        </p>
                        <span className="flex shrink-0 gap-0.5 opacity-60 sm:opacity-0 sm:group-hover:opacity-100">
                          {minha && (
                            <button
                              type="button"
                              onClick={() => comecarEditar(m)}
                              title="Editar"
                              aria-label="Editar mensagem"
                              className="rounded p-1 hover:bg-surface-elevated"
                            >
                              <Pencil size={13} />
                            </button>
                          )}
                          {!minha && (
                            <button type="button" onClick={() => void denunciar(m.id)} title="Denunciar" aria-label="Denunciar mensagem" className="rounded p-1 hover:bg-surface-elevated">
                              <Flag size={13} />
                            </button>
                          )}
                          {(minha || moderador) && (
                            <button type="button" onClick={() => void apagar(m.id)} title="Apagar" aria-label="Apagar mensagem" className="rounded p-1 hover:bg-surface-elevated">
                              <Trash2 size={13} />
                            </button>
                          )}
                        </span>
                      </div>
                    )}
                  </div>
                </div>
              );
            })
          )}
          <div ref={fimRef} />
        </div>

        {docked ? <div className="h-[6.5rem] shrink-0" aria-hidden /> : null}
        <footer
          className={
            docked
              ? "chat-composer-dock mx-auto w-full max-w-md space-y-1.5 border-t border-surface-border bg-background px-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-2 shadow-[0_-8px_24px_rgba(0,0,0,0.45)]"
              : "space-y-1.5 border-t border-surface-border px-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-2"
          }
          style={composerStyle}
        >
          {erro && <p className="text-xs text-amber-300">{erro}</p>}
          <form
            ref={composerRef}
            className="flex items-center gap-2"
            onSubmit={(e) => {
              e.preventDefault();
              void enviar();
            }}
          >
            <input
              ref={inputRef}
              value={texto}
              onChange={(e) => setTexto(e.target.value.slice(0, MAX))}
              onPointerDown={() => {
                captureChatKeyboardBaseline();
                armChatKeyboardEstimate();
              }}
              onFocus={() => {
                captureChatKeyboardBaseline();
                armChatKeyboardEstimate();
                setInputFocused(true);
                setKeyboardRaised(true);
                requestAnimationFrame(() => fimRef.current?.scrollIntoView({ block: "end" }));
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
                if (!keyboardRaised) {
                  armChatKeyboardEstimate();
                  setKeyboardRaised(true);
                }
              }}
              placeholder="Escreva uma mensagem…"
              maxLength={MAX}
              enterKeyHint="send"
              autoComplete="off"
              className="min-w-0 flex-1 rounded-full border border-surface-border bg-surface-elevated px-4 py-2.5 text-base"
            />
            <button
              type="submit"
              disabled={enviando || !texto.trim()}
              aria-label="Enviar"
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-accent text-slate-950 disabled:opacity-40"
            >
              <Send size={18} />
            </button>
          </form>
          <p className="text-center text-[10px] text-muted">
            Links não são permitidos · {texto.length}/{MAX}
          </p>
        </footer>
        </>
        )}
      </div>
    </div>
  );
}
