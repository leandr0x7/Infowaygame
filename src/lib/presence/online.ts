/** Janela em que o usuário conta como online (heartbeat a cada ~30s). */
export const PRESENCE_ONLINE_WINDOW_MS = 3 * 60 * 1000;

export function isOnlineLastSeen(
  lastSeenAt: string | null | undefined,
  now = Date.now()
): boolean {
  if (!lastSeenAt) return false;
  const ts = new Date(lastSeenAt).getTime();
  if (Number.isNaN(ts)) return false;
  return now - ts < PRESENCE_ONLINE_WINDOW_MS;
}

export function onlineStatusLabel(
  lastSeenAt: string | null | undefined,
  now = Date.now()
): string {
  return isOnlineLastSeen(lastSeenAt, now) ? "Online agora" : "Offline";
}
