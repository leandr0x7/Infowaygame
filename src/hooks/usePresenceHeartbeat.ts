"use client";

import { useEffect } from "react";
import { createClient } from "@/lib/supabase/client";

/** Intervalo alinhado ao heartbeat de presença (1 min). */
export const PRESENCE_HEARTBEAT_MS = 60_000;

export function usePresenceHeartbeat() {
  useEffect(() => {
    const supabase = createClient();
    let intervalId: ReturnType<typeof setInterval> | null = null;

    async function ping() {
      if (document.visibilityState === "hidden") return;
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) return;
      void supabase.rpc("touch_last_seen");
    }

    function start() {
      void ping();
      if (intervalId) clearInterval(intervalId);
      intervalId = setInterval(() => void ping(), PRESENCE_HEARTBEAT_MS);
    }

    function stop() {
      if (intervalId) {
        clearInterval(intervalId);
        intervalId = null;
      }
    }

    function onVisibilityChange() {
      if (document.visibilityState === "visible") start();
      else stop();
    }

    start();
    document.addEventListener("visibilitychange", onVisibilityChange);

    return () => {
      stop();
      document.removeEventListener("visibilitychange", onVisibilityChange);
    };
  }, []);
}
