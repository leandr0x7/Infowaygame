"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { useArenaFocus } from "@/contexts/ArenaFocusContext";
import { AreaTourModal } from "@/components/onboarding/AreaTourModal";
import {
  TOUR_AREAS,
  resolveTourAreaId,
  type TourAreaId,
} from "@/lib/onboarding/tour-areas";
import {
  hasCompletedAreaTour,
  markAreaTourCompleted,
} from "@/lib/onboarding/tour-storage";

const OPEN_DELAY_MS = 450;

/**
 * Dispara o guia da área na primeira visita (localStorage).
 * Não abre durante foco de partida da Arena.
 */
export function AreaTourHost() {
  const pathname = usePathname();
  const { isActive: arenaFocus } = useArenaFocus();
  const [activeId, setActiveId] = useState<TourAreaId | null>(null);
  const [hash, setHash] = useState("");

  useEffect(() => {
    setHash(typeof window !== "undefined" ? window.location.hash : "");
    function onHash() {
      setHash(window.location.hash);
    }
    window.addEventListener("hashchange", onHash);
    return () => window.removeEventListener("hashchange", onHash);
  }, [pathname]);

  useEffect(() => {
    if (arenaFocus) {
      setActiveId(null);
      return;
    }

    const areaId = resolveTourAreaId(pathname, hash);
    if (!areaId || hasCompletedAreaTour(areaId)) {
      setActiveId(null);
      return;
    }

    const t = window.setTimeout(() => {
      if (!hasCompletedAreaTour(areaId)) {
        setActiveId(areaId);
      }
    }, OPEN_DELAY_MS);

    return () => window.clearTimeout(t);
  }, [pathname, hash, arenaFocus]);

  function finish() {
    if (!activeId) return;
    markAreaTourCompleted(activeId);
    setActiveId(null);
  }

  const area = activeId ? TOUR_AREAS[activeId] : null;
  if (!area) return null;

  return (
    <AreaTourModal
      area={area}
      open
      onComplete={finish}
      onSkip={finish}
    />
  );
}
