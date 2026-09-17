"use client";

import { useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Card } from "@/components/ui/Card";
import { formatApiErrorMessage } from "@/lib/supabase/http-error";

export default function RecuperarSenhaPage() {
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);

    const redirectTo = `${window.location.origin}/redefinir-senha`;

    try {
      const res = await fetch("/api/auth/reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim(), redirectTo }),
      });
      const payload = (await res.json().catch(() => null)) as
        | { error?: string }
        | null;

      if (!res.ok) {
        setError(
          payload
            ? formatApiErrorMessage(payload)
            : "Não foi possível enviar o e-mail. Tente de novo."
        );
        return;
      }

      setSuccess(true);
    } catch {
      setError("Não foi possível enviar o e-mail. Tente de novo.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <Card>
      <h1 className="text-lg font-bold mb-1">Recuperar senha</h1>
      <p className="text-sm text-muted mb-4">
        Enviaremos um link para redefinir sua senha.
      </p>

      {success ? (
        <div className="space-y-4">
          <p className="text-sm text-green-400">
            Se o e-mail existir, você receberá um link em instantes. Verifique
            também a pasta de spam.
          </p>
          <Link href="/login" className="block text-center text-sm text-accent hover:underline">
            Voltar ao login
          </Link>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            label="E-mail"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="seu@email.com"
            required
          />
          {error && <p className="text-sm text-red-400">{error}</p>}
          <Button type="submit" fullWidth size="lg" disabled={loading}>
            {loading ? "Enviando..." : "Enviar link"}
          </Button>
          <p className="text-center text-sm text-muted">
            <Link href="/login" className="text-accent hover:underline">
              Voltar ao login
            </Link>
          </p>
        </form>
      )}
    </Card>
  );
}
