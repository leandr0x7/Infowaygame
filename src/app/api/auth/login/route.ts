import { NextResponse } from "next/server";
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { supabaseConnectionError } from "@/lib/supabase/http-error";
import { supabaseServerFetch } from "@/lib/supabase/server-fetch";

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
const SUPABASE_ANON_KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "";

export async function POST(request: Request) {
  if (!SUPABASE_URL || !SUPABASE_ANON_KEY) {
    return NextResponse.json(
      { error: "Supabase não configurado no servidor" },
      { status: 500 }
    );
  }

  const { email, password } = await request.json();

  if (!email || !password) {
    return NextResponse.json(
      { error: "E-mail e senha obrigatórios" },
      { status: 400 }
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
    const msg =
      authData.error_description ??
      authData.msg ??
      authData.message ??
      "E-mail ou senha incorretos";
    return NextResponse.json({ error: msg }, { status: 401 });
  }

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
    return NextResponse.json({ error: sessionError.message }, { status: 500 });
  }

  return NextResponse.json({ success: true, user: authData.user?.id });
}
