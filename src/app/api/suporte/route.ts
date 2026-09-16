import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { suporteSchema } from "@/lib/validators/suporte";
import { isEmailConfigured, sendSupportEmail } from "@/lib/email/support-mail";
import { consumeRateLimit } from "@/lib/security/rate-limit";

const FEEDBACK_TITULO: Record<"bug" | "melhoria", string> = {
  bug: "Relato de bug",
  melhoria: "Sugestão de melhoria",
};

const FEEDBACK_LABEL: Record<"bug" | "melhoria", string> = {
  bug: "Bug / erro",
  melhoria: "Melhoria",
};

function dbTitulo(payload: ReturnType<typeof suporteSchema.parse>): string {
  if (payload.type === "ideia") {
    const t = payload.titulo?.trim();
    return t && t.length >= 3 ? t : "Ideia do aluno";
  }
  return FEEDBACK_TITULO[payload.categoria];
}

function dbMensagem(payload: ReturnType<typeof suporteSchema.parse>): string {
  if (payload.type === "feedback") {
    return `[${FEEDBACK_LABEL[payload.categoria]}]\n\n${payload.mensagem}`;
  }
  return payload.mensagem;
}

function emailSubject(
  payload: ReturnType<typeof suporteSchema.parse>,
  displayName: string
): string {
  if (payload.type === "ideia") {
    const t = payload.titulo?.trim();
    return `[Infoway Pro] Ideia${t ? `: ${t}` : ""}`;
  }
  return `[Infoway Pro] Feedback (${FEEDBACK_LABEL[payload.categoria]}) — ${displayName}`;
}

function emailBody(
  payload: ReturnType<typeof suporteSchema.parse>,
  user: {
    email?: string | null;
    display_name?: string | null;
    username?: string | null;
  } | null
): string {
  const lines = [
    `Tipo: ${payload.type === "ideia" ? "Ideia" : "Feedback"}`,
  ];

  if (payload.type === "ideia" && payload.titulo?.trim()) {
    lines.push(`Título: ${payload.titulo.trim()}`);
  }
  if (payload.type === "feedback") {
    lines.push(`Categoria: ${FEEDBACK_LABEL[payload.categoria]}`);
  }

  lines.push("", "Mensagem:", payload.mensagem, "");

  if (user) {
    lines.push("---", "Usuário logado:");
    if (user.display_name) lines.push(`Nome: ${user.display_name}`);
    if (user.username) lines.push(`Usuário: @${user.username}`);
    if (user.email) lines.push(`E-mail: ${user.email}`);
  } else {
    lines.push("---", "Enviado sem sessão autenticada.");
  }

  return lines.join("\n");
}

export async function POST(request: Request) {
  if (!isEmailConfigured()) {
    return NextResponse.json(
      {
        success: false,
        error:
          "Envio por e-mail não configurado no servidor. Defina RESEND_API_KEY ou SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS e SMTP_FROM.",
      },
      { status: 503 }
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { success: false, error: "Corpo da requisição inválido." },
      { status: 400 }
    );
  }

  const parsed = suporteSchema.safeParse(body);
  if (!parsed.success) {
    const msg = parsed.error.issues[0]?.message ?? "Dados inválidos.";
    return NextResponse.json({ success: false, error: msg }, { status: 400 });
  }

  const payload = parsed.data;
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json(
      { success: false, error: "Faça login para enviar." },
      { status: 401 }
    );
  }

  const rateLimit = await consumeRateLimit({
    request,
    scope: "support",
    identifier: user.id,
    maxAttempts: 5,
    windowSeconds: 60 * 60,
  });
  if (!rateLimit.allowed) {
    return NextResponse.json(
      { success: false, error: "Limite de envios atingido. Tente mais tarde." },
      {
        status: 429,
        headers: { "Retry-After": String(rateLimit.retryAfter) },
      }
    );
  }

  let profile: {
    display_name: string | null;
    username: string | null;
  } | null = null;

  const { data: p } = await supabase
    .from("profiles")
    .select("display_name, username")
    .eq("id", user.id)
    .maybeSingle();

  if (p) profile = p;

  const { data: rpcData, error: rpcError } = await supabase.rpc(
    "enviar_sugestao_sistema",
    {
      p_categoria: "geral",
      p_titulo: dbTitulo(payload),
      p_mensagem: dbMensagem(payload),
    }
  );

  if (rpcError) {
    console.error("[suporte] RPC enviar_sugestao_sistema:", rpcError);
    return NextResponse.json(
      { success: false, error: "Não foi possível registrar o envio." },
      { status: 500 }
    );
  }

  const rpcResult = rpcData as { success?: boolean; error?: string } | null;
  if (!rpcResult?.success) {
    return NextResponse.json(
      {
        success: false,
        error: rpcResult?.error ?? "Não foi possível registrar o envio.",
      },
      { status: 400 }
    );
  }

  try {
    await sendSupportEmail({
      subject: emailSubject(payload, profile?.display_name ?? "Aluno"),
      text: emailBody(payload, {
        email: user.email,
        display_name: profile?.display_name,
        username: profile?.username,
      }),
    });
  } catch (err) {
    console.error("[suporte] e-mail:", err);
    return NextResponse.json(
      {
        success: false,
        error: "Registrado, mas falha ao enviar e-mail. Tente novamente.",
      },
      { status: 502 }
    );
  }

  return NextResponse.json({ success: true });
}
