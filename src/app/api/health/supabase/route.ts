import { NextResponse } from "next/server";
import { supabaseConnectionError } from "@/lib/supabase/http-error";
import { supabaseServerFetch } from "@/lib/supabase/server-fetch";

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
const SUPABASE_ANON_KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "";

export async function GET() {
  if (!SUPABASE_URL || SUPABASE_URL.includes("placeholder")) {
    return NextResponse.json({
      ok: false,
      step: "ENV",
      error: "Variáveis de ambiente não encontradas no servidor. Reinicie npm run dev.",
      SUPABASE_URL_found: !!SUPABASE_URL,
    });
  }

  // Testa RPC
  let rpcResult: unknown;
  let rpcStatus: number;

  try {
    const res = await supabaseServerFetch(
      `${SUPABASE_URL}/rest/v1/rpc/validar_codigo_convite`,
      {
        method: "POST",
        headers: {
          apikey: SUPABASE_ANON_KEY,
          Authorization: `Bearer ${SUPABASE_ANON_KEY}`,
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({ p_code: "INFO2026" }),
      }
    );
    rpcStatus = res.status;
    rpcResult = await res.json().catch(() => res.text());
  } catch (e) {
    return NextResponse.json(
      { ok: false, step: "FETCH", ...supabaseConnectionError(e) },
      { status: 502 }
    );
  }

  // Testa contagem da tabela invite_codes via service (anon não tem acesso direto, normal)
  const countRes = await supabaseServerFetch(
    `${SUPABASE_URL}/rest/v1/invite_codes?select=count`,
    {
      headers: {
        apikey: SUPABASE_ANON_KEY,
        Authorization: `Bearer ${SUPABASE_ANON_KEY}`,
        Prefer: "count=exact",
      },
    }
  ).catch(() => null);

  return NextResponse.json({
    ok: rpcStatus === 200,
    supabaseUrl: SUPABASE_URL,
    rpcStatus,
    rpcResult,
    invite_codes_direct_access: countRes?.status,
    hint:
      rpcStatus !== 200
        ? "RPC falhou — rode a migration no Supabase SQL Editor"
        : "RPC ok — se o cadastro ainda falha, veja o campo rpcResult",
  });
}
