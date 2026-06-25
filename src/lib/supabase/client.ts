import { createBrowserClient } from "@supabase/ssr";

export function createClient(url?: string, anonKey?: string) {
  const supabaseUrl =
    url ?? process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
  const key =
    anonKey ?? process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "";

  if (!supabaseUrl || !key) {
    throw new Error("Supabase não configurado");
  }

  return createBrowserClient(supabaseUrl, key);
}
