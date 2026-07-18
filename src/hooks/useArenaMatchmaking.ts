"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import type {
  ConvitePayload,
  ConviteRecusadoPayload,
  DueloAceitoPayload,
  TrilhaDueloSlug,
} from "@/types/arena-duelo";

const LOBBY_CHANNEL = "lobby_geral";
const CONVITE_TTL_MS = 15_000;

export interface MatchmakingState {
  conviteAtivo: ConvitePayload | null;
  conviteEnviado: ConvitePayload | null;
  salaAtiva: DueloAceitoPayload | null;
  conectado: boolean;
  conviteRecusado: boolean;
  /** Nome de quem recusou o desafio */
  conviteRecusadoNome: string | null;
}

export function dueloOponente(
  sala: DueloAceitoPayload,
  userId: string
): { id: string; nome: string } {
  if (userId === sala.desafiante_id) {
    return { id: sala.desafiado_id, nome: sala.desafiado_nome };
  }
  return { id: sala.desafiante_id, nome: sala.desafiante_nome };
}

export function useArenaMatchmaking(
  userId: string | null,
  userName: string,
  onDueloIniciado?: (sala: DueloAceitoPayload) => void
) {
  const supabase = createClient();
  const channelRef = useRef<ReturnType<typeof supabase.channel> | null>(null);
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const userIdRef = useRef(userId);
  const userNameRef = useRef(userName);
  const onDueloIniciadoRef = useRef(onDueloIniciado);

  userIdRef.current = userId;
  userNameRef.current = userName;
  onDueloIniciadoRef.current = onDueloIniciado;

  const [state, setState] = useState<MatchmakingState>({
    conviteAtivo: null,
    conviteEnviado: null,
    salaAtiva: null,
    conectado: false,
    conviteRecusado: false,
    conviteRecusadoNome: null,
  });

  const clearTimeoutRef = useCallback(() => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
      timeoutRef.current = null;
    }
  }, []);

  const broadcast = useCallback(
    (event: string, payload: Record<string, unknown>) => {
      channelRef.current?.send({
        type: "broadcast",
        event,
        payload,
      });
    },
    []
  );

  const limparConvite = useCallback(() => {
    clearTimeoutRef();
    setState((s) => ({
      ...s,
      conviteAtivo: null,
      conviteEnviado: null,
      conviteRecusado: false,
      conviteRecusadoNome: null,
    }));
  }, [clearTimeoutRef]);

  const limparSala = useCallback(() => {
    setState((s) => ({ ...s, salaAtiva: null }));
  }, []);

  const enviarConvite = useCallback(
    (
      amigoId: string,
      amigoNome: string,
      trilhaSlug: TrilhaDueloSlug,
      trilhaNome: string,
      opts?: { revanche?: boolean }
    ) => {
      const uid = userIdRef.current;
      if (!uid) return;

      const convite: ConvitePayload = {
        convite_id: crypto.randomUUID(),
        de_id: uid,
        de_nome: userNameRef.current,
        para_id: amigoId,
        para_nome: amigoNome,
        trilha_slug: trilhaSlug,
        trilha_nome: trilhaNome,
        expira_em: Date.now() + CONVITE_TTL_MS,
        revanche: opts?.revanche === true,
      };

      broadcast("convite_recebido", convite as unknown as Record<string, unknown>);
      setState((s) => ({
        ...s,
        conviteEnviado: convite,
        conviteRecusado: false,
        conviteRecusadoNome: null,
      }));

      void supabase.rpc("notificar_desafio_duelo", {
        p_para_id: amigoId,
        p_de_nome: userNameRef.current,
        p_trilha_nome: trilhaNome,
        p_convite_id: convite.convite_id,
        p_revanche: opts?.revanche === true,
      });

      clearTimeoutRef();
      timeoutRef.current = setTimeout(() => {
        setState((s) =>
          s.conviteEnviado?.convite_id === convite.convite_id
            ? { ...s, conviteEnviado: null }
            : s
        );
      }, CONVITE_TTL_MS);
    },
    [broadcast, clearTimeoutRef, supabase]
  );

  const aceitarConvite = useCallback(async () => {
    const convite = state.conviteAtivo;
    const uid = userIdRef.current;
    const nome = userNameRef.current;
    if (!convite || !uid) return;

    clearTimeoutRef();
    setState((s) => ({ ...s, conviteAtivo: null }));

    void supabase.rpc("resolver_notificacao_desafio", {
      p_convite_id: convite.convite_id,
    });

    const { data, error } = await supabase.rpc("criar_duelo", {
      p_desafiante_id: convite.de_id,
      p_trilha_slug: convite.trilha_slug,
    });

    if (error || !data) {
      return { success: false, error: error?.message ?? "Erro ao criar duelo." };
    }

    const payload = data as {
      sala_id: string;
      trilha_slug: TrilhaDueloSlug;
      desafiante_id: string;
      desafiado_id: string;
    };

    const aceito: DueloAceitoPayload = {
      sala_id: payload.sala_id,
      trilha_slug: payload.trilha_slug,
      trilha_nome: convite.trilha_nome,
      desafiante_id: payload.desafiante_id,
      desafiado_id: payload.desafiado_id,
      desafiante_nome: convite.de_nome,
      desafiado_nome: nome,
    };

    broadcast("duelo_aceito", aceito as unknown as Record<string, unknown>);

    setState((s) => ({ ...s, salaAtiva: aceito }));
    onDueloIniciadoRef.current?.(aceito);
    return { success: true, sala: aceito };
  }, [state.conviteAtivo, supabase, broadcast, clearTimeoutRef]);

  const recusarConvite = useCallback(() => {
    const convite = state.conviteAtivo;
    if (!convite) return;

    clearTimeoutRef();
    broadcast("convite_recusado", {
      convite_id: convite.convite_id,
      de_id: convite.de_id,
      para_id: convite.para_id,
      para_nome: userNameRef.current,
    } satisfies ConviteRecusadoPayload as unknown as Record<string, unknown>);

    void supabase.rpc("resolver_notificacao_desafio", {
      p_convite_id: convite.convite_id,
    });

    setState((s) => ({ ...s, conviteAtivo: null }));
  }, [state.conviteAtivo, broadcast, clearTimeoutRef, supabase]);

  useEffect(() => {
    if (!userId) return;

    const channel = supabase.channel(LOBBY_CHANNEL);
    channelRef.current = channel;

    channel
      .on("broadcast", { event: "convite_recebido" }, ({ payload }) => {
        const convite = payload as ConvitePayload;
        if (convite.para_id !== userIdRef.current) return;
        if (Date.now() > convite.expira_em) return;

        clearTimeoutRef();
        setState((s) => ({ ...s, conviteAtivo: convite }));

        timeoutRef.current = setTimeout(() => {
          setState((s) =>
            s.conviteAtivo?.convite_id === convite.convite_id
              ? { ...s, conviteAtivo: null }
              : s
          );
        }, Math.max(0, convite.expira_em - Date.now()));
      })
      .on("broadcast", { event: "convite_recusado" }, ({ payload }) => {
        const rec = payload as ConviteRecusadoPayload;
        if (rec.de_id !== userIdRef.current) return;
        setState((s) => {
          if (s.conviteEnviado?.convite_id !== rec.convite_id) return s;
          const nome =
            rec.para_nome?.trim() ||
            s.conviteEnviado.para_nome?.trim() ||
            "O amigo";
          return {
            ...s,
            conviteEnviado: null,
            conviteRecusado: true,
            conviteRecusadoNome: nome,
          };
        });
        clearTimeoutRef();
      })
      .on("broadcast", { event: "duelo_aceito" }, ({ payload }) => {
        const aceito = payload as DueloAceitoPayload;
        const uid = userIdRef.current;
        if (!uid) return;
        if (uid !== aceito.desafiante_id && uid !== aceito.desafiado_id) return;

        setState((s) => ({
          ...s,
          conviteEnviado: null,
          conviteAtivo: null,
          salaAtiva: aceito,
        }));
        clearTimeoutRef();
        onDueloIniciadoRef.current?.(aceito);
      })
      .subscribe((status) => {
        setState((s) => ({ ...s, conectado: status === "SUBSCRIBED" }));
      });

    return () => {
      clearTimeoutRef();
      supabase.removeChannel(channel);
      channelRef.current = null;
    };
  }, [userId, supabase, clearTimeoutRef]);

  return {
    ...state,
    enviarConvite,
    aceitarConvite,
    recusarConvite,
    limparConvite,
    limparSala,
  };
}
