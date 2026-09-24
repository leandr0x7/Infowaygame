"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { normalizeCodigoAmigo } from "@/lib/validators/codigo-amigo";
import type { AmigoComRanking } from "@/types/arena-duelo";
import { PRESENCE_HEARTBEAT_MS } from "@/hooks/usePresenceHeartbeat";

export function useAmigos(options?: { enabled?: boolean }) {
  const enabled = options?.enabled ?? true;
  const supabase = createClient();
  const [amigos, setAmigos] = useState<AmigoComRanking[]>([]);
  const [pendentes, setPendentes] = useState<
    { id: string; display_name: string; username?: string; usuario_envio_id: string }[]
  >([]);
  const [loading, setLoading] = useState(enabled);
  const [erro, setErro] = useState("");

  const refresh = useCallback(async (opts?: { silent?: boolean }) => {
    if (!opts?.silent) setLoading(true);
    setErro("");

    const {
      data: { user },
    } = await supabase.auth.getUser();

    const [amigosRes, pendentesRes] = await Promise.all([
      supabase.rpc("listar_amigos"),
      user
        ? supabase
            .from("amizades")
            .select("id, usuario_envio_id, usuario_envio:profiles!usuario_envio_id(display_name, username)")
            .eq("status", "pendente")
            .eq("usuario_recebe_id", user.id)
        : Promise.resolve({ data: null, error: null }),
    ]);

    if (amigosRes.error) {
      setErro("Não foi possível carregar amigos.");
    } else {
      const payload = amigosRes.data as { amigos?: AmigoComRanking[] } | null;
      setAmigos(payload?.amigos ?? []);
    }

    if (!pendentesRes.error && pendentesRes.data) {
      setPendentes(
        pendentesRes.data.map((row) => {
          const raw = row.usuario_envio;
          const profile = Array.isArray(raw) ? raw[0] : raw;
          return {
            id: row.id as string,
            usuario_envio_id: row.usuario_envio_id as string,
            display_name: (profile as { display_name?: string } | null)?.display_name ?? "Aluno",
            username: (profile as { username?: string } | null)?.username,
          };
        })
      );
    }

    if (!opts?.silent) setLoading(false);
  }, [supabase]);

  useEffect(() => {
    if (!enabled) {
      setLoading(false);
      return;
    }
    void refresh();
  }, [enabled, refresh]);

  useEffect(() => {
    if (!enabled) return;
    const id = setInterval(() => {
      void refresh({ silent: true });
    }, PRESENCE_HEARTBEAT_MS);
    return () => clearInterval(id);
  }, [enabled, refresh]);

  const buscarPorCodigo = useCallback(
    async (codigo: string) => {
      const { data, error } = await supabase.rpc("buscar_perfil_por_codigo", {
        p_codigo: normalizeCodigoAmigo(codigo),
      });
      if (error) return { found: false as const, error: "Erro ao buscar código." };
      const payload = data as {
        found: boolean;
        id?: string;
        display_name?: string;
        error?: string;
      };
      if (!payload.found) {
        return { found: false as const, error: payload.error ?? "Código não encontrado." };
      }
      return {
        found: true as const,
        id: payload.id!,
        display_name: payload.display_name!,
      };
    },
    [supabase]
  );

  const solicitarAmizade = useCallback(
    async (codigo: string) => {
      setErro("");
      const { data, error } = await supabase.rpc("solicitar_amizade", {
        p_codigo: normalizeCodigoAmigo(codigo),
      });
      if (error) {
        setErro("Não foi possível enviar solicitação.");
        return { success: false, error: "Erro ao enviar solicitação." };
      }
      const payload = data as {
        success: boolean;
        error?: string;
        display_name?: string;
        status?: string;
      };
      if (!payload.success) {
        const msg = payload.error ?? "Não foi possível adicionar.";
        setErro(msg);
        return { success: false, error: msg };
      }
      await refresh();
      return { success: true, display_name: payload.display_name, status: payload.status };
    },
    [supabase, refresh]
  );

  const responderPedido = useCallback(
    async (amizadeId: string, aceitar: boolean) => {
      const { data, error } = await supabase.rpc("responder_amizade", {
        p_amizade_id: amizadeId,
        p_aceitar: aceitar,
      });
      if (error) return { success: false };
      const payload = data as { success: boolean };
      if (payload.success) await refresh();
      return payload;
    },
    [supabase, refresh]
  );

  const removerAmigo = useCallback(
    async (amigoId: string) => {
      setErro("");
      const { data, error } = await supabase.rpc("remover_amizade", {
        p_amigo_id: amigoId,
      });
      if (error) {
        setErro("Não foi possível remover o amigo.");
        return { success: false, error: "Não foi possível remover o amigo." };
      }
      const payload = data as { success: boolean; error?: string };
      if (!payload.success) {
        const msg = payload.error ?? "Não foi possível remover.";
        setErro(msg);
        return { success: false, error: msg };
      }
      await refresh();
      return { success: true };
    },
    [supabase, refresh]
  );

  return {
    amigos,
    pendentes,
    loading,
    erro,
    refresh,
    buscarPorCodigo,
    solicitarAmizade,
    responderPedido,
    removerAmigo,
    clearErro: () => setErro(""),
  };
}
