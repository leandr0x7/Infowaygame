"use client";

import { useEffect } from "react";
import { Button } from "@/components/ui/Button";

export default function AppError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(
      JSON.stringify({
        event: "app_route_error",
        digest: error.digest ?? null,
        message: error.message,
      })
    );
  }, [error]);

  return (
    <main className="mx-auto flex min-h-[60vh] max-w-md flex-col items-center justify-center gap-4 px-4 text-center">
      <h1 className="text-xl font-bold">Não foi possível abrir esta área</h1>
      <p className="text-sm text-muted">
        Sua sessão continua ativa. Tente carregar novamente.
      </p>
      <Button type="button" variant="duolingo" onClick={reset}>
        Tentar novamente
      </Button>
    </main>
  );
}
