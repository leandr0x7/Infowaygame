"use client";

import { useCallback, useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import {
  listarEmblemasMarcoAtivosNome,
  type EmblemaMarcoAtivoNome,
} from "@/lib/data/emblemas-marco";

/** Mapa profile_id → emblema ativo ao lado do nome (poucos titulares). */
export function useEmblemasMarcoAtivos(enabled = true) {
  const [byProfile, setByProfile] = useState<
    Record<string, EmblemaMarcoAtivoNome>
  >({});

  const refetch = useCallback(async () => {
    if (!enabled) return;
    try {
      const supabase = createClient();
      const rows = await listarEmblemasMarcoAtivosNome(supabase);
      const map: Record<string, EmblemaMarcoAtivoNome> = {};
      for (const r of rows) map[r.profile_id] = r;
      setByProfile(map);
    } catch {
      /* silencioso — ranking/chat seguem sem tag */
    }
  }, [enabled]);

  useEffect(() => {
    void refetch();
  }, [refetch]);

  return { byProfile, refetch };
}
