"use client";

import { useCallback, useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import {
  DEFAULT_AREA_BLOQUEADA,
  listarAreasApp,
  mapaBloqueio,
  type AreaApp,
  type AreaAppChave,
} from "@/lib/data/areas-app";

let cachedAreas: AreaApp[] | null = null;
let cachedMap: Record<AreaAppChave, boolean> = { ...DEFAULT_AREA_BLOQUEADA };
let inflight: Promise<void> | null = null;
const listeners = new Set<() => void>();

function notify() {
  for (const fn of listeners) fn();
}

async function loadAreas(): Promise<void> {
  if (inflight) return inflight;
  inflight = (async () => {
    try {
      const supabase = createClient();
      const rows = await listarAreasApp(supabase);
      cachedAreas = rows;
      cachedMap = mapaBloqueio(rows);
      notify();
    } catch {
      /* mantém fallback / cache */
    } finally {
      inflight = null;
    }
  })();
  return inflight;
}

export function useAreasApp() {
  const [, bump] = useState(0);
  const [loading, setLoading] = useState(!cachedAreas);

  useEffect(() => {
    const onChange = () => bump((n) => n + 1);
    listeners.add(onChange);
    void loadAreas().finally(() => setLoading(false));
    return () => {
      listeners.delete(onChange);
    };
  }, []);

  const reload = useCallback(async () => {
    await loadAreas();
  }, []);

  return {
    areas: cachedAreas ?? [],
    map: cachedMap,
    loading,
    reload,
  };
}

export function useAreaBloqueada(chave: AreaAppChave): boolean {
  const { map } = useAreasApp();
  return map[chave] ?? DEFAULT_AREA_BLOQUEADA[chave];
}
