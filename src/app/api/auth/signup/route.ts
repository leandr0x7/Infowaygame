import { NextResponse } from "next/server";
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
const SUPABASE_ANON_KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "";

export async function POST(request: Request) {
  if (!SUPABASE_URL || !SUPABASE_ANON_KEY) {
    return NextResponse.json(
      { error: "Supabase não configurado no servidor" },
      { status: 500 }
    );
  }

  const body = await request.json();
  const {
    email,
    password,
    username,
    displayName,
    inviteCode,
    turmaId,
    professor,
    dia,
    turno,
    role,
  } = body;

  if (role === "teacher") {
    let signRes: Response;
    try {
      signRes = await fetch(`${SUPABASE_URL}/auth/v1/signup`, {
        method: "POST",
        headers: {
          apikey: SUPABASE_ANON_KEY,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email,
          password,
          data: { username, display_name: displayName, role: "teacher" },
        }),
      });
    } catch (err) {
      return NextResponse.json(
        { error: "Falha de conexão com Supabase", detail: String(err) },
        { status: 502 }
      );
    }

    const signData = await signRes.json().catch(() => ({}));
    if (!signRes.ok) {
      const msg =
        signData.error_description ??
        signData.msg ??
        signData.message ??
        "Erro ao criar conta";
      return NextResponse.json({ error: msg }, { status: 400 });
    }

    return NextResponse.json({ success: true });
  }

  const codeRes = await fetch(
    `${SUPABASE_URL}/rest/v1/rpc/validar_codigo_convite`,
    {
      method: "POST",
      headers: {
        apikey: SUPABASE_ANON_KEY,
        Authorization: `Bearer ${SUPABASE_ANON_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ p_code: String(inviteCode ?? "").trim() }),
    }
  );
  const codeData = await codeRes.json().catch(() => []);
  const row = Array.isArray(codeData) ? codeData[0] : codeData;
  if (!row?.valido) {
    return NextResponse.json(
      { error: "Código inválido ou expirado" },
      { status: 400 }
    );
  }

  if (!turmaId && (!professor || !dia || !turno)) {
    return NextResponse.json(
      { error: "Selecione sua turma" },
      { status: 400 }
    );
  }

  let signRes: Response;
  try {
    signRes = await fetch(`${SUPABASE_URL}/auth/v1/signup`, {
      method: "POST",
      headers: {
        apikey: SUPABASE_ANON_KEY,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        email,
        password,
        data: { username, display_name: displayName },
      }),
    });
  } catch (err) {
    return NextResponse.json(
      { error: "Falha de conexão com Supabase", detail: String(err) },
      { status: 502 }
    );
  }

  const signData = await signRes.json().catch(() => ({}));

  if (!signRes.ok) {
    const msg =
      signData.error_description ??
      signData.msg ??
      signData.message ??
      "Erro ao criar conta";
    return NextResponse.json({ error: msg }, { status: 400 });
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

  if (signData.access_token) {
    await supabase.auth.setSession({
      access_token: signData.access_token,
      refresh_token: signData.refresh_token,
    });
  }

  if (signData.user?.id) {
    await supabase.rpc("resgatar_codigo_convite", {
      p_code: String(inviteCode).trim(),
      p_turma_id: turmaId ?? null,
      p_professor_nome: professor ?? null,
      p_dia_semana: dia ?? null,
      p_turno: turno ?? null,
    });
  }

  return NextResponse.json({ success: true });
}
