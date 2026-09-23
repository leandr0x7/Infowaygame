/** Monta o link do app e lê o token do generate_link do Supabase. */

export function hashedTokenFromGenerateLink(payload: unknown): string | null {
  if (!payload || typeof payload !== "object") return null;
  const row = payload as Record<string, unknown>;
  const props =
    row.properties && typeof row.properties === "object"
      ? (row.properties as Record<string, unknown>)
      : null;

  for (const bag of [row, props]) {
    if (!bag) continue;
    const hashed = bag.hashed_token;
    if (typeof hashed === "string" && hashed.trim()) return hashed.trim();
  }

  const action = actionLinkFromGenerateLink(payload);
  if (!action) return null;
  try {
    const token = new URL(action).searchParams.get("token");
    return token?.trim() || null;
  } catch {
    return null;
  }
}

export function actionLinkFromGenerateLink(payload: unknown): string | null {
  if (!payload || typeof payload !== "object") return null;
  const row = payload as {
    action_link?: unknown;
    properties?: { action_link?: unknown };
  };
  if (typeof row.action_link === "string" && row.action_link) {
    return row.action_link;
  }
  if (
    typeof row.properties?.action_link === "string" &&
    row.properties.action_link
  ) {
    return row.properties.action_link;
  }
  return null;
}

export function appPasswordResetLink(
  origin: string,
  hashedToken: string
): string {
  const url = new URL("/redefinir-senha", origin);
  url.searchParams.set("token_hash", hashedToken);
  url.searchParams.set("type", "recovery");
  return url.toString();
}

export function locationLooksLikePasswordRecovery(input: {
  pathname?: string;
  search?: string;
  hash?: string;
}): boolean {
  const q = new URLSearchParams(input.search ?? "");
  const h = new URLSearchParams((input.hash ?? "").replace(/^#/, ""));
  if (q.get("token_hash") || q.get("type") === "recovery") return true;
  return h.get("type") === "recovery";
}
