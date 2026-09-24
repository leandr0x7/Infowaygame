/** Roda depois do primeiro paint. Cancela se o componente desmontar. */
export function scheduleIdle(fn: () => void, timeout = 1600): () => void {
  if (typeof window === "undefined") {
    fn();
    return () => {};
  }

  if (typeof window.requestIdleCallback === "function") {
    const id = window.requestIdleCallback(() => fn(), { timeout });
    return () => window.cancelIdleCallback(id);
  }

  const id = window.setTimeout(fn, Math.min(400, timeout));
  return () => window.clearTimeout(id);
}
