import { NextResponse } from "next/server";
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import {
  emailDomain,
  inviteCodeHint,
  logSignupFailure,
} from "@/lib/auth/signup-log";
import {
  signupError,
  toUserAuthSignupError,
  toUserInviteCodeError,
  toUserRedeemError,
  toUserRedeemWithoutSessionError,
  toUserSignupEmptyAuthResponse,
  toUserTurmaSelectionError,
} from "@/lib/auth/signup-user-errors";
import { parseAuthSignupResponse } from "@/lib/auth/parse-auth-signup";
import { supabaseConnectionError } from "@/lib/supabase/http-error";
import { supabaseServerFetch } from "@/lib/supabase/server-fetch";
import { sendWelcomeEmail } from "@/lib/email/welcome-mail";
import { allocateUniqueUsername } from "@/lib/auth/username-from-name";
import { consumeRateLimit } from "@/lib/security/rate-limit";
import { CODIGO_CADASTRO_ALUNO, CODIGO_CADASTRO_PROFESSOR } from "@/lib/data/signup-turma";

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

async function isUsernameAvailable(username: string): Promise<boolean> {
  const res = await supabaseServerFetch(`${SUPABASE_URL}/rest/v1/rpc/username_disponivel`, {
    method: "POST",
    headers: {
      apikey: SUPABASE_ANON_KEY,
      Authorization: `Bearer ${SUPABASE_ANON_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ p_username: username }),
  });
  const data = await res.json().catch(() => false);
  if (typeof data === "boolean") return data;
  return Boolean(data);
}

async function resolveSignupUsername(opts: {
  role: "student" | "teacher";
  rawUsername: unknown;
  displayName: unknown;
  email: unknown;
}): Promise<string> {
  if (opts.role === "student") {
    const name = String(opts.displayName ?? "").trim();
    if (name.length >= 3) {
      return allocateUniqueUsername(name, isUsernameAvailable);
    }
  }

  const raw =
    typeof opts.rawUsername === "string" && opts.rawUsername.trim()
      ? opts.rawUsername.trim()
      : usernameFromEmail(String(opts.email ?? ""));

  if (await isUsernameAvailable(raw)) return raw;
  return allocateUniqueUsername(
    String(opts.displayName ?? raw),
    isUsernameAvailable
  );
}

async function validateInviteCode(
  code: string,
  audience: "student" | "teacher"
): Promise<{ valid: boolean; error?: string; rpcStatus?: number; rpcDetail?: unknown }> {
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

  if (!res.ok) {
    return {
      valid: false,
      error: "Código inválido ou expirado",
      rpcStatus: res.status,
      rpcDetail: data,
    };
  }

  if (!row?.valido) {
    return {
      valid: false,
      error: "Código inválido ou expirado",
      rpcDetail: row,
    };
  }
  return { valid: true };
}

async function callRedeemRpc(
  accessToken: string,
  body: Record<string, unknown>
): Promise<{ ok: boolean; data?: Record<string, unknown>; error?: string; httpStatus?: number; rpcDetail?: unknown }> {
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
    return { ok: false, error: msg, httpStatus: res.status, rpcDetail: data };
  }

  if (data.success === false) {
    return {
      ok: false,
      error: String(data.error ?? "Erro ao vincular turma"),
      rpcDetail: data,
    };
  }

  return { ok: true, data };
}

async function redeemWithoutSession(
  userId: string,
  body: Record<string, unknown>
): Promise<{ ok: boolean; data?: Record<string, unknown>; error?: string; httpStatus?: number; rpcDetail?: unknown }> {
  if (!SUPABASE_SERVICE_ROLE_KEY) {
    return {
      ok: false,
      error: toUserRedeemWithoutSessionError(),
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
      httpStatus: res.status,
      rpcDetail: data,
    };
  }

  if (data.success === false) {
    return { ok: false, error: String(data.error ?? "Erro ao vincular turma"), rpcDetail: data };
  }

  return { ok: true, data };
}

function authErrorFromResponse(
  signData: Record<string, unknown>,
  httpStatus?: number
): string {
  return toUserAuthSignupError(signData, httpStatus);
}

export async function POST(request: Request) {
  if (!SUPABASE_URL || !SUPABASE_ANON_KEY) {
    logSignupFailure("config_missing", {
      hasUrl: Boolean(SUPABASE_URL),
      hasAnonKey: Boolean(SUPABASE_ANON_KEY),
    });
    return NextResponse.json(
      { error: "Supabase não configurado no servidor" },
      { status: 500 }
    );
  }

  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch (err) {
    logSignupFailure("parse_body", {
      error: err instanceof Error ? err.message : String(err),
    });
    return NextResponse.json({ error: "Corpo da requisição inválido" }, { status: 400 });
  }

  const {
    email,
    password: _password,
    username: rawUsername,
    displayName,
    inviteCode,
    turmaId,
    professor,
    dia,
    turno,
    role,
  } = body;

  const signupRole = role === "teacher" ? "teacher" : "student";
  const resolvedInviteCode =
    signupRole === "student"
      ? String(inviteCode ?? "").trim() || CODIGO_CADASTRO_ALUNO
      : String(inviteCode ?? "").trim() || CODIGO_CADASTRO_PROFESSOR;
  const rateLimit = await consumeRateLimit({
    request,
    scope: "signup",
    identifier: typeof email === "string" ? email : null,
    maxAttempts: 5,
    windowSeconds: 60 * 60,
  });
  if (!rateLimit.allowed) {
    return NextResponse.json(
      signupError(
        "Muitas tentativas de cadastro. Aguarde antes de tentar novamente."
      ),
      {
        status: 429,
        headers: { "Retry-After": String(rateLimit.retryAfter) },
      }
    );
  }

  const ctx = {
    role: signupRole,
    emailDomain: emailDomain(email),
    inviteCodeHint: inviteCodeHint(resolvedInviteCode),
  };

  const username = await resolveSignupUsername({
    role: signupRole,
    rawUsername,
    displayName,
    email,
  });

  if (!(await isUsernameAvailable(username))) {
    return NextResponse.json(
      signupError("Não foi possível gerar um nome de usuário disponível. Tente de novo."),
      { status: 400 }
    );
  }

  if (role === "teacher") {
    const codeCheck = await validateInviteCode(resolvedInviteCode, "teacher");
    if (!codeCheck.valid) {
      logSignupFailure("teacher_invite_validation", {
        ...ctx,
        rpcStatus: codeCheck.rpcStatus,
        rpcDetail: codeCheck.rpcDetail,
        userMessage: codeCheck.error,
      });
    return NextResponse.json(
      signupError(toUserInviteCodeError("teacher"), "Código inválido"),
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
          password: _password,
          data: {
            username,
            display_name: displayName,
            nome_completo: displayName,
            role: "teacher",
          },
        }),
      });
    } catch (err) {
      const conn = supabaseConnectionError(err);
      logSignupFailure("teacher_auth_signup_network", {
        ...ctx,
        detail: conn.detail,
      });
      return NextResponse.json(conn, { status: 502 });
    }

    const signData = (await signRes.json().catch(() => ({}))) as Record<string, unknown>;
    if (!signRes.ok) {
      const msg = authErrorFromResponse(signData, signRes.status);
      logSignupFailure("teacher_auth_signup", {
        ...ctx,
        httpStatus: signRes.status,
        authError: signData.error,
        authErrorCode: signData.error_code,
        message: msg,
      });
      return NextResponse.json(signupError(msg), { status: 400 });
    }

    const parsed = parseAuthSignupResponse(signData);
    const redeemPayload = {
      p_code: resolvedInviteCode,
      p_turma_id: null,
      p_professor_nome: null,
      p_dia_semana: null,
      p_turno: null,
    };
    let redeemResult: {
      ok: boolean;
      error?: string;
      httpStatus?: number;
      rpcDetail?: unknown;
    };
    let redeemMethod: "session" | "service_role" | "none" = "none";

    if (parsed.accessToken) {
      redeemMethod = "session";
      redeemResult = await callRedeemRpc(parsed.accessToken, redeemPayload);
    } else if (parsed.userId) {
      redeemMethod = "service_role";
      redeemResult = await redeemWithoutSession(parsed.userId, redeemPayload);
    } else {
      logSignupFailure("teacher_auth_signup_no_user", {
        ...ctx,
        httpStatus: signRes.status,
        responseKeys: parsed.responseKeys,
        authError: signData.error,
        authErrorCode: signData.error_code,
        authMessage: signData.msg ?? signData.message,
        serviceRoleConfigured: Boolean(SUPABASE_SERVICE_ROLE_KEY),
      });
      return NextResponse.json(
        signupError(toUserSignupEmptyAuthResponse(signData, parsed)),
        { status: 400 }
      );
    }

    if (!redeemResult.ok) {
      logSignupFailure("teacher_redeem_invite", {
        ...ctx,
        redeemMethod,
        httpStatus: redeemResult.httpStatus,
        rpcDetail: redeemResult.rpcDetail,
        userMessage: redeemResult.error,
        serviceRoleConfigured: Boolean(SUPABASE_SERVICE_ROLE_KEY),
      });
      return NextResponse.json(
        signupError(
          toUserRedeemError(redeemResult.error ?? "Erro ao validar código de professor"),
          "Erro ao vincular professor"
        ),
        { status: 400 }
      );
    }

    void sendWelcomeEmail({
      to: String(email),
      displayName: String(displayName ?? username),
    }).catch(() => {});

    return NextResponse.json({
      success: true,
      needsEmailConfirmation: parsed.emailConfirmationPending,
    });
  }

  const codeCheck = await validateInviteCode(resolvedInviteCode, "student");
  if (!codeCheck.valid) {
    logSignupFailure("student_invite_validation", {
      ...ctx,
      rpcStatus: codeCheck.rpcStatus,
      rpcDetail: codeCheck.rpcDetail,
      userMessage: codeCheck.error,
    });
    return NextResponse.json(
      signupError(toUserInviteCodeError("student"), "Código inválido"),
      { status: 400 }
    );
  }

  if (!turmaId && (!professor || !dia || !turno)) {
    logSignupFailure("student_turma_selection", {
      ...ctx,
      hasTurmaId: Boolean(turmaId),
      hasProfessor: Boolean(professor),
      hasDia: Boolean(dia),
      hasTurno: Boolean(turno),
    });
    return NextResponse.json(
      signupError(toUserTurmaSelectionError(), "Turma não selecionada"),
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
        password: _password,
        data: { username, display_name: displayName, nome_completo: displayName },
      }),
    });
  } catch (err) {
    const conn = supabaseConnectionError(err);
    logSignupFailure("student_auth_signup_network", {
      ...ctx,
      detail: conn.detail,
    });
    return NextResponse.json(conn, { status: 502 });
  }

  const signData = (await signRes.json().catch(() => ({}))) as Record<string, unknown>;

  if (!signRes.ok) {
    const msg = authErrorFromResponse(signData, signRes.status);
    logSignupFailure("student_auth_signup", {
      ...ctx,
      httpStatus: signRes.status,
      authError: signData.error,
      authErrorCode: signData.error_code,
      message: msg,
    });
    return NextResponse.json(signupError(msg), { status: 400 });
  }

  const parsed = parseAuthSignupResponse(signData);
  const redeemPayload = {
    p_code: resolvedInviteCode,
    p_turma_id: turmaId ?? null,
    p_professor_nome: professor ?? null,
    p_dia_semana: dia ?? null,
    p_turno: turno ?? null,
  };

  let redeemResult: {
    ok: boolean;
    data?: Record<string, unknown>;
    error?: string;
    httpStatus?: number;
    rpcDetail?: unknown;
  };
  let redeemMethod: "session" | "service_role" | "none" = "none";

  if (parsed.accessToken) {
    redeemMethod = "session";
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
      access_token: parsed.accessToken,
      refresh_token: parsed.refreshToken ?? "",
    });

    redeemResult = await callRedeemRpc(parsed.accessToken, redeemPayload);
  } else if (parsed.userId) {
    redeemMethod = "service_role";
    redeemResult = await redeemWithoutSession(parsed.userId, redeemPayload);
  } else {
    logSignupFailure("student_auth_signup_no_user", {
      ...ctx,
      httpStatus: signRes.status,
      responseKeys: parsed.responseKeys,
      authError: signData.error,
      authErrorCode: signData.error_code,
      authMessage: signData.msg ?? signData.message,
      serviceRoleConfigured: Boolean(SUPABASE_SERVICE_ROLE_KEY),
    });
    return NextResponse.json(
      signupError(toUserSignupEmptyAuthResponse(signData, parsed)),
      { status: 400 }
    );
  }

  if (!redeemResult.ok) {
    logSignupFailure("student_redeem_invite", {
      ...ctx,
      redeemMethod,
      turmaId: turmaId ?? null,
      httpStatus: redeemResult.httpStatus,
      rpcDetail: redeemResult.rpcDetail,
      userMessage: redeemResult.error,
      serviceRoleConfigured: Boolean(SUPABASE_SERVICE_ROLE_KEY),
    });
    // Conta Auth já existe — não devolver 400 opaco; cliente completa cadastro depois.
    return NextResponse.json({
      success: true,
      needsCompletarCadastro: true,
      needsEmailConfirmation: parsed.emailConfirmationPending,
      message: toUserRedeemError(
        redeemResult.error ?? "Erro ao vincular turma"
      ),
    });
  }

  void sendWelcomeEmail({
    to: String(email),
    displayName: String(displayName ?? username),
  }).catch((err) => {
    logSignupFailure("welcome_email", {
      ...ctx,
      error: err instanceof Error ? err.message : String(err),
    });
  });

  return NextResponse.json({
    success: true,
    needsEmailConfirmation: parsed.emailConfirmationPending,
    turmaNome: redeemResult.data?.turma_nome,
  });
}
