"use client";

import Image from "next/image";
import { MessageCircle } from "@/lib/icons/game";
import { Card } from "@/components/ui/Card";
import { AVATAR_FACE_CLASS, isRemoteAvatarUrl } from "@/lib/avatars";
import { profilePublicName } from "@/lib/profile/display-name";
import type { ConversaAmigo } from "@/hooks/useConversasAmigos";

interface ConversasListProps {
  conversas: ConversaAmigo[];
  loading?: boolean;
  selectedFriendId?: string | null;
  onSelect: (friendId: string) => void;
}

function formatPreviewTime(iso: string): string {
  const date = new Date(iso);
  const now = new Date();
  const sameDay =
    date.getDate() === now.getDate() &&
    date.getMonth() === now.getMonth() &&
    date.getFullYear() === now.getFullYear();
  if (sameDay) {
    return date.toLocaleTimeString("pt-BR", {
      hour: "2-digit",
      minute: "2-digit",
    });
  }
  return date.toLocaleDateString("pt-BR", { day: "2-digit", month: "short" });
}

export function ConversasList({
  conversas,
  loading,
  selectedFriendId,
  onSelect,
}: ConversasListProps) {
  if (loading && conversas.length === 0) {
    return (
      <Card className="py-6 text-center">
        <p className="text-sm text-muted">Carregando conversas...</p>
      </Card>
    );
  }

  if (conversas.length === 0) {
    return (
      <Card className="py-8 text-center space-y-2">
        <MessageCircle size={28} className="mx-auto text-muted/50" />
        <p className="text-sm text-muted">
          Nenhuma conversa ainda. Envie a primeira mensagem a um amigo!
        </p>
      </Card>
    );
  }

  return (
    <div className="space-y-1">
      {conversas.map((c) => {
        const active = selectedFriendId === c.friend_id;
        const initial = (c.username || "A").charAt(0).toUpperCase();
        const previewRaw =
          c.last_message.length > 60
            ? `${c.last_message.slice(0, 60)}…`
            : c.last_message;
        const preview = c.sent_by_me ? `Você: ${previewRaw}` : previewRaw;

        return (
          <button
            key={c.friend_id}
            type="button"
            onClick={() => onSelect(c.friend_id)}
            className={`flex w-full items-center gap-3 rounded-xl border px-3 py-2.5 text-left transition-colors ${
              active
                ? "border-accent/50 bg-accent/10"
                : "border-surface-border bg-surface-elevated/40 hover:bg-surface-elevated"
            }`}
          >
            {c.avatar_url ? (
              <div className="relative h-10 w-10 rounded-full overflow-hidden border border-surface-border shrink-0">
                <Image
                  src={c.avatar_url}
                  alt=""
                  fill
                  className={AVATAR_FACE_CLASS}
                  unoptimized={isRemoteAvatarUrl(c.avatar_url)}
                />
              </div>
            ) : (
              <div className="h-10 w-10 rounded-full bg-gradient-to-br from-accent/60 to-accent/30 flex items-center justify-center text-sm font-bold shrink-0">
                {initial}
              </div>
            )}
            <div className="min-w-0 flex-1">
              <div className="flex items-center justify-between gap-2">
                <p
                  className={`text-sm truncate ${
                    c.unread_count > 0 ? "font-bold" : "font-semibold"
                  }`}
                >
                  {profilePublicName(c)}
                </p>
                <span className="text-[10px] text-muted shrink-0 tabular-nums">
                  {formatPreviewTime(c.last_at)}
                </span>
              </div>
              <p
                className={`text-xs truncate ${
                  c.unread_count > 0 ? "text-foreground font-medium" : "text-muted"
                }`}
              >
                {preview}
              </p>
            </div>
            {c.unread_count > 0 && (
              <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-accent px-1.5 text-[10px] font-bold text-white shrink-0">
                {c.unread_count > 9 ? "9+" : c.unread_count}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}
