"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import type {
  ConvitePayload,
  DueloAceitoPayload,
  DueloNivelFiltro,
  TrilhaDueloSlug,
} from "@/types/arena-duelo";
import { dificuldadeRpcParam } from "@/types/arena-duelo";
import {
  avisoApostaInsuficiente,
  parseDueloApostaSaldo,
} from "@/lib/gamification/duelo-aposta";

function mensagemRpc(error: { message?: string } | null, fallback: string) {
  const raw = error?.message?.trim() || "";
  return raw.replace(/^.*ERROR:\s*/i, "").replace(/\s+CONTEXT:[\s\S]*$/i, "") || fallback;
}

/** TTL generoso: 15s era curto demais p/ mobile (aba em background / iOS). */
export const CONVITE_TTL_MS = 30_000;
/** Após envio, libera Desafiar de novo sem precisar sair da página. */
export const CONVITE_REENVIO_MS = 3_000;

export interface MatchmakingState {
  conviteAtivo: ConvitePayload | null;
  conviteEnviado: ConvitePayload | null;
  salaAtiva: DueloAceitoPayload | null;
  conectado: boolean;
  conviteRecusado: boolean;
  /** Nome de quem recusou o desafio */
  conviteRecusadoNome: string | null;
  /** true após CONVITE_REENVIO_MS — permite novo convite sem cancelar o TTL do oponente */
  podeReenviarConvite: boolean;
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
  const reenvioTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const userIdRef = useRef(userId);
  const userNameRef = useRef(userName);
  const onDueloIniciadoRef = useRef(onDueloIniciado);
  const conectadoRef = useRef(false);
  const conviteAtivoRef = useRef<ConvitePayload | null>(null);
  const conviteEnviadoRef = useRef<ConvitePayload | null>(null);
  /** Contagem de pausas (gameplay + aba oculta) — só retoma em 0. */
  const pauseCountRef = useRef(0);
  const remainingMsRef = useRef<number | null>(null);
  const expiryStartedAtRef = useRef<number | null>(null);
  const outgoingRemainingMsRef = useRef<number | null>(null);
  const outgoingStartedAtRef = useRef<number | null>(null);
  const [reconnectNonce, setReconnectNonce] = useState(0);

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
    podeReenviarConvite: false,
  });

  conviteAtivoRef.current = state.conviteAtivo;
  conviteEnviadoRef.current = state.conviteEnviado;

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
    if (reenvioTimeoutRef.current) {
      clearTimeout(reenvioTimeoutRef.current);
      reenvioTimeoutRef.current = null;
    }
  }, []);

  const clearOutgoingExpiry = useCallback(() => {
    clearOutgoingTimer();
    outgoingRemainingMsRef.current = null;
    outgoingStartedAtRef.current = null;
  }, [clearOutgoingTimer]);

  const armOutgoingExpiry = useCallback(
    (conviteId: string, remainingMs: number) => {
      clearOutgoingTimer();
      outgoingRemainingMsRef.current = remainingMs;
      if (pauseCountRef.current > 0 || remainingMs <= 0) {
        outgoingStartedAtRef.current = null;
        if (remainingMs <= 0 && pauseCountRef.current === 0) {
          setState((s) =>
            s.conviteEnviado?.convite_id === conviteId
              ? { ...s, conviteEnviado: null, podeReenviarConvite: false }
              : s
          );
        }
        return;
      }
      outgoingStartedAtRef.current = Date.now();
      reenvioTimeoutRef.current = setTimeout(() => {
        setState((s) =>
          s.conviteEnviado?.convite_id === conviteId
            ? { ...s, podeReenviarConvite: true }
            : s
        );
      }, Math.min(CONVITE_REENVIO_MS, remainingMs));
      outgoingTimeoutRef.current = setTimeout(() => {
        setState((s) =>
          s.conviteEnviado?.convite_id === conviteId
            ? { ...s, conviteEnviado: null, podeReenviarConvite: false }
            : s
        );
        outgoingRemainingMsRef.current = null;
        outgoingStartedAtRef.current = null;
      }, remainingMs);
    },
    [clearOutgoingTimer]
  );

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

    if (
      outgoingStartedAtRef.current != null &&
      outgoingRemainingMsRef.current != null
    ) {
      const elapsedOut = Date.now() - outgoingStartedAtRef.current;
      outgoingRemainingMsRef.current = Math.max(
        0,
        outgoingRemainingMsRef.current - elapsedOut
      );
    }
    outgoingStartedAtRef.current = null;
    clearOutgoingTimer();
  }, [clearIncomingTimer, clearOutgoingTimer]);

  const resumeConviteExpiry = useCallback(() => {
    if (pauseCountRef.current === 0) return;
    pauseCountRef.current -= 1;
    if (pauseCountRef.current > 0) return;

    const convite = conviteAtivoRef.current;
    const remaining = remainingMsRef.current;
    if (convite && remaining != null) {
      if (remaining <= 0) {
        clearIncomingExpiry();
        setState((s) => ({ ...s, conviteAtivo: null }));
      } else {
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
      }
    }

    const enviado = conviteEnviadoRef.current;
    const outRemaining = outgoingRemainingMsRef.current;
    if (enviado && outRemaining != null) {
      if (outRemaining <= 0) {
        clearOutgoingExpiry();
        setState((s) => ({
          ...s,
          conviteEnviado: null,
          podeReenviarConvite: false,
        }));
      } else {
        const atualizado: ConvitePayload = {
          ...enviado,
          expira_em: Date.now() + outRemaining,
        };
        conviteEnviadoRef.current = atualizado;
        setState((s) =>
          s.conviteEnviado?.convite_id === atualizado.convite_id
            ? { ...s, conviteEnviado: atualizado }
            : s
        );
        armOutgoingExpiry(atualizado.convite_id, outRemaining);
      }
    }
  }, [
    armIncomingExpiry,
    armOutgoingExpiry,
    clearIncomingExpiry,
    clearOutgoingExpiry,
  ]);

  const limparConvite = useCallback(() => {
    clearIncomingExpiry();
    clearOutgoingExpiry();
    pauseCountRef.current = 0;
    setState((s) => ({
      ...s,
      conviteAtivo: null,
      conviteEnviado: null,
      conviteRecusado: false,
      conviteRecusadoNome: null,
      podeReenviarConvite: false,
    }));
  }, [clearIncomingExpiry, clearOutgoingExpiry]);

  /** Remonta o canal Realtime do lobby (corrige “travou e não manda convite”). */
  const reconectarLobby = useCallback(() => {
    clearIncomingExpiry();
    clearOutgoingExpiry();
    pauseCountRef.current = 0;
    conviteAtivoRef.current = null;
    conviteEnviadoRef.current = null;
    conectadoRef.current = false;
    setState((s) => ({
      ...s,
      conviteAtivo: null,
      conviteEnviado: null,
      conviteRecusado: false,
      conviteRecusadoNome: null,
      podeReenviarConvite: false,
      conectado: false,
    }));
    setReconnectNonce((n) => n + 1);
  }, [clearIncomingExpiry, clearOutgoingExpiry]);

  const limparSala = useCallback(() => {
    setState((s) => ({ ...s, salaAtiva: null }));
  }, []);

  const enviarConvite = useCallback(
    async (
      amigoId: string,
      amigoNome: string,
      trilhaSlug: TrilhaDueloSlug,
      trilhaNome: string,
      dificuldade: DueloNivelFiltro,
      opts?: { revanche?: boolean; apostaPa?: number }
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

      // Novo envio: cancela o anterior (libera oponente + evita estado fantasma).
      const anterior = conviteEnviadoRef.current;
      if (anterior) {
        clearOutgoingExpiry();
        void supabase.rpc("cancelar_convite_duelo", {
          p_convite_id: anterior.convite_id,
        });
        void supabase.rpc("resolver_notificacao_desafio", {
          p_convite_id: anterior.convite_id,
        });
        conviteEnviadoRef.current = null;
      }

      const convite: ConvitePayload = {
        convite_id: crypto.randomUUID(),
        de_id: uid,
        de_nome: userNameRef.current,
        para_id: amigoId,
        para_nome: amigoNome,
        trilha_slug: trilhaSlug,
        trilha_nome: trilhaNome,
        dificuldade,
        expira_em: Date.now() + CONVITE_TTL_MS,
        revanche: opts?.revanche === true,
        aposta_pa: Math.max(0, Math.floor(opts?.apostaPa ?? 0)),
      };

      const { error: regError } = await supabase.rpc("registrar_convite_duelo", {
        p_convite_id: convite.convite_id,
        p_para_id: amigoId,
        p_trilha_slug: trilhaSlug,
        p_trilha_nome: trilhaNome,
        p_dificuldade: dificuldadeRpcParam(dificuldade),
        p_revanche: opts?.revanche === true,
        p_ttl_ms: CONVITE_TTL_MS,
        p_aposta_pa: convite.aposta_pa,
      });
      if (regError) {
        return {
          success: false,
          error: regError.message || "Não foi possível registrar o convite.",
        };
      }

      setState((s) => ({
        ...s,
        conviteEnviado: convite,
        conviteRecusado: false,
        conviteRecusadoNome: null,
        podeReenviarConvite: false,
      }));

      void supabase.rpc("notificar_desafio_duelo", {
        p_para_id: amigoId,
        p_de_nome: userNameRef.current,
        p_trilha_nome: trilhaNome,
        p_convite_id: convite.convite_id,
        p_revanche: opts?.revanche === true,
        p_aposta_pa: convite.aposta_pa,
      });

      armOutgoingExpiry(convite.convite_id, CONVITE_TTL_MS);

      return { success: true, convite };
    },
    [armOutgoingExpiry, clearOutgoingExpiry, supabase]
  );

  const cancelarConviteEnviado = useCallback(async () => {
    const enviado = conviteEnviadoRef.current;
    if (!enviado) return;

    clearOutgoingExpiry();

    void supabase.rpc("cancelar_convite_duelo", {
      p_convite_id: enviado.convite_id,
    });
    void supabase.rpc("resolver_notificacao_desafio", {
      p_convite_id: enviado.convite_id,
    });

    conviteEnviadoRef.current = null;
    setState((s) =>
      s.conviteEnviado?.convite_id === enviado.convite_id
        ? { ...s, conviteEnviado: null, podeReenviarConvite: false }
        : s
    );
  }, [clearOutgoingExpiry, supabase]);

  const aceitarConvite = useCallback(async () => {
    const convite = conviteAtivoRef.current;
    const uid = userIdRef.current;
    const nome = userNameRef.current;
    if (!convite || !uid) {
      return { success: false as const, error: "Convite não está mais disponível." };
    }

    clearIncomingExpiry();

    const { data: conviteRow } = await supabase
      .from("duelo_convites")
      .select("aposta_pa, status")
      .eq("id", convite.convite_id)
      .maybeSingle();
    const aposta = Math.max(
      0,
      Math.floor(conviteRow?.aposta_pa ?? convite.aposta_pa ?? 0)
    );
    if (aposta !== (convite.aposta_pa ?? 0)) {
      const atualizado = { ...convite, aposta_pa: aposta };
      conviteAtivoRef.current = atualizado;
      setState((s) =>
        s.conviteAtivo?.convite_id === convite.convite_id
          ? { ...s, conviteAtivo: atualizado }
          : s
      );
    }

    if (aposta > 0) {
      const { data: saldoRaw } = await supabase.rpc("obter_duelo_aposta_saldo", {
        p_oponente_id: convite.de_id,
      });
      const aviso = avisoApostaInsuficiente(
        aposta,
        parseDueloApostaSaldo(saldoRaw),
        "aceitar"
      );
      if (aviso) {
        const restante = Math.max(0, convite.expira_em - Date.now());
        if (restante > 0) armIncomingExpiry(convite.convite_id, restante);
        return { success: false as const, error: aviso };
      }
    }

    const { data, error } = await supabase.rpc("criar_duelo", {
      p_desafiante_id: convite.de_id,
      p_trilha_slug: convite.trilha_slug,
      p_dificuldade: dificuldadeRpcParam(convite.dificuldade),
      p_convite_id: convite.convite_id,
    });

    if (error || !data) {
      const msg = mensagemRpc(error, "Não foi possível iniciar o duelo.");
      if (/outro duelo|em andamento/i.test(msg)) {
        const { data: pendente } = await supabase.rpc("obter_duelo_pendente");
        const p = pendente as {
          sala_id?: string;
          trilha_slug?: TrilhaDueloSlug;
          desafiante_id?: string;
          desafiado_id?: string;
          oponente_nome?: string;
          aposta_pa?: number;
        } | null;
        if (p?.sala_id && p.desafiante_id && p.desafiado_id && p.trilha_slug) {
          const aceito: DueloAceitoPayload = {
            sala_id: p.sala_id,
            trilha_slug: p.trilha_slug,
            trilha_nome: convite.trilha_nome,
            desafiante_id: p.desafiante_id,
            desafiado_id: p.desafiado_id,
            desafiante_nome: convite.de_nome,
            desafiado_nome: p.oponente_nome || nome,
            aposta_pa: Math.max(0, p.aposta_pa ?? 0),
          };
          conviteAtivoRef.current = null;
          setState((s) => ({ ...s, conviteAtivo: null, salaAtiva: aceito }));
          onDueloIniciadoRef.current?.(aceito);
          return { success: true, sala: aceito };
        }
      }
      const restante = Math.max(0, convite.expira_em - Date.now());
      if (restante > 0) {
        conviteAtivoRef.current = convite;
        setState((s) => ({ ...s, conviteAtivo: convite }));
        armIncomingExpiry(convite.convite_id, restante);
      }
      return {
        success: false as const,
        error: msg,
      };
    }

    const payload = data as {
      sala_id: string;
      trilha_slug: TrilhaDueloSlug;
      desafiante_id: string;
      desafiado_id: string;
      aposta_pa?: number | null;
    };

    const aceito: DueloAceitoPayload = {
      sala_id: payload.sala_id,
      trilha_slug: payload.trilha_slug,
      trilha_nome: convite.trilha_nome,
      desafiante_id: payload.desafiante_id,
      desafiado_id: payload.desafiado_id,
      desafiante_nome: convite.de_nome,
      desafiado_nome: nome,
      aposta_pa: Math.max(0, payload.aposta_pa ?? aposta),
    };

    conviteAtivoRef.current = null;
    setState((s) => ({ ...s, conviteAtivo: null, salaAtiva: aceito }));
    void supabase.rpc("resolver_notificacao_desafio", {
      p_convite_id: convite.convite_id,
    });
    onDueloIniciadoRef.current?.(aceito);

    return { success: true, sala: aceito };
  }, [supabase, clearIncomingExpiry, armIncomingExpiry]);

  const recusarConvite = useCallback(() => {
    const convite = conviteAtivoRef.current;
    if (!convite) return;

    clearIncomingExpiry();

    void supabase.rpc("recusar_convite_duelo", {
      p_convite_id: convite.convite_id,
    });
    void supabase.rpc("resolver_notificacao_desafio", {
      p_convite_id: convite.convite_id,
    });

    conviteAtivoRef.current = null;
    setState((s) => ({ ...s, conviteAtivo: null }));
  }, [clearIncomingExpiry, supabase]);

  useEffect(() => {
    if (!userId) return;

    type ConviteRow = {
      id: string;
      de_id: string;
      para_id: string;
      trilha_slug: string;
      trilha_nome: string | null;
      dificuldade: string | null;
      revanche: boolean;
      status: "pendente" | "aceito" | "recusado" | "cancelado" | "expirado";
      sala_id: string | null;
      expira_em: string;
      aposta_pa?: number | null;
    };

    const normalizarDificuldade = (
      value: string | null
    ): DueloNivelFiltro =>
      value === "basico" ||
      value === "intermediario" ||
      value === "avancado"
        ? value
        : "aleatorio";

    const receberConvite = async (row: ConviteRow) => {
      if (row.para_id !== userIdRef.current) return;

      if (row.status !== "pendente") {
        if (conviteAtivoRef.current?.convite_id === row.id) {
          clearIncomingExpiry();
          conviteAtivoRef.current = null;
          setState((s) => ({ ...s, conviteAtivo: null }));
        }
        return;
      }

      const restante = new Date(row.expira_em).getTime() - Date.now();
      if (restante <= 0) return;

      const [{ data: desafiante }, { data: extra }] = await Promise.all([
        supabase
          .from("profiles")
          .select("display_name, username")
          .eq("id", row.de_id)
          .maybeSingle(),
        supabase
          .from("duelo_convites")
          .select("aposta_pa")
          .eq("id", row.id)
          .maybeSingle(),
      ]);

      const convite: ConvitePayload = {
        convite_id: row.id,
        de_id: row.de_id,
        de_nome:
          desafiante?.display_name || desafiante?.username || "Um amigo",
        para_id: row.para_id,
        para_nome: userNameRef.current,
        trilha_slug: row.trilha_slug as TrilhaDueloSlug,
        trilha_nome: row.trilha_nome || row.trilha_slug,
        dificuldade: normalizarDificuldade(row.dificuldade),
        expira_em: new Date(row.expira_em).getTime(),
        revanche: row.revanche,
        aposta_pa: Math.max(0, extra?.aposta_pa ?? row.aposta_pa ?? 0),
      };

      clearIncomingExpiry();
      conviteAtivoRef.current = convite;
      setState((s) => ({ ...s, conviteAtivo: convite }));
      armIncomingExpiry(convite.convite_id, restante);
    };

    const atualizarConviteEnviado = (row: ConviteRow) => {
      const enviado = conviteEnviadoRef.current;
      if (row.de_id !== userIdRef.current || enviado?.convite_id !== row.id) {
        return;
      }

      if (row.status === "aceito" && row.sala_id) {
        const aceito: DueloAceitoPayload = {
          sala_id: row.sala_id,
          trilha_slug: enviado.trilha_slug,
          trilha_nome: enviado.trilha_nome || enviado.trilha_slug,
          desafiante_id: row.de_id,
          desafiado_id: row.para_id,
          desafiante_nome: userNameRef.current,
          desafiado_nome: enviado.para_nome || "Oponente",
          aposta_pa: enviado.aposta_pa ?? 0,
        };
        clearOutgoingExpiry();
        setState((s) => ({
          ...s,
          conviteEnviado: null,
          salaAtiva: aceito,
          podeReenviarConvite: false,
        }));
        onDueloIniciadoRef.current?.(aceito);
        return;
      }

      if (row.status === "recusado") {
        clearOutgoingExpiry();
        setState((s) => ({
          ...s,
          conviteEnviado: null,
          conviteRecusado: true,
          conviteRecusadoNome: enviado.para_nome || "O amigo",
          podeReenviarConvite: false,
        }));
      } else if (row.status === "cancelado" || row.status === "expirado") {
        clearOutgoingExpiry();
        setState((s) => ({
          ...s,
          conviteEnviado: null,
          podeReenviarConvite: false,
        }));
      }
    };

    const channel = supabase.channel(`duelo_convites:${userId}`);
    channelRef.current = channel;

    channel
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "duelo_convites",
          filter: `para_id=eq.${userId}`,
        },
        ({ new: next }) => void receberConvite(next as ConviteRow)
      )
      .on(
        "postgres_changes",
        {
          event: "UPDATE",
          schema: "public",
          table: "duelo_convites",
          filter: `de_id=eq.${userId}`,
        },
        ({ new: next }) => atualizarConviteEnviado(next as ConviteRow)
      )
      .subscribe((status) => {
        const ok = status === "SUBSCRIBED";
        conectadoRef.current = ok;
        setState((s) => ({ ...s, conectado: ok }));
      });

    void supabase
      .from("duelo_convites")
      .select("*")
      .eq("para_id", userId)
      .eq("status", "pendente")
      .gt("expira_em", new Date().toISOString())
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle()
      .then(({ data }) => {
        if (data) void receberConvite(data as ConviteRow);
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
      clearOutgoingExpiry();
      conectadoRef.current = false;
      pauseCountRef.current = 0;
      supabase.removeChannel(channel);
      channelRef.current = null;
    };
  }, [
    userId,
    reconnectNonce,
    supabase,
    clearOutgoingExpiry,
    clearIncomingExpiry,
    armIncomingExpiry,
    pauseConviteExpiry,
    resumeConviteExpiry,
  ]);

  return {
    ...state,
    enviarConvite,
    cancelarConviteEnviado,
    aceitarConvite,
    recusarConvite,
    limparConvite,
    limparSala,
    reconectarLobby,
    pauseConviteExpiry,
    resumeConviteExpiry,
  };
}
