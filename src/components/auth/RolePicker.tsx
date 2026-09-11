"use client";

import Link from "next/link";
import { GraduationCap, BookOpen } from "@/lib/icons/game";
import { Card } from "@/components/ui/Card";

type AuthRole = "student" | "teacher";

interface RolePickerProps {
  mode: "login" | "cadastro";
}

const ROLE_CONFIG: Record<
  AuthRole,
  { label: string; description: string; icon: typeof GraduationCap }
> = {
  student: {
    label: "Aluno",
    description: "Aprenda, faça quizzes e suba no ranking",
    icon: BookOpen,
  },
  teacher: {
    label: "Professor",
    description: "Gerencie turmas, questões e atividades",
    icon: GraduationCap,
  },
};

export function RolePicker({ mode }: RolePickerProps) {
  const basePath = mode === "login" ? "/login" : "/cadastro";
  const title =
    mode === "login" ? "Como você quer entrar?" : "Como você quer se cadastrar?";

  return (
    <div className="space-y-4">
      <p className="text-center text-sm text-muted">{title}</p>
      <div className="grid gap-3">
        {(["student", "teacher"] as const).map((role) => {
          const cfg = ROLE_CONFIG[role];
          const Icon = cfg.icon;
          return (
            <Link key={role} href={`${basePath}?role=${role}`}>
              <Card className="flex items-center gap-4 p-4 hover:border-accent/50 transition-colors cursor-pointer">
                <div className="h-12 w-12 rounded-xl bg-accent/10 flex items-center justify-center shrink-0">
                  <Icon size={24} className="text-accent" />
                </div>
                <div className="text-left">
                  <p className="font-semibold">{cfg.label}</p>
                  <p className="text-sm text-muted">{cfg.description}</p>
                </div>
              </Card>
            </Link>
          );
        })}
      </div>
      {mode === "login" ? (
        <div className="space-y-2">
          <p className="text-center text-sm text-muted">Não tem conta?</p>
          <Link
            href="/cadastro"
            className="animate-cadastre-pulse inline-flex w-full items-center justify-center rounded-xl bg-accent px-4 py-3 text-base font-black text-white shadow-lg shadow-accent/30 hover:brightness-110"
          >
            Cadastre-se
          </Link>
        </div>
      ) : (
        <p className="text-center text-sm text-muted">
          Já tem conta?{" "}
          <Link href="/login" className="text-accent hover:underline">
            Entrar
          </Link>
        </p>
      )}
    </div>
  );
}

export function parseAuthRole(value: string | null | undefined): AuthRole | null {
  if (value === "student" || value === "teacher") return value;
  return null;
}

export type { AuthRole };
