import Link from "next/link";
import { PainelCodigosView } from "@/components/painel/PainelCodigosView";
import { canAccessPainelDev } from "@/lib/auth/painel-dev";
import { getSessionUser } from "@/lib/supabase/server";

export default async function GestorCodigosPage() {
  const user = await getSessionUser();
  const isDev = canAccessPainelDev(user?.email);

  return (
    <div className="space-y-4">
      {!isDev && (
        <p className="text-xs text-muted rounded-lg border border-surface-border px-3 py-2">
          Como Gestor você pode criar <strong>códigos de moedas</strong>. Códigos
          de pontos Arena são exclusivos do{" "}
          <Link href="/painel/codigos" className="text-accent hover:underline">
            Painel Dev
          </Link>
          .
        </p>
      )}
      <PainelCodigosView allowArenaCodes={isDev} />
    </div>
  );
}
