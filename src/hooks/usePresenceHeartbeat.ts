"use client";

import { useEffect } from "react";
import { createClient } from "@/lib/supabase/client";
import { scheduleIdle } from "@/lib/idle";

/** Heartbeat de presença — alinhado à janela online de 3 min no banco. */
export const PRESENCE_HEARTBEAT_MS = 30_000;

const ACTIVITY_DEBOUNCE_MS = 25_000;

export function usePresenceHeartbeat() {
  useEffect(() => {
    const supabase = createClient();
    let intervalId: ReturnType<typeof setInterval> | null = null;
    let lastActivityPing = 0;

    async function ping() {
      if (document.visibilityState === "hidden") return;
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) return;
      await supabase.rpc("touch_last_seen");
    }

    function activityPing() {
      const now = Date.now();
      if (now - lastActivityPing < ACTIVITY_DEBOUNCE_MS) return;
      lastActivityPing = now;
      void ping();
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
      if (document.visibilityState === "visible") {
        void ping();
        start();
      } else {
        stop();
      }
    }

    const activityEvents = ["pointerdown", "keydown", "touchstart", "scroll"] as const;
    const stopIdle = scheduleIdle(() => start(), 2000);
    document.addEventListener("visibilitychange", onVisibilityChange);
    for (const ev of activityEvents) {
      window.addEventListener(ev, activityPing, { passive: true });
    }

    return () => {
      stopIdle();
      stop();
      document.removeEventListener("visibilitychange", onVisibilityChange);
      for (const ev of activityEvents) {
        window.removeEventListener(ev, activityPing);
      }
    };
  }, []);
}
