"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { UserPlus, UserCheck, Clock, Swords, MessageCircle, Users } from "@/lib/icons/game";
import { UserMinus } from "lucide-react";
import { buildAmigosChatUrl } from "@/lib/social/chat-url";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import {
  cancelarConviteClan,
  convidarParaClan,
  estadoConviteClanPerfil,
  type ClanEstadoConvitePerfil,
} from "@/lib/data/clans";

interface PublicProfileActionsProps {
  profileId: string;
  username: string;
  displayName: string;
  codigoAluno?: string | null;
}

type FriendState = "none" | "pending_sent" | "pending_received" | "friends" | "self";

export function PublicProfileActions({
  profileId,
  username,
  displayName,
  codigoAluno,
}: PublicProfileActionsProps) {
  const supabase = createClient();
  const [state, setState] = useState<FriendState>("none");
  const [amizadeId, setAmizadeId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [clanBusy, setClanBusy] = useState(false);
  const [clanEstado, setClanEstado] = useState<ClanEstadoConvitePerfil | null>(null);
  const [msg, setMsg] = useState("");

  useEffect(() => {
    let cancelled = false;

    async function load() {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) {
        if (!cancelled) setLoading(false);
        return;
      }
      if (user.id === profileId) {
        if (!cancelled) {
          setState("self");
          setLoading(false);
        }
        return;
      }

      const [{ data: rows }, clanRes] = await Promise.all([
        supabase
          .from("amizades")
          .select("id, status, usuario_envio_id, usuario_recebe_id")
          .or(
            `and(usuario_envio_id.eq.${user.id},usuario_recebe_id.eq.${profileId}),and(usuario_envio_id.eq.${profileId},usuario_recebe_id.eq.${user.id})`
          )
          .limit(1),
        estadoConviteClanPerfil(supabase, profileId).catch(() => null),
      ]);

      const row = rows?.[0];
      if (!cancelled) {
        if (!row) setState("none");
        else if (row.status === "aceito") setState("friends");
        else if (row.usuario_envio_id === user.id) setState("pending_sent");
        else setState("pending_received");
        setAmizadeId(row?.id ?? null);
        setClanEstado(clanRes);
        setLoading(false);
      }
    }

    void load();
    return () => {
      cancelled = true;
    };
  }, [profileId, supabase]);

  async function handleAddFriend() {
    if (!codigoAluno) {
      setMsg("Este aluno ainda não tem ID.");
      return;
    }
    setActionLoading(true);
    setMsg("");
    const { data, error } = await supabase.rpc("solicitar_amizade", {
      p_codigo: codigoAluno,
    });
    setActionLoading(false);
    if (error) {
      setMsg("Não foi possível enviar o pedido.");
      return;
    }
    const payload = data as { success: boolean; error?: string; status?: string; amizade_id?: string };
    if (!payload.success) {
      setMsg(payload.error ?? "Não foi possível adicionar.");
      return;
    }
    if (payload.status === "aceito") setState("friends");
    else setState("pending_sent");
    if (payload.amizade_id) setAmizadeId(payload.amizade_id);
    setMsg("Pedido enviado! O aluno será notificado.");
  }

  async function handleRespond(aceitar: boolean) {
    if (!amizadeId) return;
    setActionLoading(true);
    const { data } = await supabase.rpc("responder_amizade", {
      p_amizade_id: amizadeId,
      p_aceitar: aceitar,
    });
    setActionLoading(false);
    const payload = data as { success: boolean };
    if (payload.success) {
      setState(aceitar ? "friends" : "none");
      if (!aceitar) setAmizadeId(null);
      setMsg(aceitar ? `Pedido aceito — você e ${displayName} agora são amigos!` : "Pedido recusado.");
    }
  }

  async function handleRemoverAmigo() {
    setActionLoading(true);
    setMsg("");
    const { data, error } = await supabase.rpc("remover_amizade", {
      p_amigo_id: profileId,
    });
    setActionLoading(false);
    if (error) {
      setMsg("Não foi possível remover o amigo.");
      return;
    }
    const payload = data as { success: boolean; error?: string };
    if (!payload.success) {
      setMsg(payload.error ?? "Não foi possível remover.");
      return;
    }
    setState("none");
    setAmizadeId(null);
    setMsg(`${displayName} foi removido dos amigos.`);
  }

  async function handleConvidarClan() {
    setClanBusy(true);
    setMsg("");
    const client = createClient();
    try {
      const res = await convidarParaClan(client, profileId);
      setClanEstado((prev) =>
        prev
          ? { ...prev, pode_convidar: false, convite_pendente_id: res.convite_id }
          : prev
      );
      setMsg(`Convite enviado para ${displayName}.`);
    } catch (e) {
      setMsg(e instanceof Error ? e.message : "Não foi possível convidar.");
    } finally {
      setClanBusy(false);
    }
  }

  async function handleCancelarConviteClan() {
    if (!clanEstado?.convite_pendente_id) return;
    setClanBusy(true);
    setMsg("");
    const client = createClient();
    try {
      await cancelarConviteClan(client, clanEstado.convite_pendente_id);
      setClanEstado((prev) =>
        prev ? { ...prev, pode_convidar: true, convite_pendente_id: null } : prev
      );
      setMsg("Convite cancelado.");
    } catch (e) {
      setMsg(e instanceof Error ? e.message : "Não foi possível cancelar.");
    } finally {
      setClanBusy(false);
    }
  }

  if (loading || state === "self") return null;

  const mostrarConviteClan =
    clanEstado &&
    (clanEstado.pode_convidar || Boolean(clanEstado.convite_pendente_id));

  return (
    <Card className="mb-4 space-y-3 p-4">
      {state === "none" && (
        <Button
          type="button"
          variant="secondary"
          className="w-full gap-2"
          disabled={actionLoading}
          onClick={handleAddFriend}
        >
          <UserPlus size={18} />
          Adicionar amigo
        </Button>
      )}
      {state === "friends" && (
        <div className="space-y-2">
          <div className="flex items-center justify-center gap-2 text-sm text-accent font-semibold">
            <UserCheck size={16} />
            Vocês são amigos
          </div>
          <Link
            href={buildAmigosChatUrl(username)}
            className="flex items-center justify-center gap-2 rounded-xl border border-surface-border bg-surface-elevated py-2.5 text-sm font-semibold text-foreground hover:bg-surface-elevated/80"
          >
            <MessageCircle size={16} />
            Mandar mensagem
          </Link>
          <Link
            href={`/amigos?desafiar=${profileId}`}
            className="flex items-center justify-center gap-2 rounded-xl border border-accent/30 bg-accent/10 py-2.5 text-sm font-semibold text-accent hover:bg-accent/15"
          >
            <Swords size={16} />
            Desafiar para duelo
          </Link>
          <Button
            type="button"
            variant="ghost"
            className="w-full gap-2 text-red-400 hover:text-red-300"
            disabled={actionLoading}
            onClick={() => void handleRemoverAmigo()}
          >
            <UserMinus size={16} />
            Remover amigo
          </Button>
        </div>
      )}
      {state === "pending_sent" && (
        <div className="space-y-2">
          <div className="flex items-center justify-center gap-2 text-sm text-muted py-1">
            <Clock size={16} />
            Pedido de amizade enviado
          </div>
          <Button
            type="button"
            variant="ghost"
            className="w-full gap-2 text-red-400 hover:text-red-300"
            disabled={actionLoading}
            onClick={() => void handleRemoverAmigo()}
          >
            <UserMinus size={16} />
            Cancelar pedido
          </Button>
        </div>
      )}
      {state === "pending_received" && (
        <div className="space-y-2">
          <p className="text-sm text-center">
            <span className="font-semibold">{displayName}</span> quer ser seu amigo
          </p>
          <div className="flex gap-2">
            <Button
              type="button"
              variant="ghost"
              className="flex-1"
              disabled={actionLoading}
              onClick={() => handleRespond(false)}
            >
              Recusar
            </Button>
            <Button
              type="button"
              className="flex-1 gap-1"
              disabled={actionLoading}
              onClick={() => handleRespond(true)}
            >
              <UserCheck size={16} />
              Aceitar
            </Button>
          </div>
        </div>
      )}
      {mostrarConviteClan && clanEstado?.pode_convidar && (
        <Button
          type="button"
          variant="outline"
          className="w-full gap-2"
          disabled={clanBusy}
          onClick={() => void handleConvidarClan()}
        >
          <Users size={18} />
          Convidar para o clã
        </Button>
      )}
      {mostrarConviteClan && clanEstado?.convite_pendente_id && (
        <div className="space-y-2">
          <div className="flex items-center justify-center gap-2 text-sm text-muted py-1">
            <Clock size={16} />
            Convite do clã enviado
          </div>
          <Button
            type="button"
            variant="ghost"
            className="w-full gap-2 text-red-400 hover:text-red-300"
            disabled={clanBusy}
            onClick={() => void handleCancelarConviteClan()}
          >
            Cancelar convite
          </Button>
        </div>
      )}
      {msg && <p className="text-xs text-center text-muted">{msg}</p>}
    </Card>
  );
}
