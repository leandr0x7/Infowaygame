import { NextResponse } from "next/server";
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { supabaseConnectionError } from "@/lib/supabase/http-error";
import { supabaseServerFetch } from "@/lib/supabase/server-fetch";

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
const SUPABASE_ANON_KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "";
const SUPABASE_SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY ?? "";

function usernameFromEmail(email: string): string {
  const base = email
    .split("@")[0]
    .toLowerCase()
    .replace(/[^a-z0-9_]/g, "")
    .slice(0, 16);
  return base.length >= 3 ? base : "prof";
}

async function validateInviteCode(
  code: string,
  audience: "student" | "teacher"
): Promise<{ valid: boolean; error?: string }> {
  const res = await supabaseServerFetch(`${SUPABASE_URL}/rest/v1/rpc/validar_codigo_convite`, {
    method: "POST",
    headers: {
      apikey: SUPABASE_ANON_KEY,
      Authorization: `Bearer ${SUPABASE_ANON_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ p_code: code.trim(), p_audience: audience }),
  });
  const data = await res.json().catch(() => []);
  const row = Array.isArray(data) ? data[0] : data;
  if (!row?.valido) {
    return { valid: false, error: "Código inválido ou expirado" };
  }
  return { valid: true };
}

async function callRedeemRpc(
  accessToken: string,
  body: Record<string, unknown>
): Promise<{ ok: boolean; data?: Record<string, unknown>; error?: string }> {
  const res = await supabaseServerFetch(`${SUPABASE_URL}/rest/v1/rpc/resgatar_codigo_convite`, {
    method: "POST",
    headers: {
      apikey: SUPABASE_ANON_KEY,
      Authorization: `Bearer ${accessToken}`,
      "Content-Type": "application/json",
      Accept: "application/json",
    },
    body: JSON.stringify(body),
  });

  const data = (await res.json().catch(() => ({}))) as Record<string, unknown>;

  if (!res.ok) {
    const msg =
      (data.message as string) ??
      (data.error as string) ??
      `Erro ao vincular turma (${res.status})`;
    return { ok: false, error: msg };
  }

  if (data.success === false) {
    return { ok: false, error: String(data.error ?? "Erro ao vincular turma") };
  }

  return { ok: true, data };
}

async function redeemWithoutSession(
  userId: string,
  body: Record<string, unknown>
): Promise<{ ok: boolean; data?: Record<string, unknown>; error?: string }> {
  if (!SUPABASE_SERVICE_ROLE_KEY) {
    return {
      ok: false,
      error:
        "Conta criada, mas confirme seu e-mail e faça login para concluir o cadastro. (Ou desative confirmação de e-mail no Supabase.)",
    };
  }

  const res = await supabaseServerFetch(
    `${SUPABASE_URL}/rest/v1/rpc/resgatar_codigo_convite_para_usuario`,
    {
      method: "POST",
      headers: {
        apikey: SUPABASE_SERVICE_ROLE_KEY,
        Authorization: `Bearer ${SUPABASE_SERVICE_ROLE_KEY}`,
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify({ p_user_id: userId, ...body }),
    }
  );

  const data = (await res.json().catch(() => ({}))) as Record<string, unknown>;

  if (!res.ok) {
    return {
      ok: false,
      error: String(data.message ?? data.error ?? "Erro ao vincular turma"),
    };
  }

  if (data.success === false) {
    return { ok: false, error: String(data.error ?? "Erro ao vincular turma") };
  }

  return { ok: true, data };
}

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
    username: rawUsername,
    displayName,
    inviteCode,
    turmaId,
    professor,
    dia,
    turno,
    role,
  } = body;

  const username = rawUsername || usernameFromEmail(String(email ?? ""));

  if (role === "teacher") {
    const codeCheck = await validateInviteCode(String(inviteCode ?? ""), "teacher");
    if (!codeCheck.valid) {
      return NextResponse.json(
        { error: codeCheck.error ?? "Código de professor inválido" },
        { status: 400 }
      );
    }

    let signRes: Response;
    try {
      signRes = await supabaseServerFetch(`${SUPABASE_URL}/auth/v1/signup`, {
        method: "POST",
        headers: {
          apikey: SUPABASE_ANON_KEY,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email,
          password,
          data: {
            username,
            display_name: displayName,
            role: "teacher",
          },
        }),
      });
    } catch (err) {
      return NextResponse.json(supabaseConnectionError(err), { status: 502 });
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

    const redeemPayload = { p_code: String(inviteCode).trim() };
    let redeemResult: { ok: boolean; error?: string };

    if (signData.access_token) {
      redeemResult = await callRedeemRpc(signData.access_token, redeemPayload);
    } else if (signData.user?.id) {
      redeemResult = await redeemWithoutSession(signData.user.id, redeemPayload);
    } else {
      return NextResponse.json(
        { error: "Conta não criada. Tente novamente." },
        { status: 400 }
      );
    }

    if (!redeemResult.ok) {
      return NextResponse.json(
        { error: redeemResult.error ?? "Erro ao validar código de professor" },
        { status: 400 }
      );
    }

    return NextResponse.json({
      success: true,
      needsEmailConfirmation: !signData.access_token,
    });
  }

  const codeCheck = await validateInviteCode(String(inviteCode ?? ""), "student");
  if (!codeCheck.valid) {
    return NextResponse.json(
      { error: codeCheck.error ?? "Código inválido ou expirado" },
      { status: 400 }
    );
  }

  if (!turmaId && (!professor || !dia || !turno)) {
    return NextResponse.json(
      { error: "Selecione professor, dia e horário da turma" },
      { status: 400 }
    );
  }

  let signRes: Response;
  try {
    signRes = await supabaseServerFetch(`${SUPABASE_URL}/auth/v1/signup`, {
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
    return NextResponse.json(supabaseConnectionError(err), { status: 502 });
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

  const redeemPayload = {
    p_code: String(inviteCode).trim(),
    p_turma_id: turmaId ?? null,
    p_professor_nome: professor ?? null,
    p_dia_semana: dia ?? null,
    p_turno: turno ?? null,
  };

  let redeemResult: { ok: boolean; data?: Record<string, unknown>; error?: string };

  if (signData.access_token) {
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

    await supabase.auth.setSession({
      access_token: signData.access_token,
      refresh_token: signData.refresh_token,
    });

    redeemResult = await callRedeemRpc(signData.access_token, redeemPayload);
  } else if (signData.user?.id) {
    redeemResult = await redeemWithoutSession(signData.user.id, redeemPayload);
  } else {
    return NextResponse.json(
      { error: "Conta não criada. Tente novamente." },
      { status: 400 }
    );
  }

  if (!redeemResult.ok) {
    return NextResponse.json(
      { error: redeemResult.error ?? "Erro ao vincular turma" },
      { status: 400 }
    );
  }

  return NextResponse.json({
    success: true,
    needsEmailConfirmation: !signData.access_token,
    turmaNome: redeemResult.data?.turma_nome,
  });
}
