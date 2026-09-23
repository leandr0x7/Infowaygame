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
    let cancelled = false;
    const supabase = createClient(config.supabaseUrl, config.supabaseAnonKey);

    async function abrirSessao() {
      const query = new URLSearchParams(window.location.search);
      const hash = new URLSearchParams(window.location.hash.replace(/^#/, ""));
      const tokenHash = query.get("token_hash") || query.get("token");
      const code = query.get("code");
      const accessToken = hash.get("access_token");
      const refreshToken = hash.get("refresh_token");

      if (tokenHash) {
        const { error: otpError } = await supabase.auth.verifyOtp({
          token_hash: tokenHash,
          type: "recovery",
        });
        if (cancelled) return;
        if (otpError) setError("Link inválido ou expirado. Solicite um novo.");
        else setReady(true);
        setChecking(false);
        return;
      }

      if (code) {
        const { error: codeError } =
          await supabase.auth.exchangeCodeForSession(code);
        if (cancelled) return;
        if (codeError) setError("Link inválido ou expirado. Solicite um novo.");
        else setReady(true);
        setChecking(false);
        return;
      }

      if (accessToken && refreshToken) {
        const { error: sessionError } = await supabase.auth.setSession({
          access_token: accessToken,
          refresh_token: refreshToken,
        });
        if (cancelled) return;
        if (sessionError) setError("Link inválido ou expirado. Solicite um novo.");
        else setReady(true);
        setChecking(false);
        return;
      }

      const { data } = await supabase.auth.getSession();
      if (cancelled) return;
      if (data.session) {
        setReady(true);
      } else {
        setError("Link inválido ou expirado. Solicite um novo.");
      }
      setChecking(false);
    }

    void abrirSessao();
    return () => {
      cancelled = true;
    };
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

    if (updateError) {
      setLoading(false);
      setError(
        updateError.message === "New password should be different from the old password."
          ? "A nova senha precisa ser diferente da atual."
          : "Não foi possível salvar a senha. Tente de novo."
      );
      return;
    }

    await supabase.auth.signOut();
    setLoading(false);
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
