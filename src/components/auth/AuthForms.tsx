"use client";



import { useState, useRef, useCallback, useMemo, useEffect } from "react";

import { useRouter } from "next/navigation";

import Link from "next/link";

import { createClient } from "@/lib/supabase/client";

import type { SupabaseConfig } from "@/lib/env";

import { Button } from "@/components/ui/Button";

import { Input, PasswordInput } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";

import { Card } from "@/components/ui/Card";

import { loginSchema, cadastroSchema, teacherCadastroSchema } from "@/lib/validators/auth";

import {
  formatTurma,
} from "@/lib/data/turma";
import {
  DIAS_CADASTRO,
  horariosParaDia,
  labelHorarioCadastro,
  PROFESSORES_CADASTRO,
  PROFESSORES_CADASTRO_EXCLUIDOS,
} from "@/lib/data/signup-turma";

import type { Turma } from "@/types/database";
import type { AuthRole } from "@/components/auth/RolePicker";
import { redirectAfterLogin } from "@/lib/auth/redirect-after-login";
import { lerCursoEscolhido } from "@/lib/curso-escolhido";
import { formatApiErrorMessage, formatSignupApiError } from "@/lib/supabase/http-error";
import { SignupErrorBanner } from "@/components/auth/SignupErrorBanner";
import { CADASTRE_SE_BTN_CLASS } from "@/lib/auth/primeira-visita";
import { StudentCadastroWizard } from "@/components/auth/StudentCadastroWizard";
import { toUserTurmaSelectionError } from "@/lib/auth/signup-user-errors";
import {
  allocateUniqueUsername,
  baseUsernameFromDisplayName,
} from "@/lib/auth/username-from-name";



type CodeValidation = {

  valid: boolean;

  turmaNome: string;

  universal: boolean;

  error?: string;

};



