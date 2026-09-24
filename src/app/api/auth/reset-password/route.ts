import { NextResponse } from "next/server";
import { supabaseConnectionError } from "@/lib/supabase/http-error";
import { supabaseServerFetch } from "@/lib/supabase/server-fetch";
import { consumeRateLimit } from "@/lib/security/rate-limit";
import { isEmailConfigured } from "@/lib/email/send";
import { sendPasswordResetEmail } from "@/lib/email/password-reset-mail";
import {
  appPasswordResetLink,
  hashedTokenFromGenerateLink,
} from "@/lib/auth/password-recovery";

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
    const enviouInfoway = await trySendInfowayReset(email, redirectTo);
    if (enviouInfoway) return ok();

    await sendViaSupabaseRecover(email, redirectTo);
    return ok();
  } catch (err) {
    return NextResponse.json(supabaseConnectionError(err), { status: 502 });
  }
}

/** Resend/SMTP + generate_link. Sem essas vars no servidor, retorna false. */
async function trySendInfowayReset(
  email: string,
  redirectTo: string
): Promise<boolean> {
  if (!SUPABASE_SERVICE_ROLE_KEY || !isEmailConfigured()) {
    console.warn(
      "[reset-password] e-mail Infoway indisponível (falta SERVICE_ROLE ou RESEND/SMTP); usando Supabase Auth"
    );
    return false;
  }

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

  if (linkRes.status === 400 || linkRes.status === 404 || linkRes.status === 422) {
    return true;
  }

  if (!linkRes.ok) {
    const bodyText = await linkRes.text().catch(() => "");
    throw new Error(bodyText || `generate_link ${linkRes.status}`);
  }

  const payload = await linkRes.json().catch(() => null);
  const hashedToken = hashedTokenFromGenerateLink(payload);
  if (!hashedToken) {
    throw new Error("Link de recuperação incompleto");
  }

  const origin = new URL(redirectTo).origin;
  const sent = await sendPasswordResetEmail({
    to: email,
    actionLink: appPasswordResetLink(origin, hashedToken),
    logoUrl: logoUrlFromRedirect(redirectTo),
  });
  return sent;
}

async function sendViaSupabaseRecover(email: string, redirectTo: string) {
  const res = await supabaseServerFetch(`${SUPABASE_URL}/auth/v1/recover`, {
    method: "POST",
    headers: {
      apikey: SUPABASE_ANON_KEY,
      Authorization: `Bearer ${SUPABASE_ANON_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      email,
      redirect_to: redirectTo,
    }),
  });

  if (res.status === 400 || res.status === 404 || res.status === 422) {
    return;
  }
  if (!res.ok) {
    const bodyText = await res.text().catch(() => "");
    throw new Error(bodyText || `recover ${res.status}`);
  }
}
