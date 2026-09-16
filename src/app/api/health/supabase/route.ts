import { NextResponse } from "next/server";
import { isPainelDevEmail } from "@/lib/auth/painel-dev";
import { createClient } from "@/lib/supabase/server";
import { supabaseServerFetch } from "@/lib/supabase/server-fetch";

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
const SUPABASE_ANON_KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "";

export async function GET() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user || !isPainelDevEmail(user.email)) {
    return NextResponse.json({ ok: false }, { status: 403 });
  }

  if (!SUPABASE_URL || !SUPABASE_ANON_KEY) {
    return NextResponse.json(
      { ok: false, status: "unavailable" },
      { status: 503 }
    );
  }

  try {
    const res = await supabaseServerFetch(
      `${SUPABASE_URL}/rest/v1/`,
      {
        headers: {
          apikey: SUPABASE_ANON_KEY,
          Authorization: `Bearer ${SUPABASE_ANON_KEY}`,
        },
      }
    );

    if (!res.ok) {
      return NextResponse.json(
        { ok: false, status: "unavailable" },
        { status: 503 }
      );
    }
  } catch {
    return NextResponse.json(
      { ok: false, status: "unavailable" },
      { status: 503 }
    );
  }

  return NextResponse.json({ ok: true, status: "healthy" });
}
