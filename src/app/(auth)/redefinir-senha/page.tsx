"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import { assertSupabaseConfig, getSupabaseConfig } from "@/lib/env";
import { Button } from "@/components/ui/Button";
import { PasswordInput } from "@/components/ui/Input";
import { Card } from "@/components/ui/Card";

export default function RedefinirSenhaPage() {
  const config = getSupabaseConfig();
  assertSupabaseConfig(config);
  const router = useRouter();

  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [ready, setReady] = useState(false);
  const [checking, setChecking] = useState(true);

  useEffect(() => {
    const supabase = createClient(config.supabaseUrl, config.supabaseAnonKey);

    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session) {
        setReady(true);
        setChecking(false);
        return;
      }

      const hash = window.location.hash.replace(/^#/, "");
      const params = new URLSearchParams(hash);
      const accessToken = params.get("access_token");
      const refreshToken = params.get("refresh_token");

      if (accessToken && refreshToken) {
        supabase.auth
          .setSession({ access_token: accessToken, refresh_token: refreshToken })
          .then(({ error: sessionError }) => {
            if (sessionError) setError(sessionError.message);
            else setReady(true);
            setChecking(false);
          });
      } else {
        setError("Link inválido ou expirado. Solicite um novo.");
        setChecking(false);
      }
    });
  }, [config.supabaseAnonKey, config.supabaseUrl]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");

    if (password.length < 6) {
      setError("A senha deve ter pelo menos 6 caracteres");
      return;
    }
    if (password !== confirm) {
      setError("As senhas não coincidem");
      return;
    }

    setLoading(true);
    const supabase = createClient(config.supabaseUrl, config.supabaseAnonKey);
    const { error: updateError } = await supabase.auth.updateUser({ password });
    setLoading(false);

    if (updateError) {
      setError(updateError.message);
      return;
    }

    router.push("/login");
    router.refresh();
  }

  if (checking) {
    return (
      <p className="text-center text-sm text-muted animate-pulse">
        Verificando link…
      </p>
    );
  }

  return (
    <Card>
      <h1 className="text-lg font-bold mb-1">Nova senha</h1>
      <p className="text-sm text-muted mb-4">Digite sua nova senha abaixo.</p>

      {!ready ? (
        <div className="space-y-4">
          <p className="text-sm text-red-400">{error}</p>
          <Link
            href="/recuperar-senha"
            className="block text-center text-sm text-accent hover:underline"
          >
            Solicitar novo link
          </Link>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4">
          <PasswordInput
            label="Nova senha"
            autoComplete="new-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
          <PasswordInput
            label="Confirmar senha"
            autoComplete="new-password"
            value={confirm}
            onChange={(e) => setConfirm(e.target.value)}
            required
          />
          {error && <p className="text-sm text-red-400">{error}</p>}
          <Button type="submit" fullWidth size="lg" disabled={loading}>
            {loading ? "Salvando..." : "Redefinir senha"}
          </Button>
        </form>
      )}
    </Card>
  );
}
