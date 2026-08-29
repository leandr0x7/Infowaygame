"use client";

import { useCallback, useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { obterMeuClan, type ObterMeuClan } from "@/lib/data/clans";

export function useClan() {
  const [data, setData] = useState<ObterMeuClan | null>(null);
  const [loading, setLoading] = useState(true);
  const [erro, setErro] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    const supabase = createClient();
    setLoading(true);
    try {
      const row = await obterMeuClan(supabase);
      setData(row);
      setErro(null);
    } catch (e) {
      setErro(e instanceof Error ? e.message : "Falha ao carregar clã");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  return { data, loading, erro, refresh, temClan: Boolean(data?.clan) };
}
