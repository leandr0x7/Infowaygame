"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { UserPlus, UserCheck, Clock, MessageCircle } from "@/lib/icons/game";
import { AvatarImage } from "@/components/profile/AvatarImage";
import { BannerFundo, useBannersPerfis } from "@/components/profile/banners/BannerFundo";
import { ChevronDown, ChevronUp } from "lucide-react";
import { buildAmigosChatUrl } from "@/lib/social/chat-url";
import { createClient } from "@/lib/supabase/client";
import { AVATAR_FACE_CLASS } from "@/lib/avatars";
import { profilePublicName } from "@/lib/profile/display-name";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { OnlineStatusDot } from "@/components/social/OnlineStatusDot";
import { PRESENCE_HEARTBEAT_MS } from "@/hooks/usePresenceHeartbeat";
import { saveMainScroll } from "@/lib/page-session";

const MAX_VISIBLE = 5;

export type FriendRelation =
  | "self"
  | "friends"
  | "pending_sent"
  | "pending_received"
  | "none";

export interface ProfileFriend {
  id: string;
  username: string;
  avatar_url: string | null;
  codigo_aluno?: string | null;
  relacao?: FriendRelation;
  online?: boolean;
}

interface ProfileFriendsSectionProps {
  profileId: string;
  isOwn?: boolean;
}

function FriendAvatar({
  friend,
  size = "md",
  showStatus = false,
}: {
  friend: ProfileFriend;
  size?: "sm" | "md";
  showStatus?: boolean;
}) {
  const dim = size === "sm" ? "h-8 w-8 text-xs" : "h-10 w-10 text-sm";
  const initial = (friend.username || "A").charAt(0).toUpperCase();

  const avatar = friend.avatar_url ? (
    <div
      className={`relative ${dim} rounded-full overflow-hidden border-2 border-surface-elevated shrink-0`}
    >
      <AvatarImage
        src={friend.avatar_url}
        alt=""
        fill
        className={AVATAR_FACE_CLASS}
      />
    </div>
  ) : (
    <div
      className={`${dim} rounded-full bg-gradient-to-br from-accent/60 to-accent/30 flex items-center justify-center font-bold shrink-0 border-2 border-surface-elevated`}
    >
      {initial}
    </div>
  );

  if (!showStatus) return avatar;

  return (
    <div className="relative shrink-0">
      {avatar}
      <span className="absolute -bottom-0.5 -right-0.5">
        <OnlineStatusDot online={friend.online} size="sm" />
      </span>
    </div>
  );
}

function FriendActionButton({
  friend,
  onAction,
  loading,
}: {
  friend: ProfileFriend;
  onAction: (friend: ProfileFriend) => void;
  loading?: boolean;
}) {
  const rel = friend.relacao ?? "none";

  if (rel === "self") return null;

  if (rel === "friends") {
    return (
      <span className="inline-flex items-center gap-1 text-xs text-accent font-medium shrink-0">
        <UserCheck size={12} />
        Amigos
      </span>
    );
  }

  if (rel === "pending_sent") {
    return (
      <span className="inline-flex items-center gap-1 text-xs text-muted">
        <Clock size={12} />
        Pedido enviado
      </span>
    );
  }

  if (rel === "pending_received") {
    return (
      <Button
        type="button"
        size="sm"
        variant="duolingo"
        disabled={loading}
        onClick={() => onAction(friend)}
        className="gap-1 h-7 text-xs px-2"
      >
        <UserCheck size={12} />
        Aceitar
      </Button>
    );
  }

  return (
    <Button
      type="button"
      size="sm"
      variant="secondary"
      disabled={loading}
      onClick={() => onAction(friend)}
      className="gap-1 h-7 text-xs px-2"
    >
      <UserPlus size={12} />
      Adicionar
    </Button>
  );
}

