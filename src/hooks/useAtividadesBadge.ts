"use client";

import { useCallback, useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { scheduleIdle } from "@/lib/idle";

export function useAtividadesBadge() {
  const [completedCount, setCompletedCount] = useState(0);

  const reload = useCallback(async () => {
    const supabase = createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) {
      setCompletedCount(0);
      return;
    }

    const { count } = await supabase
      .from("atividade_respostas")
      .select("id", { count: "exact", head: true })
      .eq("profile_id", user.id);

    setCompletedCount(count ?? 0);
  }, []);

  useEffect(() => {
    const stop = scheduleIdle(() => {
      void reload();
    }, 2000);
    const onChange = () => void reload();
    window.addEventListener("atividades-changed", onChange);
    return () => {
      stop();
      window.removeEventListener("atividades-changed", onChange);
    };
  }, [reload]);

  return completedCount;
}
