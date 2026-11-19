"use client";

import { useState, useCallback, useMemo, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import type { SupabaseConfig } from "@/lib/env";
import { Button } from "@/components/ui/Button";
import { Input, PasswordInput } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { Card } from "@/components/ui/Card";
import { cadastroSchema } from "@/lib/validators/auth";
import {
  CODIGO_CADASTRO_ALUNO,
  DIAS_CADASTRO,
  horariosParaDia,
  labelHorarioCadastro,
  PROFESSORES_CADASTRO,
} from "@/lib/data/signup-turma";
import { formatSignupApiError } from "@/lib/supabase/http-error";
import { SignupErrorBanner } from "@/components/auth/SignupErrorBanner";
import { toUserTurmaSelectionError } from "@/lib/auth/signup-user-errors";
import {
  allocateUniqueUsername,
  baseUsernameFromDisplayName,
} from "@/lib/auth/username-from-name";

type Step = 2 | 3;

function SelectField({
  label,
  value,
  onChange,
  options,
  placeholder,
  disabled,
  required,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  options: { value: string; label: string }[];
  placeholder: string;
  disabled?: boolean;
  required?: boolean;
}) {
  return (
    <Select
      label={label}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      disabled={disabled}
      required={required}
    >
      <option value="">{placeholder}</option>
      {options.map((o) => (
        <option key={o.value} value={o.value}>
          {o.label}
        </option>
      ))}
    </Select>
  );
}

const STEPS = [
  { n: 2 as const, label: "Turma", display: 1 },
  { n: 3 as const, label: "Conta", display: 2 },
];

export function StudentCadastroWizard({
  supabaseUrl,
  supabaseAnonKey,
}: SupabaseConfig) {
  const [step, setStep] = useState<Step>(2);
  const [form, setForm] = useState({
    email: "",
    password: "",
    displayName: "",
    username: "",
    inviteCode: CODIGO_CADASTRO_ALUNO,
    curso: "informatica",
    professor: "",
    dia: "",
    horario: "",
  });
  const [usernameLoading, setUsernameLoading] = useState(false);
  const [error, setError] = useState("");
  const [errorTitle, setErrorTitle] = useState<string | undefined>();
  const [codeValid, setCodeValid] = useState<boolean | null>(true);
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const supabase = useMemo(
    () => createClient(supabaseUrl, supabaseAnonKey),
    [supabaseUrl, supabaseAnonKey]
  );

  useEffect(() => {
    const name = form.displayName.trim();
    if (name.split(/\s+/).filter(Boolean).length < 2) {
      setForm((f) => (f.username ? { ...f, username: "" } : f));
      return;
    }
    let cancelled = false;
    const timer = setTimeout(() => {
      void (async () => {
        setUsernameLoading(true);
        const preview = baseUsernameFromDisplayName(name);
        setForm((f) => ({ ...f, username: preview }));
        try {
          const allocated = await allocateUniqueUsername(name, async (u) => {
            const { data } = await supabase.rpc("username_disponivel", {
              p_username: u,
            });
            return data === true;
          });
          if (!cancelled) setForm((f) => ({ ...f, username: allocated }));
        } catch {
          if (!cancelled) {
            setForm((f) => ({
              ...f,
              username: baseUsernameFromDisplayName(name),
            }));
          }
        } finally {
          if (!cancelled) setUsernameLoading(false);
        }
      })();
    }, 350);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [form.displayName, supabase]);

  // Cursos abertos no cadastro + professores de cada curso (banco). Sem a tabela ainda → só Informática.
  const [cursos, setCursos] = useState<{ slug: string; nome: string; emoji: string }[]>([]);
  const [profsPorCurso, setProfsPorCurso] = useState<Record<string, string[]>>({});
  useEffect(() => {
    void (async () => {
      const [{ data: c }, { data: pc }] = await Promise.all([
        supabase.from("cursos").select("slug, nome, emoji").eq("ativo", true).order("ordem"),
        supabase.from("professores_curso").select("nome, curso_slug").eq("ativo", true),
      ]);
      setCursos((c as { slug: string; nome: string; emoji: string }[] | null) ?? []);
      const mapa: Record<string, string[]> = {};
      for (const r of (pc as { nome: string; curso_slug: string }[] | null) ?? []) {
        (mapa[r.curso_slug] ??= []).push(r.nome);
      }
      setProfsPorCurso(mapa);
    })();
  }, [supabase]);
  const cursoNome = cursos.find((c) => c.slug === form.curso)?.nome ?? "Informática";

  const professores = useMemo(
    () =>
      [...(profsPorCurso[form.curso] ?? (form.curso === "informatica" ? PROFESSORES_CADASTRO : []))].sort((a, b) =>
        a.localeCompare(b, "pt-BR")
      ),
    [profsPorCurso, form.curso]
  );
  const dias = useMemo(
    () => (form.professor ? [...DIAS_CADASTRO] : []),
    [form.professor]
  );
  const horarios = useMemo(() => {
    if (!form.professor || !form.dia) return [];
    return horariosParaDia(form.dia).map((value) => ({
      value,
      label: labelHorarioCadastro(value),
    }));
  }, [form.professor, form.dia]);

  const checkInviteCode = useCallback(
    async (code: string) => {
      const trimmed = code.trim();
      if (trimmed.length < 4) {
        return {
          valid: false,
          error: "Código muito curto",
        };
      }
      const { data, error: rpcError } = await supabase.rpc(
        "validar_codigo_convite",
        { p_code: trimmed, p_audience: "student" }
      );
      if (rpcError) {
        return {
          valid: false,
          error: "Não foi possível validar o código. Tente novamente.",
        };
      }
      const row = Array.isArray(data) ? data[0] : data;
      const valid = row?.valido === true || row?.valido === "true";
      return {
        valid,
        error: valid ? undefined : "Código inválido, expirado ou esgotado",
      };
    },
    [supabase]
  );

  useEffect(() => {
    void (async () => {
      const result = await checkInviteCode(CODIGO_CADASTRO_ALUNO);
      setCodeValid(result.valid);
      if (!result.valid && result.error) setError(result.error);
    })();
  }, [checkInviteCode]);

  function goNext() {
    setError("");
    setErrorTitle(undefined);
    if (step === 2) {
      if (!form.professor || !form.dia || !form.horario) {
        setErrorTitle("Turma incompleta");
        setError(toUserTurmaSelectionError());
        return;
      }
      setStep(3);
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (step !== 3) {
      goNext();
      return;
    }
    setError("");
    setErrorTitle(undefined);
    setLoading(true);

    if (!form.professor || !form.dia || !form.horario) {
      setErrorTitle("Turma não selecionada");
      setError(toUserTurmaSelectionError());
      setLoading(false);
      setStep(2);
      return;
    }

    let username = form.username.trim();
    if (!username) {
      try {
        username = await allocateUniqueUsername(form.displayName, async (u) => {
          const { data } = await supabase.rpc("username_disponivel", {
            p_username: u,
          });
          return data === true;
        });
        setForm((f) => ({ ...f, username }));
      } catch {
        username = baseUsernameFromDisplayName(form.displayName);
      }
    }

    const parsed = cadastroSchema.safeParse({
      email: form.email,
      password: form.password,
      displayName: form.displayName,
      username,
      inviteCode: CODIGO_CADASTRO_ALUNO,
      turmaId: null,
    });
    if (!parsed.success) {
      const issue = parsed.error.issues[0];
      setErrorTitle("Dados inválidos");
      setError(issue?.message ?? "Confira os campos e tente novamente.");
      setLoading(false);
      return;
    }

    const codeCheck = await checkInviteCode(CODIGO_CADASTRO_ALUNO);
    setCodeValid(codeCheck.valid);
    if (!codeCheck.valid) {
      setErrorTitle("Código inválido");
      setError(codeCheck.error ?? "Código inválido ou expirado.");
      setLoading(false);
      return;
    }

    let signupRes: Response;
    try {
      signupRes = await fetch("/api/auth/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: form.email,
          password: form.password,
          username,
          displayName: form.displayName,
          inviteCode: CODIGO_CADASTRO_ALUNO,
          turmaId: null,
          professor: form.professor,
          dia: form.dia,
          turno: form.horario,
          role: "student",
        }),
      });
    } catch {
      setErrorTitle("Sem conexão");
      setError(
        "Não foi possível contactar o servidor. Verifique sua internet e tente de novo."
      );
      setLoading(false);
      return;
    }

    const signupData = await signupRes.json().catch(() => ({}));
    if (!signupRes.ok) {
      const { title, message } = formatSignupApiError(signupData);
      setErrorTitle(title);
      setError(message);
      setLoading(false);
      return;
    }
    if (signupData.needsCompletarCadastro) {
      setErrorTitle("Conta criada — falta a turma");
      setError(
        typeof signupData.message === "string"
          ? signupData.message
          : "Sua conta foi criada, mas a turma não foi vinculada. Faça login e complete o cadastro."
      );
      setLoading(false);
      router.push("/login?role=student&completar=1");
      return;
    }
    if (signupData.needsEmailConfirmation) {
      setError(
        "Conta criada! Confirme seu e-mail (link enviado) e depois faça login."
      );
      setLoading(false);
      router.push("/login?role=student");
      return;
    }
    setLoading(false);
    router.push("/aprender");
    router.refresh();
  }

  return (
    <Card>
      <h2 className="text-center text-xl font-black text-accent mb-1">
        InfoPlay
      </h2>
      <p className="text-sm text-center text-muted mb-3">
        Cadastro de{" "}
        <span className="font-medium text-foreground">Aluno</span>
      </p>

      <div className="mb-5 flex items-center gap-1">
        {STEPS.map((s, i) => (
          <div key={s.n} className="flex flex-1 items-center gap-1">
            <div
              className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-bold ${
                step === s.n
                  ? "bg-accent text-white"
                  : step > s.n
                    ? "bg-accent/30 text-accent"
                    : "bg-surface-elevated text-muted border border-surface-border"
              }`}
            >
              {s.display}
            </div>
            <span
              className={`hidden text-[11px] font-medium sm:inline ${
                step === s.n ? "text-foreground" : "text-muted"
              }`}
            >
              {s.label}
            </span>
            {i < STEPS.length - 1 && (
              <div
                className={`mx-1 h-0.5 flex-1 rounded ${
                  step > s.n ? "bg-accent/50" : "bg-surface-border"
                }`}
              />
            )}
          </div>
        ))}
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        {step === 2 && (
          <>
            {cursos.length > 1 && (
              <SelectField
                label="Curso"
                value={form.curso}
                onChange={(curso) =>
                  setForm((f) => ({ ...f, curso: curso || "informatica", professor: "", dia: "", horario: "" }))
                }
                placeholder="Selecione o curso"
                options={cursos.map((c) => ({ value: c.slug, label: `${c.emoji} ${c.nome}` }))}
                required
              />
            )}
            <p className="text-sm text-muted">
              Turma de {cursoNome} — escolha professor, dia e horário.
            </p>
            <SelectField
              label="Professor"
              value={form.professor}
              onChange={(professor) =>
                setForm((f) => ({
                  ...f,
                  professor,
                  dia: "",
                  horario: "",
                }))
              }
              placeholder="Selecione o professor"
              options={professores.map((p) => ({
                value: p,
                label: `Professor ${p}`,
              }))}
              required
            />
            <SelectField
              label="Dia"
              value={form.dia}
              onChange={(dia) =>
                setForm((f) => ({ ...f, dia, horario: "" }))
              }
              placeholder="Selecione o dia"
              options={dias.map((d) => ({ value: d, label: d }))}
              disabled={!form.professor}
              required
            />
            <SelectField
              label="Horário que inicia a aula"
              value={form.horario}
              onChange={(horario) => setForm((f) => ({ ...f, horario }))}
              placeholder="Selecione o horário de início"
              options={horarios.map((h) => ({
                value: h.value,
                label: h.label,
              }))}
              disabled={!form.dia}
              required
            />
          </>
        )}

        {step === 3 && (
          <>
            <p className="text-sm text-muted">
              Crie sua conta para entrar no InfoPlay.
            </p>
            <Input
              label="Nome completo"
              value={form.displayName}
              onChange={(e) =>
                setForm({ ...form, displayName: e.target.value })
              }
              placeholder="Seu nome e sobrenome"
              required
            />
            <div className="space-y-1.5">
              <label className="text-sm font-medium text-foreground">
                Nome de usuário
              </label>
              <input
                type="text"
                value={
                  usernameLoading && !form.username ? "Gerando…" : form.username
                }
                readOnly
                tabIndex={-1}
                className="w-full rounded-xl border border-surface-border bg-surface-elevated/50 px-4 py-2.5 text-sm font-mono text-muted"
                aria-live="polite"
              />
              <p className="text-xs text-muted">
                {form.username
                  ? `@${form.username}`
                  : "Preencha o nome completo para gerar"}
                {form.username.includes(".")
                  ? " · ponto + inicial porque esse nome já existia"
                  : ""}
              </p>
            </div>
            <Input
              label="E-mail"
              type="email"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              required
            />
            <PasswordInput
              label="Crie uma senha"
              autoComplete="new-password"
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              required
            />
          </>
        )}

        {error && <SignupErrorBanner title={errorTitle} message={error} />}

        <div className="flex gap-2">
          {step === 3 && (
            <Button
              type="button"
              variant="ghost"
              className="flex-1"
              onClick={() => {
                setError("");
                setStep(2);
              }}
            >
              Voltar
            </Button>
          )}
          <Button
            type="submit"
            fullWidth
            size="lg"
            className="flex-[2]"
            disabled={loading || codeValid === false}
          >
            {loading
              ? "Criando conta..."
              : step === 3
                ? "Criar conta"
                : "Continuar"}
          </Button>
        </div>

        <p className="text-center text-sm text-muted">
          Já tem conta?{" "}
          <Link
            href="/login?role=student"
            className="text-accent hover:underline"
          >
            Entrar
          </Link>
        </p>
      </form>
    </Card>
  );
}
