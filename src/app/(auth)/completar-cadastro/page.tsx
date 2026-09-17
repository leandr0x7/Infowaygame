"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import {
  DIAS_CADASTRO,
  PROFESSORES_CADASTRO,
  horariosParaDia,
  labelHorarioCadastro,
} from "@/lib/data/signup-turma";
import { inviteCodeHint, logSignupClientFailure } from "@/lib/auth/signup-log";

export default function CompletarCadastroPage() {
  const router = useRouter();
  const [inviteCode, setInviteCode] = useState("INFO2026");
  const [professor, setProfessor] = useState("");
  const [dia, setDia] = useState("");
  const [horario, setHorario] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [checking, setChecking] = useState(true);

  const horarios = useMemo(
    () => (dia ? horariosParaDia(dia) : []),
    [dia]
  );

  useEffect(() => {
    const supabase = createClient();
    supabase.auth.getUser().then(({ data: { user } }) => {
      if (!user) {
        router.replace("/login?role=student");
        return;
      }
      setChecking(false);
    });
  }, [router]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);

    const supabase = createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      logSignupClientFailure("complete-profile", "no_session", {});
      router.replace("/login?role=student");
      return;
    }

    const { data, error: rpcError } = await supabase.rpc(
      "resgatar_codigo_convite",
      {
        p_code: inviteCode.trim(),
        p_turma_id: null,
        p_professor_nome: professor,
        p_dia_semana: dia,
        p_turno: horario,
      }
    );

    setLoading(false);

    if (rpcError) {
      logSignupClientFailure("complete-profile", "redeem_rpc_error", {
        step: "resgatar_codigo_convite",
        inviteCodeHint: inviteCodeHint(inviteCode),
        professor,
        dia,
        horario,
        message: rpcError.message,
        supabaseCode: rpcError.code,
      });
      setError(rpcError.message);
      return;
    }

    const payload = data as { success?: boolean; error?: string };
    if (!payload?.success) {
      logSignupClientFailure("complete-profile", "redeem_rpc_failed", {
        step: "resgatar_codigo_convite",
        inviteCodeHint: inviteCodeHint(inviteCode),
        professor,
        dia,
        horario,
        rpcError: payload?.error,
      });
      setError(payload?.error ?? "Não foi possível vincular a turma.");
      return;
    }

    router.replace("/aprender");
    router.refresh();
  }

  if (checking) {
    return (
      <p className="text-center text-sm text-muted animate-pulse">
        Verificando sessão…
      </p>
    );
  }

  return (
    <Card>
      <h1 className="text-lg font-bold mb-1">Completar cadastro</h1>
      <p className="text-sm text-muted mb-4">
        Informe o código da escola e sua turma para liberar o acesso.
      </p>
      <form onSubmit={handleSubmit} className="space-y-4">
        <Input
          label="Código de acesso"
          value={inviteCode}
          onChange={(e) => setInviteCode(e.target.value.toUpperCase())}
          placeholder="INFO2026"
          required
        />
        <Select
          label="Professor"
          value={professor}
          onChange={(e) => setProfessor(e.target.value)}
          required
        >
          <option value="">Selecione o professor</option>
          {PROFESSORES_CADASTRO.map((p) => (
            <option key={p} value={p}>
              {p}
            </option>
          ))}
        </Select>
        <Select
          label="Dia"
          value={dia}
          onChange={(e) => {
            setDia(e.target.value);
            setHorario("");
          }}
          required
        >
          <option value="">Selecione o dia</option>
          {DIAS_CADASTRO.map((d) => (
            <option key={d} value={d}>
              {d}
            </option>
          ))}
        </Select>
        <Select
          label="Horário"
          value={horario}
          onChange={(e) => setHorario(e.target.value)}
          required
          disabled={!dia}
        >
          <option value="">
            {dia ? "Selecione o horário" : "Escolha o dia primeiro"}
          </option>
          {horarios.map((h) => (
            <option key={h} value={h}>
              {labelHorarioCadastro(h)}
            </option>
          ))}
        </Select>
        {error && <p className="text-sm text-red-400">{error}</p>}
        <Button type="submit" variant="duolingo" fullWidth disabled={loading}>
          {loading ? "Salvando…" : "Concluir cadastro"}
        </Button>
      </form>
    </Card>
  );
}
