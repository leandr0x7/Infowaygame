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
let cachedAt = 0;
const AREAS_CACHE_TTL_MS = 60_000;
const listeners = new Set<() => void>();

function notify() {
  for (const fn of listeners) fn();
}

/** Força nova leitura no próximo load (ex.: após mudança no painel). */
export function invalidateAreasAppCache() {
  cachedAreas = null;
  cachedAt = 0;
  inflight = null;
  notify();
}

async function loadAreas(force = false): Promise<void> {
  if (!force && cachedAreas && Date.now() - cachedAt < AREAS_CACHE_TTL_MS) {
    return;
  }
  if (inflight) return inflight;
  inflight = (async () => {
    try {
      const supabase = createClient();
      const rows = await listarAreasApp(supabase);
      cachedAreas = rows;
      cachedMap = mapaBloqueio(rows);
      cachedAt = Date.now();
      notify();
    } catch (err) {
      if (process.env.NODE_ENV === "development") {
        console.error("[areas_app] listar_areas_app_usuario:", err);
      }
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
    return () => {
      listeners.delete(onChange);
    };
  }, []);

  useEffect(() => {
    void loadAreas().finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    const onVisible = () => {
      if (document.visibilityState === "visible") {
        void loadAreas();
      }
    };
    document.addEventListener("visibilitychange", onVisible);
    return () => document.removeEventListener("visibilitychange", onVisible);
  }, []);

  useEffect(() => {
    const supabase = createClient();
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(() => {
      invalidateAreasAppCache();
      void loadAreas(true);
    });
    return () => subscription.unsubscribe();
  }, []);

  const reload = useCallback(async () => {
    invalidateAreasAppCache();
    await loadAreas(true);
  }, []);

  return {
    areas: cachedAreas ?? [],
    map: cachedMap,
    loading,
    reload,
  };
}

export function useAreaBloqueada(chave: AreaAppChave): boolean {
  const { map, loading } = useAreasApp();
  if (loading && cachedAreas === null) {
    return DEFAULT_AREA_BLOQUEADA[chave];
  }
  return map[chave] ?? DEFAULT_AREA_BLOQUEADA[chave];
}
