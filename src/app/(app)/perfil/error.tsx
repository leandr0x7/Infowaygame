"use client";

import { useEffect } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";

export default function PerfilError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("[perfil] erro de renderização:", error);
  }, [error]);

  return (
    <Card className="space-y-4 py-8 text-center">
      <h1 className="text-lg font-bold">Não foi possível abrir o perfil</h1>
      <p className="text-sm text-muted">
        Tente recarregar. Se instalou o app (PWA), feche a aba e abra de novo
        para atualizar a versão.
      </p>
      <div className="flex flex-col gap-2">
        <Button type="button" variant="duolingo" onClick={() => reset()}>
          Tentar de novo
        </Button>
        <Link
          href="/aprender"
          className="text-sm text-accent font-medium hover:underline"
        >
          Voltar ao início
        </Link>
      </div>
    </Card>
  );
}
