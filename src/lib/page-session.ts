"use client";

import { useEffect, useRef } from "react";

const PREFIX = "infoplay:page:";

export function readPageSession<T>(key: string): T | null {
  if (typeof sessionStorage === "undefined") return null;
  try {
    const raw = sessionStorage.getItem(PREFIX + key);
    if (!raw) return null;
    return JSON.parse(raw) as T;
  } catch {
    return null;
  }
}

export function writePageSession<T>(key: string, value: T): void {
  if (typeof sessionStorage === "undefined") return;
  try {
    sessionStorage.setItem(PREFIX + key, JSON.stringify(value));
  } catch {
    /* quota / private mode */
  }
}

export function getMainScrollEl(): HTMLElement | null {
  if (typeof document === "undefined") return null;
  return document.querySelector(".app-main-scroll");
}

export function saveMainScroll(page: string): void {
  const el = getMainScrollEl();
  if (!el) return;
  writePageSession(`${page}:scroll`, el.scrollTop);
}

export function restoreMainScroll(page: string): void {
  const top = readPageSession<number>(`${page}:scroll`);
  if (typeof top !== "number" || !Number.isFinite(top)) return;
  const el = getMainScrollEl();
  if (el) el.scrollTop = top;
}

/** Guarda a rolagem ao sair e devolve ao voltar — sem recarregar a lista do zero. */
export function useMainScrollMemory(page: string, ready = true) {
  const restored = useRef(false);

  useEffect(() => {
    if (!ready) return;
    let cancelled = false;
    const apply = () => {
      if (!cancelled) {
        restoreMainScroll(page);
        restored.current = true;
      }
    };
    const frame = requestAnimationFrame(() => {
      apply();
      requestAnimationFrame(apply);
    });
    return () => {
      cancelled = true;
      cancelAnimationFrame(frame);
      if (restored.current) saveMainScroll(page);
    };
  }, [page, ready]);
}