export function ProfileFriendsSection({
  profileId,
  isOwn = false,
}: ProfileFriendsSectionProps) {
  const supabase = createClient();
  const [friends, setFriends] = useState<ProfileFriend[]>([]);
  const [loading, setLoading] = useState(true);
  const [expanded, setExpanded] = useState(false);
  const [actionId, setActionId] = useState<string | null>(null);
  const banners = useBannersPerfis(friends.map((f) => f.id));

  const loadFriends = useCallback(async (opts?: { silent?: boolean }) => {
    if (!opts?.silent) setLoading(true);
    const rpc = isOwn ? "listar_amigos" : "listar_amigos_perfil";
    const params = isOwn ? {} : { p_profile_id: profileId };

    const { data, error } = await supabase.rpc(rpc, params);
    if (error) {
      setFriends([]);
      if (!opts?.silent) setLoading(false);
      return;
    }

    const payload = data as { amigos?: ProfileFriend[] };
    const raw = payload?.amigos ?? [];
    const list = (Array.isArray(raw) ? raw : []).map((f) => ({
      id: f.id,
      username: f.username,
      avatar_url: f.avatar_url ?? null,
      codigo_aluno: f.codigo_aluno ?? null,
      online: Boolean((f as ProfileFriend).online),
      relacao: isOwn ? ("friends" as FriendRelation) : (f.relacao as FriendRelation),
    }));
    setFriends(list);
    if (!opts?.silent) setLoading(false);
  }, [supabase, profileId, isOwn]);

  useEffect(() => {
    void loadFriends();
  }, [loadFriends]);

  useEffect(() => {
    const id = setInterval(() => {
      void loadFriends({ silent: true });
    }, PRESENCE_HEARTBEAT_MS);
    return () => clearInterval(id);
  }, [loadFriends]);

  async function handleFriendAction(friend: ProfileFriend) {
    if (!friend.codigo_aluno && friend.relacao !== "pending_received") return;

    setActionId(friend.id);

    if (friend.relacao === "pending_received") {
      const { data: rows } = await supabase
        .from("amizades")
        .select("id")
        .eq("usuario_envio_id", friend.id)
        .eq("status", "pendente")
        .limit(1);

      const amizadeId = rows?.[0]?.id;
      if (amizadeId) {
        await supabase.rpc("responder_amizade", {
          p_amizade_id: amizadeId,
          p_aceitar: true,
        });
      }
    } else if (friend.codigo_aluno) {
      await supabase.rpc("solicitar_amizade", { p_codigo: friend.codigo_aluno });
    }

    await loadFriends();
    setActionId(null);
  }

  if (loading) {
    return (
      <Card className="mb-4 py-4 animate-pulse">
        <div className="h-4 w-24 bg-surface-border rounded mb-3" />
        <div className="flex gap-2">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-10 w-10 rounded-full bg-surface-border" />
          ))}
        </div>
      </Card>
    );
  }

  if (friends.length === 0) {
    if (isOwn) {
      return (
        <Link
          href="/amigos"
          className="mb-4 flex items-center justify-center gap-2 rounded-xl border border-dashed border-surface-border bg-surface-elevated/40 py-3 text-sm text-muted hover:border-accent/40 hover:text-accent transition-colors"
        >
          <UserPlus size={16} />
          Adicionar amigos
        </Link>
      );
    }
    return null;
  }

  const visibleAvatars = friends.slice(0, MAX_VISIBLE);
  const overflow = friends.length - MAX_VISIBLE;
  const listFriends = expanded ? friends : friends.slice(0, MAX_VISIBLE);
  const canExpand = friends.length > MAX_VISIBLE;

  return (
    <Card className="mb-4 space-y-3 p-4">
      <div className="flex items-center justify-between gap-2">
        <h2 className="text-sm font-bold">
          Amigos{" "}
          <span className="text-muted font-normal">({friends.length})</span>
        </h2>
        {isOwn && (
          <Link href="/amigos" className="text-xs text-accent font-medium hover:underline">
            Ver todos
          </Link>
        )}
      </div>

      <div className="flex items-center gap-1">
        {visibleAvatars.map((friend) => (
          <div
            key={friend.id}
            className="relative -ml-1 first:ml-0 hover:z-10"
          >
            <Link
              href={`/perfil/${encodeURIComponent(friend.username)}`}
              title={profilePublicName(friend)}
              onClick={() => saveMainScroll("perfil")}
              className="block hover:scale-110 transition-transform"
            >
              <FriendAvatar friend={friend} showStatus />
            </Link>
          </div>
        ))}
        {overflow > 0 && !expanded && (
          <button
            type="button"
            onClick={() => setExpanded(true)}
            className="h-10 w-10 rounded-full bg-surface-border flex items-center justify-center text-xs font-bold text-muted shrink-0 -ml-1 hover:bg-accent/20 hover:text-accent transition-colors"
            title={`+${overflow} amigos`}
          >
            +{overflow}
          </button>
        )}
      </div>

      <ul className="space-y-2 pt-1 border-t border-surface-border">
        {listFriends.map((friend) => (
          <li
            key={friend.id}
            className={`relative flex items-center justify-between gap-2 overflow-hidden rounded-xl ${
              banners[friend.id] ? "px-2 py-1.5 text-white [text-shadow:0_1px_3px_rgba(0,0,0,0.8)]" : ""
            }`}
          >
            <BannerFundo estilo={banners[friend.id]} />
            <Link
              href={`/perfil/${encodeURIComponent(friend.username)}`}
              onClick={() => saveMainScroll("perfil")}
              className="relative flex items-center gap-2 min-w-0 hover:opacity-80"
            >
              <FriendAvatar friend={friend} size="sm" showStatus />
              <span className="text-sm font-medium truncate">
                {profilePublicName(friend)}
              </span>
              <OnlineStatusDot online={friend.online} />
            </Link>
            <div className="relative flex items-center gap-2 shrink-0">
              <FriendActionButton
                friend={friend}
                onAction={handleFriendAction}
                loading={actionId === friend.id}
              />
              {(isOwn || friend.relacao === "friends") && (
                <Link
                  href={buildAmigosChatUrl(friend.username)}
                  className="inline-flex items-center justify-center h-7 w-7 rounded-lg border border-accent/30 bg-accent/10 text-accent hover:bg-accent/20 transition-colors"
                  title={`Mensagem para ${profilePublicName(friend)}`}
                >
                  <MessageCircle size={14} />
                </Link>
              )}
            </div>
          </li>
        ))}
      </ul>

      {canExpand && (
        <button
          type="button"
          onClick={() => setExpanded((e) => !e)}
          className="flex w-full items-center justify-center gap-1 py-1.5 text-xs text-accent font-medium hover:underline"
        >
          {expanded ? (
            <>
              Mostrar menos <ChevronUp size={16} />
            </>
          ) : (
            <>
              Ver mais amigos <ChevronDown size={16} />
            </>
          )}
        </button>
      )}
    </Card>
  );
}
