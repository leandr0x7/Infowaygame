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
/** TTL generoso: 15s era curto demais p/ mobile (aba em background / iOS). */
export const CONVITE_TTL_MS = 30_000;

export interface MatchmakingState {
  conviteAtivo: ConvitePayload | null;
  conviteEnviado: ConvitePayload | null;
  salaAtiva: DueloAceitoPayload | null;
  conectado: boolean;
  conviteRecusado: boolean;
  /** Nome de quem recusou o desafio */
  conviteRecusadoNome: string | null;
}

export type EnviarConviteResult =
  | { success: true; convite: ConvitePayload }
  | { success: false; error: string };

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
  const incomingTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const outgoingTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const userIdRef = useRef(userId);
  const userNameRef = useRef(userName);
  const onDueloIniciadoRef = useRef(onDueloIniciado);
  const conectadoRef = useRef(false);
  const conviteAtivoRef = useRef<ConvitePayload | null>(null);
  /** Contagem de pausas (gameplay + aba oculta) — só retoma em 0. */
  const pauseCountRef = useRef(0);
  const remainingMsRef = useRef<number | null>(null);
  const expiryStartedAtRef = useRef<number | null>(null);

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

  conviteAtivoRef.current = state.conviteAtivo;

  const clearIncomingTimer = useCallback(() => {
    if (incomingTimeoutRef.current) {
      clearTimeout(incomingTimeoutRef.current);
      incomingTimeoutRef.current = null;
    }
  }, []);

  const clearOutgoingTimer = useCallback(() => {
    if (outgoingTimeoutRef.current) {
      clearTimeout(outgoingTimeoutRef.current);
      outgoingTimeoutRef.current = null;
    }
  }, []);

  const clearIncomingExpiry = useCallback(() => {
    clearIncomingTimer();
    remainingMsRef.current = null;
    expiryStartedAtRef.current = null;
  }, [clearIncomingTimer]);

  const armIncomingExpiry = useCallback(
    (conviteId: string, remainingMs: number) => {
      clearIncomingTimer();
      remainingMsRef.current = remainingMs;
      if (pauseCountRef.current > 0 || remainingMs <= 0) {
        expiryStartedAtRef.current = null;
        if (remainingMs <= 0 && pauseCountRef.current === 0) {
          setState((s) =>
            s.conviteAtivo?.convite_id === conviteId
              ? { ...s, conviteAtivo: null }
              : s
          );
        }
        return;
      }
      expiryStartedAtRef.current = Date.now();
      incomingTimeoutRef.current = setTimeout(() => {
        setState((s) =>
          s.conviteAtivo?.convite_id === conviteId
            ? { ...s, conviteAtivo: null }
            : s
        );
        remainingMsRef.current = null;
        expiryStartedAtRef.current = null;
      }, remainingMs);
    },
    [clearIncomingTimer]
  );

  const pauseConviteExpiry = useCallback(() => {
    pauseCountRef.current += 1;
    if (pauseCountRef.current !== 1) return;
    if (expiryStartedAtRef.current != null && remainingMsRef.current != null) {
      const elapsed = Date.now() - expiryStartedAtRef.current;
      remainingMsRef.current = Math.max(0, remainingMsRef.current - elapsed);
    }
    expiryStartedAtRef.current = null;
    clearIncomingTimer();
  }, [clearIncomingTimer]);

  const resumeConviteExpiry = useCallback(() => {
    if (pauseCountRef.current === 0) return;
    pauseCountRef.current -= 1;
    if (pauseCountRef.current > 0) return;

    const convite = conviteAtivoRef.current;
    const remaining = remainingMsRef.current;
    if (!convite || remaining == null) return;

    if (remaining <= 0) {
      clearIncomingExpiry();
      setState((s) => ({ ...s, conviteAtivo: null }));
      return;
    }

    const atualizado: ConvitePayload = {
      ...convite,
      expira_em: Date.now() + remaining,
    };
    conviteAtivoRef.current = atualizado;
    setState((s) =>
      s.conviteAtivo?.convite_id === atualizado.convite_id
        ? { ...s, conviteAtivo: atualizado }
        : s
    );
    armIncomingExpiry(atualizado.convite_id, remaining);
  }, [armIncomingExpiry, clearIncomingExpiry]);

  const broadcast = useCallback(
    async (event: string, payload: Record<string, unknown>) => {
      const ch = channelRef.current;
      if (!ch || !conectadoRef.current) return "error" as const;
      try {
        const status = await ch.send({
          type: "broadcast",
          event,
          payload,
        });
        return status;
      } catch {
        return "error" as const;
      }
    },
    []
  );

  const limparConvite = useCallback(() => {
    clearIncomingExpiry();
    clearOutgoingTimer();
    pauseCountRef.current = 0;
    setState((s) => ({
      ...s,
      conviteAtivo: null,
      conviteEnviado: null,
      conviteRecusado: false,
      conviteRecusadoNome: null,
    }));
  }, [clearIncomingExpiry, clearOutgoingTimer]);

  const limparSala = useCallback(() => {
    setState((s) => ({ ...s, salaAtiva: null }));
  }, []);

  const enviarConvite = useCallback(
    async (
      amigoId: string,
      amigoNome: string,
      trilhaSlug: TrilhaDueloSlug,
      trilhaNome: string,
      opts?: { revanche?: boolean }
    ): Promise<EnviarConviteResult> => {
      const uid = userIdRef.current;
      if (!uid) {
        return { success: false, error: "Sessão não carregada. Tente de novo." };
      }
      if (!conectadoRef.current || !channelRef.current) {
        return {
          success: false,
          error: "Ainda conectando ao lobby. Aguarde e tente de novo.",
        };
      }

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

      const status = await broadcast(
        "convite_recebido",
        convite as unknown as Record<string, unknown>
      );
      if (status !== "ok") {
        return {
          success: false,
          error: "Falha ao enviar o convite. Verifique a conexão e tente de novo.",
        };
      }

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

      clearOutgoingTimer();
      outgoingTimeoutRef.current = setTimeout(() => {
        setState((s) =>
          s.conviteEnviado?.convite_id === convite.convite_id
            ? { ...s, conviteEnviado: null }
            : s
        );
      }, CONVITE_TTL_MS);

      return { success: true, convite };
    },
    [broadcast, clearOutgoingTimer, supabase]
  );

  const aceitarConvite = useCallback(async () => {
    const convite = conviteAtivoRef.current;
    const uid = userIdRef.current;
    const nome = userNameRef.current;
    if (!convite || !uid) return;

    clearIncomingExpiry();
    setState((s) => ({ ...s, conviteAtivo: null }));
    conviteAtivoRef.current = null;

    void supabase.rpc("resolver_notificacao_desafio", {
      p_convite_id: convite.convite_id,
    });

    const { data, error } = await supabase.rpc("criar_duelo", {
      p_desafiante_id: convite.de_id,
      p_trilha_slug: convite.trilha_slug,
    });

    if (error || !data) {
      // Restaura convite se a criação falhar (ainda dentro do TTL local)
      const restante = Math.max(0, convite.expira_em - Date.now());
      if (restante > 0) {
        conviteAtivoRef.current = convite;
        setState((s) => ({ ...s, conviteAtivo: convite }));
        armIncomingExpiry(convite.convite_id, restante);
      }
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

    const sendStatus = await broadcast(
      "duelo_aceito",
      aceito as unknown as Record<string, unknown>
    );

    setState((s) => ({ ...s, salaAtiva: aceito }));
    onDueloIniciadoRef.current?.(aceito);

    if (sendStatus !== "ok") {
      return {
        success: true,
        sala: aceito,
        warning:
          "Duelo iniciado, mas o aviso ao oponente pode ter falhado. Peça para abrir Duelo.",
      };
    }

    return { success: true, sala: aceito };
  }, [supabase, broadcast, clearIncomingExpiry, armIncomingExpiry]);

  const recusarConvite = useCallback(() => {
    const convite = conviteAtivoRef.current;
    if (!convite) return;

    clearIncomingExpiry();
    void broadcast("convite_recusado", {
      convite_id: convite.convite_id,
      de_id: convite.de_id,
      para_id: convite.para_id,
      para_nome: userNameRef.current,
    } satisfies ConviteRecusadoPayload as unknown as Record<string, unknown>);

    void supabase.rpc("resolver_notificacao_desafio", {
      p_convite_id: convite.convite_id,
    });

    conviteAtivoRef.current = null;
    setState((s) => ({ ...s, conviteAtivo: null }));
  }, [broadcast, clearIncomingExpiry, supabase]);

  useEffect(() => {
    if (!userId) return;

    const channel = supabase.channel(LOBBY_CHANNEL);
    channelRef.current = channel;

    channel
      .on("broadcast", { event: "convite_recebido" }, ({ payload }) => {
        const raw = payload as ConvitePayload;
        if (raw.para_id !== userIdRef.current) return;

        // TTL local a partir do recebimento — evita rejeitar por relógio dessincronizado
        // entre aparelhos (Date.now() do remetente vs destinatário).
        const convite: ConvitePayload = {
          ...raw,
          expira_em: Date.now() + CONVITE_TTL_MS,
        };

        clearIncomingExpiry();
        conviteAtivoRef.current = convite;
        setState((s) => ({ ...s, conviteAtivo: convite }));
        armIncomingExpiry(convite.convite_id, CONVITE_TTL_MS);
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
        clearOutgoingTimer();
      })
      .on("broadcast", { event: "duelo_aceito" }, ({ payload }) => {
        const aceito = payload as DueloAceitoPayload;
        const uid = userIdRef.current;
        if (!uid) return;
        if (uid !== aceito.desafiante_id && uid !== aceito.desafiado_id) return;

        clearIncomingExpiry();
        clearOutgoingTimer();
        setState((s) => ({
          ...s,
          conviteEnviado: null,
          conviteAtivo: null,
          salaAtiva: aceito,
        }));
        onDueloIniciadoRef.current?.(aceito);
      })
      .subscribe((status) => {
        const ok = status === "SUBSCRIBED";
        conectadoRef.current = ok;
        setState((s) => ({ ...s, conectado: ok }));
      });

    function onVisibilityChange() {
      if (document.visibilityState === "hidden") {
        pauseConviteExpiry();
      } else {
        resumeConviteExpiry();
      }
    }
    document.addEventListener("visibilitychange", onVisibilityChange);
    if (document.visibilityState === "hidden") {
      pauseConviteExpiry();
    }

    return () => {
      document.removeEventListener("visibilitychange", onVisibilityChange);
      clearIncomingExpiry();
      clearOutgoingTimer();
      conectadoRef.current = false;
      pauseCountRef.current = 0;
      supabase.removeChannel(channel);
      channelRef.current = null;
    };
  }, [
    userId,
    supabase,
    clearOutgoingTimer,
    clearIncomingExpiry,
    armIncomingExpiry,
    pauseConviteExpiry,
    resumeConviteExpiry,
  ]);

  return {
    ...state,
    enviarConvite,
    aceitarConvite,
    recusarConvite,
    limparConvite,
    limparSala,
    pauseConviteExpiry,
    resumeConviteExpiry,
  };
}
