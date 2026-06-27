"use client";



import { useState, useRef, useCallback, useMemo, useEffect } from "react";

import { useRouter } from "next/navigation";

import Link from "next/link";

import { createClient } from "@/lib/supabase/client";

import type { SupabaseConfig } from "@/lib/env";

import { Button } from "@/components/ui/Button";

import { Input } from "@/components/ui/Input";

import { Card } from "@/components/ui/Card";

import { loginSchema, cadastroSchema, teacherCadastroSchema } from "@/lib/validators/auth";

import {
  formatTurma,
  findTurmaByFields,
  uniqueProfessores,
} from "@/lib/data/turma";
import { normalizeTurmaField } from "@/lib/data/normalizeTurma";
import {
  DIAS_CADASTRO,
  TURNOS_CADASTRO,
  PROFESSORES_CADASTRO,
  labelHorarioCadastro,
} from "@/lib/data/signup-turma";

import type { Turma } from "@/types/database";
import type { AuthRole } from "@/components/auth/RolePicker";
import { redirectAfterLogin } from "@/lib/auth/redirect-after-login";
import { formatApiErrorMessage } from "@/lib/supabase/http-error";



const TURNO_LABEL: Record<string, string> = {

  manha: "Manhã",

  tarde: "Tarde",

  noite: "Noite",

};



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

    <div className="space-y-1.5">

      <label className="text-sm font-medium text-foreground">{label}</label>

      <select

        value={value}

        onChange={(e) => onChange(e.target.value)}

        disabled={disabled}

        required={required}

        className="w-full rounded-xl border border-surface-border bg-background px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-accent/50 disabled:opacity-50"

      >

        <option value="">{placeholder}</option>

        {options.map((o) => (

          <option key={o.value} value={o.value}>

            {o.label}

          </option>

        ))}

      </select>

    </div>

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
        setError(formatApiErrorMessage(data));
        setLoading(false);
        return;
      }

      await redirectAfterLogin(supabase, router, role);
    } catch {
      setError("Falha de conexão. Tente novamente.");
    }

    setLoading(false);
  }



  const cadastroHref = `/cadastro?role=${role}`;

  return (

    <Card>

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

        <Input

          label="Senha"

          type="password"

          value={password}

          onChange={(e) => setPassword(e.target.value)}

          placeholder="••••••"

          required

        />

        {error && <p className="text-sm text-red-400">{error}</p>}

        <p className="text-right text-sm">
          <Link href="/recuperar-senha" className="text-accent hover:underline">
            Esqueci minha senha
          </Link>
        </p>

        <Button type="submit" fullWidth size="lg" disabled={loading}>

          {loading ? "Entrando..." : "Entrar"}

        </Button>

        <p className="text-center text-sm text-muted">

          Não tem conta?{" "}

          <Link href={cadastroHref} className="text-accent hover:underline">

            Cadastre-se

          </Link>

        </p>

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
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const supabase = useMemo(
    () => createClient(supabaseUrl, supabaseAnonKey),
    [supabaseUrl, supabaseAnonKey]
  );

  useEffect(() => {
    supabase.rpc("listar_nomes_professores").then(({ data }) => {
      const nomes = Array.isArray(data) ? data : [];
      setProfessorSugestoes(nomes.filter((n): n is string => typeof n === "string"));
    });
  }, [supabase]);

  async function validateProfessorCode(code: string) {
    const trimmed = code.trim();
    if (trimmed.length < 4) {
      setCodeValid(null);
      return;
    }
    setCodeChecking(true);
    const { data, error: rpcError } = await supabase.rpc("validar_codigo_convite", {
      p_code: trimmed,
      p_audience: "teacher",
    });
    setCodeChecking(false);
    if (rpcError) {
      setCodeValid(false);
      return;
    }
    const row = Array.isArray(data) ? data[0] : data;
    setCodeValid(row?.valido === true || row?.valido === "true");
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);

    const parsed = teacherCadastroSchema.safeParse(form);
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? "Dados inválidos");
      setLoading(false);
      return;
    }

    const username = form.email
      .split("@")[0]
      .toLowerCase()
      .replace(/[^a-z0-9_]/g, "")
      .slice(0, 16) || "prof";

    const signupRes = await fetch("/api/auth/signup", {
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

    const signupData = await signupRes.json().catch(() => ({}));

    if (!signupRes.ok) {
      setError(formatApiErrorMessage(signupData));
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
      <p className="text-sm text-center text-muted mb-2">
        Cadastro de <span className="font-medium text-foreground">Professor</span>
      </p>
      <form onSubmit={handleSubmit} className="space-y-4">
        <Input
          label="Código de professor"
          value={form.inviteCode}
          onChange={(e) => {
            const v = e.target.value.toUpperCase();
            setForm({ ...form, inviteCode: v });
            void validateProfessorCode(v);
          }}
          placeholder="PROF2026"
          required
        />
        {codeChecking && (
          <p className="text-sm text-muted">Verificando código...</p>
        )}
        {!codeChecking && codeValid === true && (
          <p className="text-sm text-green-400">Código válido — cadastro de professor</p>
        )}
        {!codeChecking && codeValid === false && (
          <p className="text-sm text-red-400">Código inválido ou expirado</p>
        )}

        <div className="space-y-1.5">
          <Input
            label="Nome de exibição"
            value={form.displayName}
            onChange={(e) => setForm({ ...form, displayName: e.target.value })}
            placeholder="Ex.: Leandro"
            list="professor-nomes"
            required
          />
          <datalist id="professor-nomes">
            {professorSugestoes.map((nome) => (
              <option key={nome} value={nome} />
            ))}
          </datalist>
          {professorSugestoes.length > 0 && (
            <p className="text-xs text-muted">
              Use o mesmo nome das turmas para identificar seus alunos depois.
            </p>
          )}
        </div>

        <Input
          label="E-mail"
          type="email"
          value={form.email}
          onChange={(e) => setForm({ ...form, email: e.target.value })}
          required
        />
        <Input
          label="Senha"
          type="password"
          value={form.password}
          onChange={(e) => setForm({ ...form, password: e.target.value })}
          required
        />
        {error && <p className="text-sm text-red-400">{error}</p>}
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
    <StudentCadastroForm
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

  const [error, setError] = useState("");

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

          setError("Não foi possível carregar as turmas.");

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



  const professores = useMemo(() => {
    const fromDb = uniqueProfessores(turmas);
    const merged = new Set<string>();
    for (const p of PROFESSORES_CADASTRO) merged.add(p);
    for (const p of fromDb) merged.add(p);
    return [...merged].sort((a, b) => a.localeCompare(b, "pt-BR"));
  }, [turmas]);

  const dias = useMemo(() => {
    if (!form.professor) return [];
    return [...DIAS_CADASTRO];
  }, [form.professor]);

  const horarios = useMemo(() => {
    if (!form.professor || !form.dia) return [];
    return TURNOS_CADASTRO.map((turno) => ({
      value: turno,
      label: labelHorarioCadastro(turno, form.dia),
      turmaId:
        findTurmaByFields(turmas, form.professor, form.dia, turno)?.id ?? "",
    }));
  }, [turmas, form.professor, form.dia]);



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

          error: `Erro ao validar: ${rpcError.message}`,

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

    const match = findTurmaByFields(

      turmas,

      form.professor,

      form.dia,

      horario

    );

    setForm((f) => ({

      ...f,

      horario,

      turmaId: match?.id ?? "",

    }));

  }



  async function handleSubmit(e: React.FormEvent) {

    e.preventDefault();

    setError("");

    setLoading(true);



    let turmaId = form.turmaId;

    if (!turmaId && form.professor && form.dia && form.horario) {

      const matched = findTurmaByFields(

        turmas,

        form.professor,

        form.dia,

        form.horario

      );

      turmaId = matched?.id ?? "";

    }



    if (!form.professor || !form.dia || !form.horario) {
      setError("Selecione professor, dia e horário da turma");
      setLoading(false);
      return;
    }

    const parsed = cadastroSchema.safeParse({

      email: form.email,

      password: form.password,

      displayName: form.displayName,

      username: form.username,

      inviteCode: form.inviteCode,

      turmaId,

    });

    if (!parsed.success) {

      setError(parsed.error.issues[0]?.message ?? "Dados inválidos");

      setLoading(false);

      return;

    }



    const codeCheck = await checkInviteCode(form.inviteCode);

    setCodeValid(codeCheck.valid);

    setTurmaNome(codeCheck.turmaNome);



    if (!codeCheck.valid) {

      setError(codeCheck.error ?? "Código inválido");

      setLoading(false);

      return;

    }



    const signupRes = await fetch("/api/auth/signup", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        email: form.email,
        password: form.password,
        username: form.username,
        displayName: form.displayName,
        inviteCode: form.inviteCode.trim(),
        turmaId: turmaId || null,
        professor: form.professor,
        dia: form.dia,
        turno: form.horario,
        role: "student",
      }),
    });

    const signupData = await signupRes.json().catch(() => ({}));

    if (!signupRes.ok) {
      setError(formatApiErrorMessage(signupData));
      setLoading(false);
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

            options={professores.map((p) => ({ value: p, label: `Prof. ${p}` }))}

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

            label="Horário"

            value={form.horario}

            onChange={handleHorarioChange}

            placeholder="Selecione o horário"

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

          label="Nome de exibição"

          value={form.displayName}

          onChange={(e) => setForm({ ...form, displayName: e.target.value })}

          placeholder="Seu nome"

          required

        />

        <Input

          label="Nome de usuário"

          value={form.username}

          onChange={(e) =>

            setForm({

              ...form,

              username: e.target.value.toLowerCase().replace(/[^a-z0-9_]/g, ""),

            })

          }

          placeholder="seu_usuario"

          required

        />

        <Input

          label="E-mail"

          type="email"

          value={form.email}

          onChange={(e) => setForm({ ...form, email: e.target.value })}

          required

        />

        <Input

          label="Senha"

          type="password"

          value={form.password}

          onChange={(e) => setForm({ ...form, password: e.target.value })}

          required

        />

        {error && <p className="text-sm text-red-400">{error}</p>}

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

