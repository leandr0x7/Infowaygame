"use client";

import { useCallback, useEffect, useRef } from "react";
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
}

function toResult(
  data: DueloStatusPayload,
  oponenteNome: string
): DueloResultData {
  return {
    vencedor_id: data.vencedor_id ?? null,
    empate: data.empate ?? data.vencedor_id === null,
    meus_pontos: data.meus_pontos ?? 0,
    oponente_pontos: data.oponente_pontos ?? 0,
    acertos: data.acertos ?? 0,
    total: data.total ?? 0,
    sou_vencedor: data.sou_vencedor ?? false,
    oponente_nome: oponenteNome,
  };
}

export function useDueloWait(
  salaId: string | null,
  oponenteNome: string,
  aguardando: boolean,
  onResult: (result: DueloResultData) => void
) {
  const supabase = createClient();
  const onResultRef = useRef(onResult);
  onResultRef.current = onResult;

  const fetchResult = useCallback(async () => {
    if (!salaId) return;

    const { data, error } = await supabase.rpc("finalizar_duelo", {
      p_sala_id: salaId,
    });

    if (error || !data) return;

    const payload = data as DueloStatusPayload & { aguardando?: boolean };
    if (payload.aguardando) return;

    onResultRef.current(toResult(payload, oponenteNome));
  }, [salaId, oponenteNome, supabase]);

  useEffect(() => {
    if (!salaId || !aguardando) return;

    const poll = setInterval(() => {
      void fetchResult();
    }, 2000);

    const channel = supabase
      .channel(`duelo_${salaId}`)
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

    return () => {
      clearInterval(poll);
      supabase.removeChannel(channel);
    };
  }, [salaId, aguardando, supabase, fetchResult]);
}
