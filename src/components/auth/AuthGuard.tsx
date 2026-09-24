"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import type { Profile } from "@/types/database";
import { hasTurmaIdentity } from "@/lib/data/turma-match";
import { isGestorEducacaoEmail } from "@/lib/auth/gestor-educacao";

type GuardState =
  | "loading"
  | "ready"
  | "blocked"
  | "unauthenticated"
  | "gestor";

interface AuthGuardProps {
  children: React.ReactNode;
}

/** Sessão real + perfil mínimo antes de liberar o app. */
export function AuthGuard({ children }: AuthGuardProps) {
  const [state, setState] = useState<GuardState>("loading");
  const [profile, setProfile] = useState<Profile | null>(null);

  useEffect(() => {
    let cancelled = false;
    const supabase = createClient();

    async function verify() {
      const {
        data: { user },
        error: userError,
      } = await supabase.auth.getUser();

      if (cancelled) return;

      if (userError || !user) {
        setState("unauthenticated");
        return;
      }

      if (isGestorEducacaoEmail(user.email)) {
        setState("gestor");
        return;
      }

      const { data: p, error: profileError } = await supabase
        .from("profiles")
        .select("id, role, turma_id, dia_semana, turno, professor_nome, display_name")
        .eq("id", user.id)
        .maybeSingle();

      if (cancelled) return;

      if (profileError || !p) {
        setProfile(null);
        setState("blocked");
        return;
      }

      const typed = p as Profile;
      const isTeacher =
        typed.role === "teacher" || typed.role === "admin";

      if (!isTeacher) {
        let turmaRow = null;
        if (typed.turma_id) {
          const { data: t } = await supabase
            .from("turmas")
            .select("dia_semana, turno, professor_nome")
            .eq("id", typed.turma_id)
            .maybeSingle();
          turmaRow = t;
        }

        if (!hasTurmaIdentity(typed, turmaRow)) {
          setProfile(typed);
          setState("blocked");
          return;
        }
      }

      setProfile(typed);
      setState("ready");
    }

    void verify();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!session?.user && !cancelled) {
        setState("unauthenticated");
      }
    });

    return () => {
      cancelled = true;
      subscription.unsubscribe();
    };
  }, []);

  if (state === "loading") {
    return (
      <div className="flex flex-1 flex-col items-center justify-center gap-3 py-24">
        <p className="text-sm text-muted animate-pulse">Verificando sessão…</p>
      </div>
    );
  }

  if (state === "gestor") {
    return (
      <Card className="my-8 space-y-4 p-6 text-center">
        <h1 className="text-lg font-bold">Área do Gestor</h1>
        <p className="text-sm text-muted">
          Esta conta acessa o Super Painel do Gestor de Educação.
        </p>
        <Link href="/gestor">
          <Button type="button" variant="duolingo" fullWidth>
            Ir para o painel
          </Button>
        </Link>
      </Card>
    );
  }

  if (state === "unauthenticated") {
    return (
      <Card className="my-8 space-y-4 p-6 text-center">
        <h1 className="text-lg font-bold">Sessão expirada</h1>
        <p className="text-sm text-muted">
          Faça login para continuar usando o InfoPlay.
        </p>
        <a href="/auth/signout" className="block w-full">
          <Button type="button" variant="duolingo" fullWidth>
            Ir para o login
          </Button>
        </a>
      </Card>
    );
  }

  if (state === "blocked") {
    return (
      <Card className="my-8 space-y-4 p-6 text-center">
        <h1 className="text-lg font-bold">Cadastro incompleto</h1>
        <p className="text-sm text-muted">
          {profile
            ? "Sua conta existe, mas falta vincular a turma (código INFO + professor, dia e horário)."
            : "Você entrou com uma sessão inválida ou sem perfil no sistema. Crie uma conta ou entre com outro e-mail."}
        </p>
        <div className="flex flex-col gap-2">
          {profile ? (
            <Link href="/completar-cadastro">
              <Button type="button" variant="duolingo" fullWidth>
                Completar cadastro
              </Button>
            </Link>
          ) : (
            <Link href="/cadastro?role=student">
              <Button type="button" variant="duolingo" fullWidth>
                Criar conta
              </Button>
            </Link>
          )}
          <a href="/auth/signout" className="block w-full">
            <Button type="button" variant="ghost" fullWidth>
              Fazer login com outra conta
            </Button>
          </a>
        </div>
      </Card>
    );
  }

  return <>{children}</>;
}
