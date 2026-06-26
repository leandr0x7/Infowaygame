import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

async function signOutAndRedirect(requestUrl: string) {
  const supabase = await createClient();
  await supabase.auth.signOut();
  return NextResponse.redirect(new URL("/login", requestUrl));
}

/** GET: link direto "Sair" / escape do limbo de sessão */
export async function GET(request: Request) {
  return signOutAndRedirect(request.url);
}

export async function POST(request: Request) {
  return signOutAndRedirect(request.url);
}
