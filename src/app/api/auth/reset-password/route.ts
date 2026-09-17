import { NextResponse } from "next/server";
import { supabaseConnectionError } from "@/lib/supabase/http-error";
import { supabaseServerFetch } from "@/lib/supabase/server-fetch";
import { consumeRateLimit } from "@/lib/security/rate-limit";
import { isEmailConfigured } from "@/lib/email/send";
import { sendPasswordResetEmail } from "@/lib/email/password-reset-mail";

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
const SUPABASE_ANON_KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "";
const SUPABASE_SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY ?? "";

function ok() {
  return NextResponse.json({ ok: true });
}

function isAllowedRedirectTo(value: string): boolean {
  try {
    const url = new URL(value);
    if (url.protocol !== "http:" && url.protocol !== "https:") return false;
    return url.pathname === "/redefinir-senha";
  } catch {
    return false;
  }
}

function logoUrlFromRedirect(redirectTo: string): string {
  return `${new URL(redirectTo).origin}/logo-infoway-circular.png`;
}

function recoveryLinkFromPayload(payload: unknown): string | null {
  if (!payload || typeof payload !== "object") return null;
  const row = payload as {
    action_link?: unknown;
    properties?: { action_link?: unknown };
  };
  if (typeof row.action_link === "string" && row.action_link) {
    return row.action_link;
  }
  if (typeof row.properties?.action_link === "string" && row.properties.action_link) {
    return row.properties.action_link;
  }
  return null;
}

async function sendViaSupabaseMailer(email: string, redirectTo: string): Promise<void> {
  const recoverUrl = new URL(`${SUPABASE_URL}/auth/v1/recover`);
  recoverUrl.searchParams.set("redirect_to", redirectTo);
  const res = await supabaseServerFetch(recoverUrl, {
    method: "POST",
    headers: {
      apikey: SUPABASE_ANON_KEY,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ email }),
  });
  if (!res.ok && res.status >= 500) {
    const body = await res.text().catch(() => "");
    throw new Error(body || `recover ${res.status}`);
  }
}

export async function POST(request: Request) {
  if (!SUPABASE_URL || !SUPABASE_ANON_KEY) {
    return NextResponse.json(
      { error: "Supabase não configurado no servidor" },
      { status: 500 }
    );
  }

  const body = await request.json().catch(() => null);
  const email = typeof body?.email === "string" ? body.email.trim() : "";
  const redirectTo =
    typeof body?.redirectTo === "string" ? body.redirectTo.trim() : "";

  if (!email || !email.includes("@")) {
    return NextResponse.json({ error: "E-mail obrigatório" }, { status: 400 });
  }
  if (!isAllowedRedirectTo(redirectTo)) {
    return NextResponse.json({ error: "Destino inválido" }, { status: 400 });
  }

  const rateLimit = await consumeRateLimit({
    request,
    scope: "recovery",
    identifier: email,
    maxAttempts: 8,
    windowSeconds: 15 * 60,
  });
  if (!rateLimit.allowed) {
    return NextResponse.json(
      { error: "Muitas tentativas. Aguarde antes de tentar novamente." },
      {
        status: 429,
        headers: { "Retry-After": String(rateLimit.retryAfter) },
      }
    );
  }

  try {
    const canBrand =
      Boolean(SUPABASE_SERVICE_ROLE_KEY) && isEmailConfigured();

    if (canBrand) {
      const linkRes = await supabaseServerFetch(
        `${SUPABASE_URL}/auth/v1/admin/generate_link`,
        {
          method: "POST",
          headers: {
            apikey: SUPABASE_SERVICE_ROLE_KEY,
            Authorization: `Bearer ${SUPABASE_SERVICE_ROLE_KEY}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            type: "recovery",
            email,
            redirect_to: redirectTo,
          }),
        }
      );

      if (linkRes.ok) {
        const payload = await linkRes.json().catch(() => null);
        const actionLink = recoveryLinkFromPayload(payload);
        if (actionLink) {
          await sendPasswordResetEmail({
            to: email,
            actionLink,
            logoUrl: logoUrlFromRedirect(redirectTo),
          });
        }
        return ok();
      }

      if (linkRes.status === 400 || linkRes.status === 404 || linkRes.status === 422) {
        return ok();
      }
    }

    await sendViaSupabaseMailer(email, redirectTo);
    return ok();
  } catch (err) {
    return NextResponse.json(supabaseConnectionError(err), { status: 502 });
  }
}
