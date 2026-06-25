import { Suspense } from "react";
import { AuthEntry } from "@/components/auth/AuthEntry";
import { assertSupabaseConfig, getSupabaseConfig } from "@/lib/env";

export default function CadastroPage() {
  const config = getSupabaseConfig();
  assertSupabaseConfig(config);

  return (
    <Suspense fallback={<div className="text-center text-muted text-sm">Carregando...</div>}>
      <AuthEntry mode="cadastro" {...config} />
    </Suspense>
  );
}
