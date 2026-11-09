import { NextResponse } from "next/server";
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { supabaseConnectionError } from "@/lib/supabase/http-error";
import { supabaseServerFetch } from "@/lib/supabase/server-fetch";
import { consumeRateLimit } from "@/lib/security/rate-limit";

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
const SUPABASE_ANON_KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "";

export async function POST(request: Request) {
  if (!SUPABASE_URL || !SUPABASE_ANON_KEY) {
    return NextResponse.json(
      { error: "Supabase não configurado no servidor" },
      { status: 500 }
    );
  }

  const body = await request.json().catch(() => null);
  const email = typeof body?.email === "string" ? body.email.trim() : "";
  const password = typeof body?.password === "string" ? body.password : "";

  if (!email || !password) {
    return NextResponse.json(
      { error: "E-mail e senha obrigatórios" },
      { status: 400 }
    );
  }

  const rateLimit = await consumeRateLimit({
    request,
    scope: "login",
    identifier: email,
    maxAttempts: 30,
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

  // fetch direto (evita bug de SSL do supabase-js em alguns ambientes Windows)
  let authRes: Response;
  try {
    authRes = await supabaseServerFetch(
      `${SUPABASE_URL}/auth/v1/token?grant_type=password`,
      {
        method: "POST",
        headers: {
          apikey: SUPABASE_ANON_KEY,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ email, password }),
      }
    );
  } catch (err) {
    return NextResponse.json(supabaseConnectionError(err), { status: 502 });
  }

  const authData = await authRes.json().catch(() => ({}));

  if (!authRes.ok) {
    // Só credencial errada vira "e-mail ou senha incorretos"; limite e instabilidade do Supabase têm mensagem própria
    if (authRes.status === 429) {
      return NextResponse.json(
        { error: "Muitas tentativas em pouco tempo. Aguarde alguns minutos e tente de novo." },
        { status: 429 }
      );
    }
    if (authRes.status >= 500) {
      return NextResponse.json(
        { error: "O serviço de login está instável agora. Tente de novo em instantes." },
        { status: 502 }
      );
    }
    return NextResponse.json(
      { error: "E-mail ou senha incorretos" },
      { status: 401 }
    );
  }

  // Qualquer falha ao gravar a sessão volta como JSON com o motivo (antes virava "Erro inesperado" sem pista)
  try {
    const cookieStore = await cookies();
    const supabase = createServerClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
      cookies: {
        getAll() {
          return cookieStore.getAll();
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value, options }) =>
            cookieStore.set(name, value, options)
          );
        },
      },
    });

    const { error: sessionError } = await supabase.auth.setSession({
      access_token: authData.access_token,
      refresh_token: authData.refresh_token,
    });

    if (sessionError) {
      return NextResponse.json(
        { error: "Não foi possível iniciar a sessão. Tente de novo.", detail: sessionError.message },
        { status: 500 }
      );
    }
  } catch (err) {
    console.error("[auth/login] falha ao gravar a sessão", err);
    return NextResponse.json(
      {
        error: "Não foi possível iniciar a sessão. Tente de novo.",
        detail: err instanceof Error ? err.message : String(err),
      },
      { status: 500 }
    );
  }

  return NextResponse.json({ success: true });
}
