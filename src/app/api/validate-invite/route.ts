import { NextResponse } from "next/server";
import { supabaseConnectionError } from "@/lib/supabase/http-error";
import { supabaseServerFetch } from "@/lib/supabase/server-fetch";

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
const SUPABASE_ANON_KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "";

export async function POST(request: Request) {
  // Diagnóstico: verifica se o servidor tem as env vars
  if (!SUPABASE_URL || SUPABASE_URL.includes("placeholder")) {
    return NextResponse.json(
      {
        valid: false,
        debug: "SERVER_NO_ENV",
        error:
          "Servidor sem NEXT_PUBLIC_SUPABASE_URL. Pare o npm run dev, verifique .env.local e reinicie.",
      },
      { status: 500 }
    );
  }

  const body = await request.json().catch(() => ({}));
  const code = typeof body.code === "string" ? body.code.trim().toUpperCase() : "";

  if (code.length < 4) {
    return NextResponse.json({ valid: false, error: "Código muito curto" });
  }

  // Chamada direta à API REST do Supabase (sem cookies, sem client SSR)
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
        p_audience: body.audience === "teacher" ? "teacher" : "student",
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
      return NextResponse.json({
        valid: false,
        debug: `RPC_HTTP_${rpcStatus}`,
        error: `Erro na API do Supabase (${rpcStatus}): ${text}`,
      });
    }
  } catch (fetchErr) {
    return NextResponse.json({
      valid: false,
      debug: "FETCH_ERROR",
      ...supabaseConnectionError(fetchErr),
    });
  }

  // Normaliza o resultado (pode ser array ou objeto único)
  const arr = Array.isArray(rpcData) ? rpcData : [rpcData];
  const row = arr[0] as Record<string, unknown> | undefined;

  const valid =
    row?.valido === true ||
    row?.valido === "true" ||
    String(row?.valido).toLowerCase() === "true";

  return NextResponse.json({
    valid,
    turmaNome: String(row?.turma_nome ?? ""),
    debug: valid ? "OK" : `VALIDO_FALSE: row=${JSON.stringify(row)}`,
    error: valid ? undefined : "Código inválido, expirado ou esgotado",
  });
}
