"use client";

import { useCallback, useEffect, useRef } from "react";
import type { RealtimeChannel } from "@supabase/supabase-js";
import { createClient } from "@/lib/supabase/client";
import type { DueloResultData } from "@/types/arena-duelo";

interface DueloStatusPayload {
  finalizado?: boolean;
  aguardando?: boolean;
  vencedor_id?: string | null;
  empate?: boolean;
  meus_pontos?: number;
  oponente_pontos?: number;
  acertos?: number;
  total?: number;
  sou_vencedor?: boolean;
  aposta_pa?: number;
  aposta_delta?: number;
  oponente_abandonou?: boolean;
}

function toResult(
  data: DueloStatusPayload & { cancelado?: boolean },
  oponenteNome: string
): DueloResultData {
  if (data.cancelado) {
    return {
      vencedor_id: null,
      empate: true,
      meus_pontos: data.meus_pontos ?? 0,
      oponente_pontos: data.oponente_pontos ?? 0,
      acertos: data.acertos ?? 0,
      total: data.total ?? 0,
      sou_vencedor: false,
      oponente_nome: oponenteNome,
      cancelado: true,
      aposta_pa: data.aposta_pa ?? 0,
      aposta_delta: 0,
      oponente_abandonou: data.oponente_abandonou ?? false,
    };
  }
  return {
    vencedor_id: data.vencedor_id ?? null,
    empate: data.empate ?? data.vencedor_id === null,
    meus_pontos: data.meus_pontos ?? 0,
    oponente_pontos: data.oponente_pontos ?? 0,
    acertos: data.acertos ?? 0,
    total: data.total ?? 0,
    sou_vencedor: data.sou_vencedor ?? false,
    oponente_nome: oponenteNome,
    aposta_pa: data.aposta_pa ?? 0,
    aposta_delta: data.aposta_delta ?? 0,
    oponente_abandonou: data.oponente_abandonou ?? false,
  };
}

export function useDueloWait(
  salaId: string | null,
  oponenteNome: string,
  aguardando: boolean,
  onResult: (result: DueloResultData) => void
) {
  const supabase = createClient();
  const channelRef = useRef<RealtimeChannel | null>(null);
  const onResultRef = useRef(onResult);

  useEffect(() => {
    onResultRef.current = onResult;
  }, [onResult]);

  const fetchResult = useCallback(async () => {
    if (!salaId) return;

    const { data, error } = await supabase.rpc("finalizar_duelo", {
      p_sala_id: salaId,
    });

    if (error || !data) return;

    const payload = data as DueloStatusPayload & {
      aguardando?: boolean;
      cancelado?: boolean;
    };
    if (payload.aguardando) return;

    onResultRef.current(toResult(payload, oponenteNome));
  }, [salaId, oponenteNome, supabase]);

  useEffect(() => {
    if (!salaId || !aguardando) return;

    let cancelled = false;

    const poll = setInterval(() => {
      void fetchResult();
    }, 2000);

    if (channelRef.current) {
      supabase.removeChannel(channelRef.current);
      channelRef.current = null;
    }

    const channel = supabase
      .channel(`duelo_${salaId}_${Date.now()}`)
      .on(
        "postgres_changes",
        {
          event: "UPDATE",
          schema: "public",
          table: "duelo_salas",
          filter: `id=eq.${salaId}`,
        },
        () => {
          void fetchResult();
        }
      )
      .subscribe();

    if (cancelled) {
      supabase.removeChannel(channel);
    } else {
      channelRef.current = channel;
    }

    return () => {
      cancelled = true;
      clearInterval(poll);
      if (channelRef.current) {
        supabase.removeChannel(channelRef.current);
        channelRef.current = null;
      }
    };
  }, [salaId, aguardando, supabase, fetchResult]);
}
