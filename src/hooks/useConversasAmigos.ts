"use client";

import { useCallback, useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";

export interface ConversaAmigo {
  friend_id: string;
  username: string;
  display_name: string;
  avatar_url: string | null;
  last_message: string;
  last_at: string;
  sent_by_me: boolean;
  unread_count: number;
}

export function useConversasAmigos() {
  const supabase = createClient();
  const [conversas, setConversas] = useState<ConversaAmigo[]>([]);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(
    async (opts?: { silent?: boolean }) => {
      if (!opts?.silent) setLoading(true);
      const { data, error } = await supabase.rpc("listar_conversas_amigos");
      if (error) {
        setConversas([]);
      } else {
        const payload = data as { conversas?: ConversaAmigo[] } | null;
        setConversas(payload?.conversas ?? []);
      }
      setLoading(false);
    },
    [supabase]
  );

  useEffect(() => {
    void refresh();
  }, [refresh]);

  useEffect(() => {
    const channel = supabase
      .channel("conversas-amigos-inbox")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "mensagens_amigos" },
        () => {
          void refresh({ silent: true });
        }
      )
      .subscribe();

    return () => {
      void supabase.removeChannel(channel);
    };
  }, [supabase, refresh]);

  return { conversas, loading, refresh };
}
