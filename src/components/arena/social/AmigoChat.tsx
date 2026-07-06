"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { profilePublicName } from "@/lib/profile/display-name";
import type { AmigoComRanking } from "@/types/arena-duelo";

interface Mensagem {
  id: string;
  remetente_id: string;
  destinatario_id: string;
  texto: string;
  created_at: string;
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

export function AmigoChat({
  amigos,
  currentUserId,
  initialUsername,
  initialChatUserId,
  onAmigoChange,
  onMessagesRead,
}: AmigoChatProps) {
  const supabase = createClient();
  const preSelected = Boolean(initialUsername?.trim() || initialChatUserId);
  const [amigoId, setAmigoId] = useState<string | null>(() =>
    resolveAmigoId(amigos, initialUsername, initialChatUserId) ?? amigos[0]?.id ?? null
  );
  const [mensagens, setMensagens] = useState<Mensagem[]>([]);
  const [texto, setTexto] = useState("");
  const [loading, setLoading] = useState(false);
  const [enviando, setEnviando] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  const amigo = amigos.find((a) => a.id === amigoId);

  useEffect(() => {
    const id = resolveAmigoId(amigos, initialUsername, initialChatUserId);
    if (id) setAmigoId(id);
  }, [initialUsername, initialChatUserId, amigos]);

  const loadMensagens = useCallback(async () => {
    if (!currentUserId || !amigoId) {
      setMensagens([]);
      return;
    }
    setLoading(true);
    const { data } = await supabase
      .from("mensagens_amigos")
      .select("id, remetente_id, destinatario_id, texto, created_at")
      .or(
        `and(remetente_id.eq.${currentUserId},destinatario_id.eq.${amigoId}),and(remetente_id.eq.${amigoId},destinatario_id.eq.${currentUserId})`
      )
      .order("created_at", { ascending: true })
      .limit(100);
    setMensagens((data as Mensagem[]) ?? []);
    setLoading(false);

    const { data: marked } = await supabase
      .from("mensagens_amigos")
      .update({ lida: true })
      .eq("remetente_id", amigoId)
      .eq("destinatario_id", currentUserId)
      .eq("lida", false)
      .select("id");

    if (marked && marked.length > 0) onMessagesRead?.();
  }, [supabase, currentUserId, amigoId, onMessagesRead]);

  useEffect(() => {
    void loadMensagens();
  }, [loadMensagens]);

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
        },
        (payload) => {
          const msg = payload.new as Mensagem;
          const envolvido =
            (msg.remetente_id === currentUserId && msg.destinatario_id === amigoId) ||
            (msg.remetente_id === amigoId && msg.destinatario_id === currentUserId);
          if (envolvido) {
            setMensagens((prev) =>
              prev.some((m) => m.id === msg.id) ? prev : [...prev, msg]
            );
            if (msg.remetente_id === amigoId) {
              void supabase
                .from("mensagens_amigos")
                .update({ lida: true })
                .eq("id", msg.id)
                .then(() => onMessagesRead?.());
            }
          }
        }
      )
      .subscribe();

    return () => {
      void supabase.removeChannel(channel);
    };
  }, [supabase, currentUserId, amigoId, onMessagesRead]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [mensagens]);

  function handleSelectAmigo(nextId: string | null) {
    setAmigoId(nextId);
    onAmigoChange?.(nextId);
  }

  async function enviar(e: React.FormEvent) {
    e.preventDefault();
    if (!currentUserId || !amigoId || !texto.trim()) return;
    setEnviando(true);
    const { error } = await supabase.from("mensagens_amigos").insert({
      remetente_id: currentUserId,
      destinatario_id: amigoId,
      texto: texto.trim(),
    });
    if (!error) setTexto("");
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
      <div className="border-b border-surface-border p-3 space-y-2">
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

      <div className="flex-1 min-h-[200px] max-h-72 overflow-y-auto p-3 space-y-2 bg-surface-elevated/30">
        {loading ? (
          <p className="text-xs text-muted text-center py-4">Carregando...</p>
        ) : mensagens.length === 0 ? (
          <p className="text-xs text-muted text-center py-4">
            Nenhuma mensagem com {amigo ? profilePublicName(amigo) : "amigo"} ainda.
          </p>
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
                      ? "bg-accent text-white"
                      : "bg-surface-elevated border border-surface-border"
                  }`}
                >
                  {m.texto}
                </span>
              </div>
            );
          })
        )}
        <div ref={bottomRef} />
      </div>

      <form onSubmit={enviar} className="flex gap-2 border-t border-surface-border p-3">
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
