"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import type { Notificacao } from "@/types/database";

export function useNotifications() {
  const [items, setItems] = useState<Notificacao[]>([]);
  const [loading, setLoading] = useState(true);
  const [userId, setUserId] = useState<string | null>(null);
  const channelIdRef = useRef(
    typeof crypto !== "undefined" ? crypto.randomUUID() : String(Date.now())
  );
  const supabase = createClient();

  const fetchItems = useCallback(async () => {
    const { data } = await supabase
      .from("notificacoes")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(40);
    if (data) setItems(data as Notificacao[]);
    setLoading(false);
  }, [supabase]);

  useEffect(() => {
    let channel: ReturnType<typeof supabase.channel> | null = null;

    supabase.auth.getUser().then(({ data }) => {
      const uid = data.user?.id ?? null;
      setUserId(uid);
      fetchItems();

      if (uid) {
        channel = supabase
          .channel(`notificacoes-changes-${uid}-${channelIdRef.current}`)
          .on(
            "postgres_changes",
            {
              event: "*",
              schema: "public",
              table: "notificacoes",
              filter: `profile_id=eq.${uid}`,
            },
            () => fetchItems()
          )
          .subscribe();
      }
    });

    return () => {
      if (channel) supabase.removeChannel(channel);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const unread = items.filter((n) => !n.lida).length;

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

  return { items, loading, unread, userId, marcarLida, marcarTodasLidas, refetch: fetchItems };
}
