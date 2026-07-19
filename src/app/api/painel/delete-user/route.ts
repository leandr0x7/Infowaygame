import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { isPainelDevEmail } from "@/lib/auth/painel-dev";

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
const SUPABASE_SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY ?? "";

/** Remove usuário do Auth após o Dev apagar o profile via RPC. */
export async function POST(req: Request) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user || !isPainelDevEmail(user.email)) {
    return NextResponse.json({ error: "Acesso negado" }, { status: 403 });
  }

  const body = (await req.json().catch(() => null)) as {
    profileId?: string;
  } | null;

  if (!body?.profileId) {
    return NextResponse.json({ error: "profileId obrigatório" }, { status: 400 });
  }

  if (!SUPABASE_SERVICE_ROLE_KEY || !SUPABASE_URL) {
    return NextResponse.json(
      {
        error:
          "SUPABASE_SERVICE_ROLE_KEY não configurada — profile já pode ter sido removido; Auth ficou órfão.",
        profileDeletedOnly: true,
      },
      { status: 200 }
    );
  }

  const res = await fetch(
    `${SUPABASE_URL}/auth/v1/admin/users/${body.profileId}`,
    {
      method: "DELETE",
      headers: {
        apikey: SUPABASE_SERVICE_ROLE_KEY,
        Authorization: `Bearer ${SUPABASE_SERVICE_ROLE_KEY}`,
      },
    }
  );

  if (!res.ok) {
    const text = await res.text();
    return NextResponse.json(
      { error: text || "Falha ao apagar no Auth" },
      { status: 502 }
    );
  }

  return NextResponse.json({ ok: true });
}
