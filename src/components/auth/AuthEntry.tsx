"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { LoginForm, CadastroForm } from "@/components/auth/AuthForms";
import { RolePicker, parseAuthRole } from "@/components/auth/RolePicker";
import type { SupabaseConfig } from "@/lib/env";

interface AuthEntryProps extends SupabaseConfig {
  mode: "login" | "cadastro";
}

export function AuthEntry({ mode, supabaseUrl, supabaseAnonKey }: AuthEntryProps) {
  const searchParams = useSearchParams();
  const role = parseAuthRole(searchParams.get("role"));

  if (!role) {
    return <RolePicker mode={mode} />;
  }

  const otherRole = role === "student" ? "teacher" : "student";
  const switchHref =
    mode === "login"
      ? `/login?role=${otherRole}`
      : `/cadastro?role=${otherRole}`;

  return (
    <div className="space-y-3">
      {mode === "login" ? (
        <LoginForm
          supabaseUrl={supabaseUrl}
          supabaseAnonKey={supabaseAnonKey}
          role={role}
        />
      ) : (
        <CadastroForm
          supabaseUrl={supabaseUrl}
          supabaseAnonKey={supabaseAnonKey}
          role={role}
        />
      )}
      <p className="text-center text-xs text-muted">
        <Link href={switchHref} className="text-accent hover:underline">
          {role === "student" ? "Sou professor" : "Sou aluno"}
        </Link>
      </p>
    </div>
  );
}
