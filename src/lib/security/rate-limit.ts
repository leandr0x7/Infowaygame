import { createHash } from "node:crypto";
import { supabaseServerFetch } from "@/lib/supabase/server-fetch";

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
const SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY ?? "";
const RATE_LIMIT_SECRET =
  process.env.RATE_LIMIT_SECRET ?? SERVICE_ROLE_KEY;

type RateLimitOptions = {
  request: Request;
  scope: "login" | "signup" | "invite" | "support";
  identifier?: string | null;
  maxAttempts: number;
  windowSeconds: number;
};

export type RateLimitResult = {
  allowed: boolean;
  retryAfter: number;
};

function requestIp(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for");
  return (
    forwarded?.split(",")[0]?.trim() ||
    request.headers.get("x-real-ip") ||
    "unknown"
  );
}

function keyHash(request: Request, scope: string, identifier?: string | null): string {
  return createHash("sha256")
    .update(
      [
        RATE_LIMIT_SECRET,
        scope,
        requestIp(request),
        identifier?.trim().toLowerCase() ?? "",
      ].join("|")
    )
    .digest("hex");
}

/**
 * Rate limit compartilhado entre instâncias serverless.
 * Em produção falha fechado se a infraestrutura não estiver configurada.
 */
export async function consumeRateLimit(
  options: RateLimitOptions
): Promise<RateLimitResult> {
  if (!SUPABASE_URL || !SERVICE_ROLE_KEY || !RATE_LIMIT_SECRET) {
    if (process.env.NODE_ENV === "production") {
      return { allowed: false, retryAfter: 60 };
    }
    return { allowed: true, retryAfter: 0 };
  }

  try {
    const response = await supabaseServerFetch(
      `${SUPABASE_URL}/rest/v1/rpc/consume_api_rate_limit`,
      {
        method: "POST",
        headers: {
          apikey: SERVICE_ROLE_KEY,
          Authorization: `Bearer ${SERVICE_ROLE_KEY}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          p_scope: options.scope,
          p_key_hash: keyHash(options.request, options.scope, options.identifier),
          p_limit: options.maxAttempts,
          p_window_seconds: options.windowSeconds,
        }),
      }
    );

    if (!response.ok) {
      return {
        allowed: process.env.NODE_ENV !== "production",
        retryAfter: 60,
      };
    }

    const payload = await response.json();
    const row = Array.isArray(payload) ? payload[0] : payload;
    return {
      allowed: row?.allowed === true,
      retryAfter: Math.max(Number(row?.retry_after_seconds ?? 0), 0),
    };
  } catch {
    return {
      allowed: process.env.NODE_ENV !== "production",
      retryAfter: 60,
    };
  }
}
