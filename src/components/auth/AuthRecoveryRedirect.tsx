"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { locationLooksLikePasswordRecovery } from "@/lib/auth/password-recovery";

/** Link antigo do Supabase cai em / ou /login; manda para a tela de nova senha. */
export function AuthRecoveryRedirect() {
  const pathname = usePathname();

  useEffect(() => {
    if (pathname?.startsWith("/redefinir-senha")) return;
    if (
      !locationLooksLikePasswordRecovery({
        pathname: pathname ?? "",
        search: window.location.search,
        hash: window.location.hash,
      })
    ) {
      return;
    }
    window.location.replace(
      `/redefinir-senha${window.location.search}${window.location.hash}`
    );
  }, [pathname]);

  return null;
}