function SelectField({

  label,

  value,

  onChange,

  options,

  placeholder,

  disabled,

  required,

  hint,

}: {

  label: string;

  value: string;

  onChange: (v: string) => void;

  options: { value: string; label: string }[];

  placeholder: string;

  disabled?: boolean;

  required?: boolean;

  hint?: string;

}) {

  return (
    <Select
      label={label}
      hint={hint}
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



export function LoginForm({
  supabaseUrl,
  supabaseAnonKey,
  role,
}: SupabaseConfig & { role: AuthRole }) {

  const [email, setEmail] = useState("");

  const [password, setPassword] = useState("");

  const [error, setError] = useState("");

  const [loading, setLoading] = useState(false);

  const router = useRouter();

  const supabase = useMemo(

    () => createClient(supabaseUrl, supabaseAnonKey),

    [supabaseUrl, supabaseAnonKey]

  );



  async function handleSubmit(e: React.FormEvent) {

    e.preventDefault();

    setError("");

    const parsed = loginSchema.safeParse({ email, password });

    if (!parsed.success) {

      setError(parsed.error.issues[0]?.message ?? "Dados inválidos");

      return;

    }



    setLoading(true);

    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      const data = await res.json().catch(() => ({}));

      if (!res.ok) {
        setError(formatApiErrorMessage(data, res.status));
        setLoading(false);
        return;
      }

      // Conta adm entra no curso escolhido na tela (aluno comum: o banco recusa e segue o curso da turma).
      await supabase.rpc("painel_definir_meu_curso", { p_curso: lerCursoEscolhido() });
      await redirectAfterLogin(supabase, router, role);
    } catch {
      setError("Falha de conexão. Tente novamente.");
    }

    setLoading(false);
  }



  const cadastroHref = `/cadastro?role=${role}`;

  return (

    <Card>
      <h2 className="text-center text-xl font-black text-accent mb-1">
        InfoPlay
      </h2>
      <p className="text-sm text-center text-muted mb-2">
        Entrando como{" "}
        <span className="font-medium text-foreground">
          {role === "teacher" ? "Professor" : "Aluno"}
        </span>
      </p>

      <form onSubmit={handleSubmit} className="space-y-4">

        <Input

          label="E-mail"

          type="email"

          value={email}

          onChange={(e) => setEmail(e.target.value)}

          placeholder="seu@email.com"

          required

        />

        <PasswordInput

          label="Senha"

          value={password}

          onChange={(e) => setPassword(e.target.value)}

          placeholder="••••••"

          required

        />

        {error && <SignupErrorBanner title="Não foi possível entrar" message={error} />}

        <p className="text-right text-sm">
          <Link href="/recuperar-senha" className="text-accent hover:underline">
            Esqueci minha senha
          </Link>
        </p>

        <Button type="submit" fullWidth size="lg" disabled={loading}>

          {loading ? "Entrando..." : "Entrar"}

        </Button>

        <p className="text-center text-sm text-muted">
          Não tem conta?
        </p>
        <Link
          href={cadastroHref}
          className={CADASTRE_SE_BTN_CLASS}
        >
          Cadastre-se
        </Link>

      </form>

    </Card>

  );

}



export function TeacherCadastroForm({
  supabaseUrl,
  supabaseAnonKey,
}: SupabaseConfig) {
  const [form, setForm] = useState({
    email: "",
    password: "",
    displayName: "",
    inviteCode: "",
  });
  const [professorSugestoes, setProfessorSugestoes] = useState<string[]>([]);
  const [codeValid, setCodeValid] = useState<boolean | null>(null);
  const [codeChecking, setCodeChecking] = useState(false);
  const [error, setError] = useState("");
  const [errorTitle, setErrorTitle] = useState<string | undefined>();
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const supabase = useMemo(
    () => createClient(supabaseUrl, supabaseAnonKey),
    [supabaseUrl, supabaseAnonKey]
  );

  useEffect(() => {
    supabase.rpc("listar_nomes_professores").then(({ data }) => {
      const excluded = new Set(
        PROFESSORES_CADASTRO_EXCLUIDOS.map((p) => p.toLowerCase())
      );
      const rename: Record<string, string> = {
        rayane: "Rayanne",
        luiz: "Luis",
      };
      const nomes = Array.isArray(data) ? data : [];
      const limpos = nomes
        .filter((n): n is string => typeof n === "string")
        .map((n) => rename[n.toLowerCase()] ?? n)
        .filter((n) => !excluded.has(n.toLowerCase()));
      const merged = new Set([...PROFESSORES_CADASTRO, ...limpos]);
      setProfessorSugestoes(
        [...merged].sort((a, b) => a.localeCompare(b, "pt-BR"))
      );
    });
  }, [supabase]);

  const validateTeacherCode = useCallback(
    async (code: string) => {
      const trimmed = code.trim();
      if (trimmed.length < 4) {
        setCodeValid(trimmed.length === 0 ? null : false);
        return;
      }
      setCodeChecking(true);
      const { data, error: rpcError } = await supabase.rpc(
        "validar_codigo_convite",
        { p_code: trimmed, p_audience: "teacher" }
      );
      setCodeChecking(false);
      if (rpcError) {
        setCodeValid(false);
        return;
      }
      const row = Array.isArray(data) ? data[0] : data;
      setCodeValid(row?.valido === true || row?.valido === "true");
    },
    [supabase]
  );

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setErrorTitle(undefined);
    setLoading(true);

    const parsed = teacherCadastroSchema.safeParse({
      ...form,
      inviteCode: form.inviteCode.trim(),
    });
    if (!parsed.success) {
      const issue = parsed.error.issues[0];
      setErrorTitle("Dados inválidos");
      setError(issue?.message ?? "Confira os campos e tente novamente.");
      setLoading(false);
      return;
    }

    const username = form.email
      .split("@")[0]
      .toLowerCase()
      .replace(/[^a-z0-9_]/g, "")
      .slice(0, 16) || "prof";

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
          inviteCode: form.inviteCode.trim(),
          role: "teacher",
        }),
      });
    } catch {
      setErrorTitle("Sem conexão");
      setError("Não foi possível contactar o servidor. Verifique sua internet e tente de novo.");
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

    if (signupData.needsEmailConfirmation) {
      setError(
        "Conta criada! Confirme seu e-mail (link enviado) e depois faça login."
      );
      setLoading(false);
      router.push("/login?role=teacher");
      return;
    }

    setLoading(false);
    router.push("/professor");
    router.refresh();
  }

  return (
    <Card>
      <h2 className="text-center text-xl font-black text-accent mb-1">
        InfoPlay
      </h2>
      <p className="text-sm text-center text-muted mb-2">
        Cadastro de <span className="font-medium text-foreground">Professor</span>
      </p>
      <form onSubmit={handleSubmit} className="space-y-4">
        <Input
          label="Código de professor"
          value={form.inviteCode}
          onChange={(e) => {
            const v = e.target.value;
            setForm({ ...form, inviteCode: v });
            setError("");
            void validateTeacherCode(v);
          }}
          onBlur={() => void validateTeacherCode(form.inviteCode)}
          placeholder="03prof"
          autoComplete="off"
          required
        />
        {codeChecking && (
          <p className="text-sm text-muted">Verificando código...</p>
        )}
        {!codeChecking && codeValid === true && (
          <p className="text-sm text-green-400">Código válido para professor.</p>
        )}
        {!codeChecking && codeValid === false && (
          <p className="text-sm text-red-400">Código inválido ou esgotado.</p>
        )}
        <Select
          label="Seu nome"
          value={form.displayName}
          onChange={(e) => setForm({ ...form, displayName: e.target.value })}
          required
          hint="Use o mesmo nome que os alunos escolhem no cadastro."
        >
          <option value="">Selecione o seu nome</option>
          {(professorSugestoes.length > 0
            ? professorSugestoes
            : [...PROFESSORES_CADASTRO].sort((a, b) =>
                a.localeCompare(b, "pt-BR")
              )
          ).map((nome) => (
            <option key={nome} value={nome}>
              {nome}
            </option>
          ))}
        </Select>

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
        {error && <SignupErrorBanner title={errorTitle} message={error} />}
        <Button
          type="submit"
          fullWidth
          size="lg"
          disabled={loading || codeChecking || codeValid !== true}
        >
          {loading ? "Criando conta..." : "Criar conta de professor"}
        </Button>
        <p className="text-center text-sm text-muted">
          Já tem conta?{" "}
          <Link href="/login?role=teacher" className="text-accent hover:underline">
            Entrar
          </Link>
        </p>
      </form>
    </Card>
  );
}

