"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import type {
  SalaCustomFormato,
  SalaCustomPayload,
  SalaCustomResultData,
} from "@/types/sala-custom";
import type { DueloNivelFiltro } from "@/types/arena-duelo";

function rpcErrorMessage(err: { message?: string } | null, fallback: string) {
  const raw = err?.message ?? "";
  if (!raw) return fallback;
  // PostgREST wraps: "..."
  const m = raw.match(/ERROR:\s*(.+?)(?:\n|$)/i) ?? raw.match(/exception:\s*(.+?)(?:\n|$)/i);
  return (m?.[1] ?? raw).replace(/^"|"$/g, "").trim() || fallback;
}

export function useSalaCustom() {
  const supabase = createClient();
  const [sala, setSala] = useState<SalaCustomPayload | null>(null);
  const [senhaVisivel, setSenhaVisivel] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [erro, setErro] = useState("");
  const channelRef = useRef<ReturnType<typeof supabase.channel> | null>(null);

  const clearErro = useCallback(() => setErro(""), []);

  const refresh = useCallback(
    async (salaId: string) => {
      const { data, error } = await supabase.rpc("obter_sala_custom", {
        p_sala_id: salaId,
      });
      if (error || !data) return null;
      const payload = data as SalaCustomPayload;
      setSala(payload);
      return payload;
    },
    [supabase]
  );

  const unsubscribe = useCallback(() => {
    if (channelRef.current) {
      void supabase.removeChannel(channelRef.current);
      channelRef.current = null;
    }
  }, [supabase]);

  const subscribe = useCallback(
    (salaId: string) => {
      unsubscribe();
      const channel = supabase
        .channel(`sala_custom:${salaId}`)
        .on(
          "postgres_changes",
          {
            event: "*",
            schema: "public",
            table: "sala_custom",
            filter: `id=eq.${salaId}`,
          },
          () => {
            void refresh(salaId);
          }
        )
        .on(
          "postgres_changes",
          {
            event: "*",
            schema: "public",
            table: "sala_custom_membros",
            filter: `sala_id=eq.${salaId}`,
          },
          () => {
            void refresh(salaId);
          }
        )
        .subscribe();
      channelRef.current = channel;
    },
    [supabase, refresh, unsubscribe]
  );

  useEffect(() => () => unsubscribe(), [unsubscribe]);

  const criar = useCallback(
    async (
      formato: SalaCustomFormato,
      trilhas: string[],
      senha: string,
      dificuldade: DueloNivelFiltro = "aleatorio",
      total = 8,
      tempoSeg: number | null = null
    ) => {
      setLoading(true);
      setErro("");
      const { data, error } = await supabase.rpc("criar_sala_custom", {
        p_formato: formato,
        p_trilha_slug: trilhas[0],
        p_trilhas: trilhas,
        p_senha: senha,
        p_dificuldade: dificuldade === "aleatorio" ? null : dificuldade,
        p_total: total,
        p_tempo_seg: tempoSeg,
      });
      setLoading(false);
      if (error || !data) {
        setErro(rpcErrorMessage(error, "Não foi possível criar a sala."));
        return null;
      }
      const payload = data as SalaCustomPayload;
      setSenhaVisivel(payload.senha ?? senha);
      setSala(payload);
      subscribe(payload.sala_id);
      return payload;
    },
    [supabase, subscribe]
  );

  const entrar = useCallback(
    async (codigo: string, senha: string) => {
      setLoading(true);
      setErro("");
      const { data, error } = await supabase.rpc("entrar_sala_custom", {
        p_codigo: codigo,
        p_senha: senha,
      });
      setLoading(false);
      if (error || !data) {
        setErro(rpcErrorMessage(error, "Não foi possível entrar na sala."));
        return null;
      }
      const payload = data as SalaCustomPayload;
      setSenhaVisivel(senha);
      setSala(payload);
      subscribe(payload.sala_id);
      return payload;
    },
    [supabase, subscribe]
  );

  const iniciar = useCallback(async () => {
    if (!sala) return null;
    setLoading(true);
    setErro("");
    const { data, error } = await supabase.rpc("iniciar_sala_custom", {
      p_sala_id: sala.sala_id,
    });
    setLoading(false);
    if (error || !data) {
      setErro(rpcErrorMessage(error, "Não foi possível iniciar a partida."));
      return null;
    }
    const payload = data as SalaCustomPayload;
    setSala(payload);
    return payload;
  }, [supabase, sala]);

  const sair = useCallback(async () => {
    if (!sala) return;
    setLoading(true);
    await supabase.rpc("sair_sala_custom", { p_sala_id: sala.sala_id });
    setLoading(false);
    unsubscribe();
    setSala(null);
    setSenhaVisivel(null);
  }, [supabase, sala, unsubscribe]);

  const cancelar = useCallback(async () => {
    if (!sala) return;
    setLoading(true);
    await supabase.rpc("cancelar_sala_custom", { p_sala_id: sala.sala_id });
    setLoading(false);
    unsubscribe();
    setSala(null);
    setSenhaVisivel(null);
  }, [supabase, sala, unsubscribe]);

  const trocarTime = useCallback(
    async (time: "A" | "B") => {
      if (!sala) return null;
      if (sala.meu_time === time) return sala;
      setLoading(true);
      setErro("");
      const { data, error } = await supabase.rpc("trocar_time_sala_custom", {
        p_sala_id: sala.sala_id,
        p_time: time,
      });
      setLoading(false);
      if (error || !data) {
        setErro(rpcErrorMessage(error, "Não foi possível trocar de time."));
        return null;
      }
      const payload = data as SalaCustomPayload;
      setSala(payload);
      return payload;
    },
    [supabase, sala]
  );

  const responder = useCallback(
    async (
      ordem: number,
      params: {
        p_alternativa_id: string | null;
        p_tempo_ms: number;
        p_resposta_json: Record<string, unknown>;
      }
    ) => {
      if (!sala) return null;
      const { data, error } = await supabase.rpc("responder_sala_custom", {
        p_sala_id: sala.sala_id,
        p_ordem: ordem,
        ...params,
      });
      if (error || !data) {
        setErro(rpcErrorMessage(error, "Erro ao salvar resposta."));
        return null;
      }
      return data as {
        correta: boolean;
        pontos: number;
        tempo_ms: number;
        timeout: boolean;
        explicacao: string | null;
      };
    },
    [supabase, sala]
  );

  const finalizar = useCallback(async (): Promise<
    | (SalaCustomResultData & { aguardando?: boolean; cancelado?: boolean })
    | null
  > => {
    if (!sala) return null;
    const { data, error } = await supabase.rpc("finalizar_sala_custom", {
      p_sala_id: sala.sala_id,
    });
    if (error || !data) {
      setErro(rpcErrorMessage(error, "Erro ao finalizar."));
      return null;
    }
    const raw = data as SalaCustomResultData & {
      aguardando?: boolean;
      cancelado?: boolean;
      ja_finalizado?: boolean;
      modo?: "ffa" | "times";
    };
    return {
      ...raw,
      formato: sala.formato,
      modo: raw.modo ?? (sala.formato === "ffa" ? "ffa" : "times"),
    };
  }, [supabase, sala]);

  const reset = useCallback(() => {
    unsubscribe();
    setSala(null);
    setSenhaVisivel(null);
    setErro("");
  }, [unsubscribe]);

  return {
    sala,
    senhaVisivel,
    loading,
    erro,
    clearErro,
    criar,
    entrar,
    iniciar,
    sair,
    cancelar,
    trocarTime,
    responder,
    finalizar,
    refresh,
    reset,
    setSala,
  };
}
