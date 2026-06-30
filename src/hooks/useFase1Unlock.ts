"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { fetchFase1Concluida } from "@/lib/data/fase1-unlock";

export function useFase1Unlock() {
  const [unlocked, setUnlocked] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    const supabase = createClient();

    async function load() {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) {
        if (!cancelled) {
          setUnlocked(false);
          setLoading(false);
        }
        return;
      }

      try {
        const ok = await fetchFase1Concluida(supabase, user.id);
        if (!cancelled) {
          setUnlocked(ok);
          setLoading(false);
        }
      } catch {
        if (!cancelled) {
          setUnlocked(false);
          setLoading(false);
        }
      }
    }

    void load();

    return () => {
      cancelled = true;
    };
  }, []);

  return { unlocked, loading };
}
