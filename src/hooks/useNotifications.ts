"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { RealtimeChannel } from "@supabase/supabase-js";
import { createClient } from "@/lib/supabase/client";
import type { Notificacao } from "@/types/database";
import { isNotificacaoImportante } from "@/lib/notifications/importance";

export function useNotifications() {
  const [items, setItems] = useState<Notificacao[]>([]);
  const [loading, setLoading] = useState(true);
  const [userId, setUserId] = useState<string | null>(null);
  const channelRef = useRef<RealtimeChannel | null>(null);
  const supabase = createClient();

  const fetchItems = useCallback(async () => {
    const { data } = await supabase
      .from("notificacoes")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(80);
    if (data) setItems(data as Notificacao[]);
    setLoading(false);
  }, [supabase]);

  useEffect(() => {
    let cancelled = false;

    async function setup() {
      const { data } = await supabase.auth.getUser();
      if (cancelled) return;

      const uid = data.user?.id ?? null;
      setUserId(uid);
      await fetchItems();
      if (cancelled || !uid) return;

      if (channelRef.current) {
        supabase.removeChannel(channelRef.current);
        channelRef.current = null;
      }

      const channel = supabase
        .channel(`notificacoes-changes-${uid}-${Date.now()}`)
        .on(
          "postgres_changes",
          {
            event: "*",
            schema: "public",
            table: "notificacoes",
            filter: `profile_id=eq.${uid}`,
          },
          () => {
            void fetchItems();
          }
        )
        .subscribe();

      if (cancelled) {
        supabase.removeChannel(channel);
        return;
      }

      channelRef.current = channel;
    }

    void setup();

    return () => {
      cancelled = true;
      if (channelRef.current) {
        supabase.removeChannel(channelRef.current);
        channelRef.current = null;
      }
    };
  }, [supabase, fetchItems]);

  const unread = items.filter(
    (n) => !n.lida && isNotificacaoImportante(n.tipo)
  ).length;
  const anyUnread = items.some((n) => !n.lida);

  const marcarLida = useCallback(
    async (id: string) => {
      setItems((prev) =>
        prev.map((n) => (n.id === id ? { ...n, lida: true } : n))
      );
      await supabase.rpc("marcar_notificacao_lida", { p_id: id });
    },
    [supabase]
  );

  const marcarTodasLidas = useCallback(async () => {
    setItems((prev) => prev.map((n) => ({ ...n, lida: true })));
    await supabase.rpc("marcar_todas_notificacoes_lidas");
  }, [supabase]);

  const removerItem = useCallback((id: string) => {
    setItems((prev) => prev.filter((n) => n.id !== id));
  }, []);

  const excluirNotificacao = useCallback(
    async (id: string) => {
      setItems((prev) => prev.filter((n) => n.id !== id));
      await supabase.rpc("excluir_notificacao", { p_id: id });
    },
    [supabase]
  );

  const resolverDesafioDuelo = useCallback(
    async (conviteId: string) => {
      setItems((prev) =>
        prev.filter(
          (n) =>
            n.tipo !== "desafio_duelo" ||
            n.data?.convite_id !== conviteId
        )
      );
      await supabase.rpc("resolver_notificacao_desafio", {
        p_convite_id: conviteId,
      });
    },
    [supabase]
  );

  return {
    items,
    loading,
    unread,
    anyUnread,
    userId,
    marcarLida,
    marcarTodasLidas,
    removerItem,
    excluirNotificacao,
    resolverDesafioDuelo,
    refetch: fetchItems,
  };
}
