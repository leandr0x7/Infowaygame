"use client";

import { useState } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import { assertSupabaseConfig, getSupabaseConfig } from "@/lib/env";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Card } from "@/components/ui/Card";

export default function RecuperarSenhaPage() {
  const config = getSupabaseConfig();
  assertSupabaseConfig(config);

  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);

    const supabase = createClient(config.supabaseUrl, config.supabaseAnonKey);
    const redirectTo = `${window.location.origin}/redefinir-senha`;

    const { error: resetError } = await supabase.auth.resetPasswordForEmail(
      email.trim(),
      { redirectTo }
    );

    setLoading(false);

    if (resetError) {
      setError(resetError.message);
      return;
    }

    setSuccess(true);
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
