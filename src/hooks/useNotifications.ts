"use client";

import { useCallback, useEffect, useState } from "react";
import type { RealtimeChannel } from "@supabase/supabase-js";
import { createClient } from "@/lib/supabase/client";
import type { Notificacao } from "@/types/database";
import { isNotificacaoImportante } from "@/lib/notifications/importance";

type Store = {
  items: Notificacao[];
  loading: boolean;
  userId: string | null;
};

let store: Store = { items: [], loading: true, userId: null };
const listeners = new Set<() => void>();
let booted = false;
let channel: RealtimeChannel | null = null;

function emit() {
  for (const fn of listeners) fn();
}

function setStore(next: Partial<Store>) {
  store = { ...store, ...next };
  emit();
}

async function fetchItems() {
  const supabase = createClient();
  const { data } = await supabase
    .from("notificacoes")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(40);
  if (data) setStore({ items: data as Notificacao[], loading: false });
  else setStore({ loading: false });
}

function bootNotifications() {
  if (booted) return;
  booted = true;

  void (async () => {
    const supabase = createClient();
    const { data } = await supabase.auth.getUser();
    const uid = data.user?.id ?? null;
    setStore({ userId: uid });
    await fetchItems();
    if (!uid) return;

    if (channel) {
      supabase.removeChannel(channel);
      channel = null;
    }

    channel = supabase
      .channel(`notificacoes-changes-${uid}`)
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
  })();
}

export function useNotifications(options?: { enabled?: boolean }) {
  const enabled = options?.enabled ?? true;
  const [, bump] = useState(0);

  useEffect(() => {
    const onChange = () => bump((n) => n + 1);
    listeners.add(onChange);
    return () => {
      listeners.delete(onChange);
    };
  }, []);

  useEffect(() => {
    if (enabled) bootNotifications();
  }, [enabled]);

  const supabase = createClient();

  const marcarLida = useCallback(
    async (id: string) => {
      setStore({
        items: store.items.map((n) =>
          n.id === id ? { ...n, lida: true } : n
        ),
      });
      await supabase.rpc("marcar_notificacao_lida", { p_id: id });
    },
    [supabase]
  );

  const marcarTodasLidas = useCallback(async () => {
    setStore({
      items: store.items.map((n) => ({ ...n, lida: true })),
    });
    await supabase.rpc("marcar_todas_notificacoes_lidas");
  }, [supabase]);

  const removerItem = useCallback((id: string) => {
    setStore({ items: store.items.filter((n) => n.id !== id) });
  }, []);

  const excluirNotificacao = useCallback(
    async (id: string) => {
      setStore({ items: store.items.filter((n) => n.id !== id) });
      await supabase.rpc("excluir_notificacao", { p_id: id });
    },
    [supabase]
  );

  const resolverDesafioDuelo = useCallback(
    async (conviteId: string) => {
      setStore({
        items: store.items.filter(
          (n) =>
            n.tipo !== "desafio_duelo" || n.data?.convite_id !== conviteId
        ),
      });
      await supabase.rpc("resolver_notificacao_desafio", {
        p_convite_id: conviteId,
      });
    },
    [supabase]
  );

  const unread = store.items.filter(
    (n) => !n.lida && isNotificacaoImportante(n.tipo)
  ).length;
  const anyUnread = store.items.some((n) => !n.lida);

  return {
    items: store.items,
    loading: store.loading,
    unread,
    anyUnread,
    userId: store.userId,
    marcarLida,
    marcarTodasLidas,
    removerItem,
    excluirNotificacao,
    resolverDesafioDuelo,
    refetch: fetchItems,
  };
}
