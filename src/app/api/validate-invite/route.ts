import { NextResponse } from "next/server";
import { inviteCodeHint, logValidateInviteFailure } from "@/lib/auth/signup-log";
import { supabaseConnectionError } from "@/lib/supabase/http-error";
import { supabaseServerFetch } from "@/lib/supabase/server-fetch";
import { consumeRateLimit } from "@/lib/security/rate-limit";

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
const SUPABASE_ANON_KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "";

export async function POST(request: Request) {
  if (!SUPABASE_URL || SUPABASE_URL.includes("placeholder")) {
    logValidateInviteFailure("config_missing", {
      hasUrl: Boolean(SUPABASE_URL),
      isPlaceholder: SUPABASE_URL.includes("placeholder"),
    });
    return NextResponse.json(
      { valid: false, error: "Serviço temporariamente indisponível." },
      { status: 503 }
    );
  }

  const body = await request.json().catch((err) => {
    logValidateInviteFailure("parse_body", {
      error: err instanceof Error ? err.message : String(err),
    });
    return {};
  });
  const code = typeof body.code === "string" ? body.code.trim().toUpperCase() : "";
  const audience = body.audience === "teacher" ? "teacher" : "student";

  const rateLimit = await consumeRateLimit({
    request,
    scope: "invite",
    identifier: code,
    maxAttempts: 10,
    windowSeconds: 15 * 60,
  });
  if (!rateLimit.allowed) {
    return NextResponse.json(
      { valid: false, error: "Muitas tentativas. Aguarde e tente novamente." },
      {
        status: 429,
        headers: { "Retry-After": String(rateLimit.retryAfter) },
      }
    );
  }

  if (code.length < 4) {
    logValidateInviteFailure("code_too_short", {
      audience,
      codeLength: code.length,
    });
    return NextResponse.json({ valid: false, error: "Código muito curto" });
  }

  const rpcUrl = `${SUPABASE_URL}/rest/v1/rpc/validar_codigo_convite`;

  let rpcData: unknown;
  let rpcStatus: number;

  try {
    const res = await supabaseServerFetch(rpcUrl, {
      method: "POST",
      headers: {
        apikey: SUPABASE_ANON_KEY,
        Authorization: `Bearer ${SUPABASE_ANON_KEY}`,
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify({
        p_code: code,
        p_audience: audience,
      }),
    });

    rpcStatus = res.status;
    const text = await res.text();

    try {
      rpcData = JSON.parse(text);
    } catch {
      rpcData = text;
    }

    if (!res.ok) {
      logValidateInviteFailure("rpc_http_error", {
        audience,
        inviteCodeHint: inviteCodeHint(code),
        httpStatus: rpcStatus,
        responsePreview: typeof text === "string" ? text.slice(0, 200) : text,
      });
      return NextResponse.json(
        { valid: false, error: "Não foi possível validar o código." },
        { status: 502 }
      );
    }
  } catch (fetchErr) {
    const conn = supabaseConnectionError(fetchErr);
    logValidateInviteFailure("network_error", {
      audience,
      inviteCodeHint: inviteCodeHint(code),
      detail: conn.detail,
    });
    return NextResponse.json(
      { valid: false, error: "Não foi possível validar o código." },
      { status: 502 }
    );
  }

  const arr = Array.isArray(rpcData) ? rpcData : [rpcData];
  const row = arr[0] as Record<string, unknown> | undefined;

  const valid =
    row?.valido === true ||
    row?.valido === "true" ||
    String(row?.valido).toLowerCase() === "true";

  if (!valid) {
    logValidateInviteFailure("code_invalid", {
      audience,
      inviteCodeHint: inviteCodeHint(code),
      rpcRow: row,
    });
  }

  return NextResponse.json({
    valid,
    turmaNome: String(row?.turma_nome ?? ""),
    error: valid ? undefined : "Código inválido, expirado ou esgotado",
  });
}
