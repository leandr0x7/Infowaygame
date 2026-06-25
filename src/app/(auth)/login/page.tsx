import { Suspense } from "react";
import { AuthEntry } from "@/components/auth/AuthEntry";
import { getSupabaseConfig } from "@/lib/env";

export default async function LoginPage() {
  const config = getSupabaseConfig();

  if (!config.supabaseUrl || !config.supabaseAnonKey) {
    throw new Error("Supabase não configurado no .env.local");
  }

  return (
    <Suspense fallback={<div className="text-center text-muted text-sm">Carregando...</div>}>
      <AuthEntry mode="login" {...config} />
    </Suspense>
  );
}