export function CadastroForm({
  supabaseUrl,
  supabaseAnonKey,
  role = "student",
}: SupabaseConfig & { role?: AuthRole }) {
  if (role === "teacher") {
    return (
      <TeacherCadastroForm
        supabaseUrl={supabaseUrl}
        supabaseAnonKey={supabaseAnonKey}
      />
    );
  }

  return (
    <StudentCadastroWizard
      supabaseUrl={supabaseUrl}
      supabaseAnonKey={supabaseAnonKey}
    />
  );
}

function StudentCadastroForm({ supabaseUrl, supabaseAnonKey }: SupabaseConfig) {
  const [form, setForm] = useState({

    email: "",

    password: "",

    displayName: "",

    username: "",

    inviteCode: "",

    professor: "",

    dia: "",

    horario: "",

    turmaId: "",

  });

  const [turmas, setTurmas] = useState<Turma[]>([]);

  const [turmasLoading, setTurmasLoading] = useState(true);

  const [usernameLoading, setUsernameLoading] = useState(false);

  const [error, setError] = useState("");
  const [errorTitle, setErrorTitle] = useState<string | undefined>();

  const [codeValid, setCodeValid] = useState<boolean | null>(null);

  const [turmaNome, setTurmaNome] = useState("");

  const [codeChecking, setCodeChecking] = useState(false);

  const [loading, setLoading] = useState(false);

  const router = useRouter();

  const validateRequestId = useRef(0);

  const supabase = useMemo(

    () => createClient(supabaseUrl, supabaseAnonKey),

    [supabaseUrl, supabaseAnonKey]

  );



  useEffect(() => {

    let cancelled = false;

    async function loadTurmas() {

      const { data, error: turmasError } = await supabase

        .from("turmas")

        .select("*")

        .order("professor_nome")

        .order("dia_semana");



      if (!cancelled) {

        if (turmasError) {
          setErrorTitle("Turmas indisponíveis");
          setError("Não foi possível carregar as turmas. Recarregue a página ou tente mais tarde.");

        } else {

          setTurmas((data ?? []) as Turma[]);

        }

        setTurmasLoading(false);

      }

    }

    loadTurmas();

    return () => {

      cancelled = true;

    };

  }, [supabase]);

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
          if (!cancelled) {
            setForm((f) => ({ ...f, username: allocated }));
          }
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

  const professores = useMemo(() => {
    // Lista fixa do cadastro — não puxa Rayane/Luiz/Maria/VerifyProf do banco
    return [...PROFESSORES_CADASTRO].sort((a, b) =>
      a.localeCompare(b, "pt-BR")
    );
  }, []);

  const dias = useMemo(() => {
    if (!form.professor) return [];
    return [...DIAS_CADASTRO];
  }, [form.professor]);

  const horarios = useMemo(() => {
    if (!form.professor || !form.dia) return [];
    return horariosParaDia(form.dia).map((value) => ({
      value,
      label: labelHorarioCadastro(value),
    }));
  }, [form.professor, form.dia]);



  const turmaSelecionada = useMemo(

    () => turmas.find((t) => t.id === form.turmaId) ?? null,

    [turmas, form.turmaId]

  );



  const checkInviteCode = useCallback(

    async (code: string): Promise<CodeValidation> => {

      const trimmed = code.trim();

      if (trimmed.length < 4) {

        return {

          valid: false,

          turmaNome: "",

          universal: false,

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
          turmaNome: "",
          universal: false,
          error: "Não foi possível validar o código INFO2026. Tente novamente.",
        };
      }



      const row = Array.isArray(data) ? data[0] : data;

      const valid = row?.valido === true || row?.valido === "true";

      const universal =

        row?.universal === true || row?.universal === "true";



      return {

        valid,

        turmaNome: row?.turma_nome ?? "",

        universal,

        error: valid ? undefined : "Código inválido, expirado ou esgotado",

      };

    },

    [supabase]

  );



  async function validateCodeLive(code: string) {

    const requestId = ++validateRequestId.current;



    if (code.trim().length < 4) {

      setCodeValid(null);

      setTurmaNome("");

      setCodeChecking(false);

      return;

    }



    setCodeChecking(true);

    const result = await checkInviteCode(code);



    if (requestId !== validateRequestId.current) return;



    setCodeValid(result.valid);

    setTurmaNome(result.turmaNome);

    setCodeChecking(false);

    if (!result.valid && result.error) {

      setError(result.error);

    } else {

      setError("");

    }

  }



  function handleProfessorChange(professor: string) {

    setForm((f) => ({

      ...f,

      professor,

      dia: "",

      horario: "",

      turmaId: "",

    }));

  }



  function handleDiaChange(dia: string) {

    setForm((f) => ({

      ...f,

      dia,

      horario: "",

      turmaId: "",

    }));

  }



  function handleHorarioChange(horario: string) {
    setForm((f) => ({
      ...f,
      horario,
      turmaId: "",
    }));
  }



  async function handleSubmit(e: React.FormEvent) {

    e.preventDefault();

    setError("");
    setErrorTitle(undefined);
    setLoading(true);



    const turmaId: string | null = null;

    if (!form.professor || !form.dia || !form.horario) {
      setErrorTitle("Turma não selecionada");
      setError(toUserTurmaSelectionError());
      setLoading(false);
      return;
    }

    let username = form.username.trim();
    if (!username) {
      try {
        username = await allocateUniqueUsername(
          form.displayName,
          async (u) => {
            const { data } = await supabase.rpc("username_disponivel", {
              p_username: u,
            });
            return data === true;
          }
        );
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

      inviteCode: form.inviteCode,

      turmaId,

    });

    if (!parsed.success) {
      const issue = parsed.error.issues[0];
      setErrorTitle("Dados inválidos");
      setError(issue?.message ?? "Confira os campos e tente novamente.");
      setLoading(false);
      return;
    }



    const codeCheck = await checkInviteCode(form.inviteCode);

    setCodeValid(codeCheck.valid);

    setTurmaNome(codeCheck.turmaNome);



    if (!codeCheck.valid) {
      setErrorTitle("Código inválido");
      setError(codeCheck.error ?? "Código INFO2026 inválido ou expirado. Confira com seu professor.");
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
          inviteCode: form.inviteCode.trim(),
          turmaId: turmaId || null,
          professor: form.professor,
          dia: form.dia,
          turno: form.horario,
          role: "student",
        }),
      });
    } catch {
      setErrorTitle("Sem conexão");
      setError("Não foi possível contactar o servidor. Verifique sua internet e tente de novo.");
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
      <p className="text-sm text-center text-muted mb-2">
        Cadastro de <span className="font-medium text-foreground">Aluno</span>
      </p>

      <form onSubmit={handleSubmit} className="space-y-4">

        <Input

          label="Código de acesso"

          value={form.inviteCode}

          onChange={(e) => {

            const v = e.target.value.toUpperCase();

            setForm({ ...form, inviteCode: v });

            setError("");

            validateCodeLive(v);

          }}

          onBlur={() => validateCodeLive(form.inviteCode)}

          placeholder="INFO2026"

          required

        />

        {codeChecking && (

          <p className="text-sm text-muted">Verificando código...</p>

        )}

        {!codeChecking && codeValid === true && (

          <p className="text-sm text-green-400">{turmaNome}</p>

        )}

        {!codeChecking && codeValid === false && (

          <p className="text-sm text-red-400">Código inválido ou expirado</p>

        )}



        <fieldset

          className="space-y-4 border-t border-surface-border pt-4"

          disabled={!codeValid || turmasLoading}

        >

          <legend className="text-sm font-semibold px-1">Sua turma</legend>



          <SelectField

            label="Professor"

            value={form.professor}

            onChange={handleProfessorChange}

            placeholder="Selecione o professor"

            options={professores.map((p) => ({ value: p, label: `Professor ${p}` }))}

            required

          />



          <SelectField

            label="Dia"

            value={form.dia}

            onChange={handleDiaChange}

            placeholder="Selecione o dia"

            options={dias.map((d) => ({ value: d, label: d }))}

            disabled={!form.professor}

            required

          />



          <SelectField

            label="Horário que inicia a aula"

            value={form.horario}

            onChange={handleHorarioChange}

            placeholder="Selecione o horário de início"

            options={horarios.map((h) => ({

              value: h.value,

              label: h.label,

            }))}

            disabled={!form.dia}

            required

          />



          {turmaSelecionada && (

            <p className="text-sm text-muted">

              Turma: {formatTurma(turmaSelecionada)}

            </p>

          )}

        </fieldset>



        <Input

          label="Nome completo"

          value={form.displayName}

          onChange={(e) => setForm({ ...form, displayName: e.target.value })}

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
              usernameLoading && !form.username
                ? "Gerando…"
                : form.username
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

        {error && <SignupErrorBanner title={errorTitle} message={error} />}

        <Button

          type="submit"

          fullWidth

          size="lg"

          disabled={loading || codeChecking || turmasLoading || !codeValid}

        >

          {loading ? "Criando conta..." : "Criar conta"}

        </Button>

        <p className="text-center text-sm text-muted">

          Já tem conta?{" "}

          <Link href="/login?role=student" className="text-accent hover:underline">

            Entrar

          </Link>

        </p>

      </form>

    </Card>

  );

}

