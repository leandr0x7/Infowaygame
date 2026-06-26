"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";

/** Aguarda a sessão Supabase antes de chamar RPCs que usam auth.uid(). */
export function useAuthUser() {
  const [userId, setUserId] = useState<string | undefined>();
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const supabase = createClient();
    let cancelled = false;

    async function sync() {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (cancelled) return;
      setUserId(user?.id);
      setReady(true);
    }

    void sync();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      if (cancelled) return;
      setUserId(session?.user?.id);
      setReady(true);
    });

    return () => {
      cancelled = true;
      subscription.unsubscribe();
    };
  }, []);

  return { userId, ready, isAuthenticated: !!userId };
}
