export type SupabaseConfig = {
  supabaseUrl: string;
  supabaseAnonKey: string;
};

export const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
export const SUPABASE_ANON_KEY =
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "";

export function getSupabaseConfig(): SupabaseConfig {
  return { supabaseUrl: SUPABASE_URL, supabaseAnonKey: SUPABASE_ANON_KEY };
}

export function assertSupabaseConfig(config: SupabaseConfig): void {
  if (!config.supabaseUrl || !config.supabaseAnonKey) {
    throw new Error(
      "NEXT_PUBLIC_SUPABASE_URL e NEXT_PUBLIC_SUPABASE_ANON_KEY não encontrados no .env.local"
    );
  }
}
