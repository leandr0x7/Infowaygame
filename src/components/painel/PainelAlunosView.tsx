"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import {
  DIAS_CADASTRO,
  PROFESSORES_CADASTRO,
  horariosParaDia,
  labelHorarioCadastro,
} from "@/lib/data/signup-turma";
import {
  painelApagarAlunoDb,
  painelAtualizarAluno,
  painelListarAlunos,
  painelListarTurmas,
  painelSetPontosArena,
  type PainelAluno,
  type PainelPerfilPapel,
  type PainelTurma,
} from "@/lib/data/painel";
import {
  isValidAdminUsername,
  normalizeUsernameInput,
} from "@/lib/auth/username-from-name";

const TURNO_LEGADO: Record<string, string> = {
  manha: "08:00",
  tarde: "14:00",
  noite: "19:30",
};

function normalizeTurno(turno: string | null | undefined, dia: string): string {
  const raw = turno?.trim() || "08:00";
  const mapped = TURNO_LEGADO[raw.toLowerCase()] ?? raw;
  const opts = horariosParaDia(dia);
  return opts.includes(mapped) ? mapped : opts[0] ?? "08:00";
}

function normalizeProfessor(nome: string | null | undefined): string {
  if (nome && (PROFESSORES_CADASTRO as readonly string[]).includes(nome)) {
    return nome;
  }
  return PROFESSORES_CADASTRO[0];
}

function normalizeDia(dia: string | null | undefined): string {
  if (dia && (DIAS_CADASTRO as readonly string[]).includes(dia as (typeof DIAS_CADASTRO)[number])) {
    return dia;
  }
  return "Seg";
}

export function PainelAlunosView() {
  const supabase = useMemo(() => createClient(), []);
  const [aba, setAba] = useState<PainelPerfilPapel>("student");
  const [busca, setBusca] = useState("");
  const [buscaDebounced, setBuscaDebounced] = useState("");
  const [turmaId, setTurmaId] = useState("");
  const [turmas, setTurmas] = useState<PainelTurma[]>([]);
  const [alunos, setAlunos] = useState<PainelAluno[]>([]);
  const [loading, setLoading] = useState(true);
  const [erro, setErro] = useState("");
  const [msg, setMsg] = useState("");
  const [edit, setEdit] = useState<PainelAluno | null>(null);
  const [confirmUser, setConfirmUser] = useState("");
  const [saving, setSaving] = useState(false);
  const editPanelRef = useRef<HTMLDivElement>(null);

  const [displayName, setDisplayName] = useState("");
  const [nomeCompleto, setNomeCompleto] = useState("");
  const [username, setUsername] = useState("");
  const [professor, setProfessor] = useState("");
  const [dia, setDia] = useState("Seg");
  const [turno, setTurno] = useState("08:00");
  const [pontos, setPontos] = useState("0");
  const isProfessor = aba === "teacher";

  useEffect(() => {
    const t = window.setTimeout(() => setBuscaDebounced(busca), 300);
    return () => window.clearTimeout(t);
  }, [busca]);

  const carregar = useCallback(async () => {
    setLoading(true);
    setErro("");
    try {
      const [a, t] = await Promise.all([
        painelListarAlunos(supabase, {
          busca: buscaDebounced || undefined,
          turmaId: aba === "student" ? turmaId || null : null,
          role: aba,
        }),
        painelListarTurmas(supabase),
      ]);
      setAlunos(Array.isArray(a) ? a : []);
      setTurmas(Array.isArray(t) ? t : []);
    } catch (e) {
      setErro(e instanceof Error ? e.message : "Falha ao listar perfis");
    } finally {
      setLoading(false);
    }
  }, [supabase, buscaDebounced, turmaId, aba]);

  useEffect(() => {
    void carregar();
  }, [carregar]);

  useEffect(() => {
    if (!edit) return;
    editPanelRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }, [edit]);

  function abrirEdit(a: PainelAluno) {
    const d = normalizeDia(a.dia_semana);
    setEdit(a);
    setDisplayName(a.display_name ?? "");
    setNomeCompleto(a.nome_completo ?? "");
    setUsername(a.username ?? "");
    setProfessor(normalizeProfessor(a.professor_nome));
    setDia(d);
    setTurno(normalizeTurno(a.turno, d));
    setPontos(String(a.pontos_temporada ?? 0));
    setConfirmUser("");
    setMsg("");
    setErro("");
  }

  async function salvar() {
    if (!edit) return;
    setSaving(true);
    setErro("");
    setMsg("");
    try {
      const nextUsername = normalizeUsernameInput(username);
      if (!isValidAdminUsername(nextUsername)) {
        setErro("O @ precisa ter 1–20 caracteres (letras minúsculas, números e _).");
        setSaving(false);
        return;
      }
      const pontosN = Number.parseInt(pontos, 10);
      if (!Number.isFinite(pontosN) || pontosN < 0) {
        setErro("Pontos da Arena precisam ser um inteiro ≥ 0.");
        setSaving(false);
        return;
      }
      await painelAtualizarAluno(supabase, {
        profileId: edit.id,
        displayName,
        nomeCompleto,
        professorNome: isProfessor ? undefined : professor,
        diaSemana: isProfessor ? undefined : dia,
        turno: isProfessor ? undefined : turno,
        username: nextUsername,
      });
      if (pontosN !== (edit.pontos_temporada ?? 0)) {
        await painelSetPontosArena(supabase, edit.id, pontosN);
      }
      setMsg(isProfessor ? "Professor atualizado." : "Aluno atualizado.");
      setEdit(null);
      await carregar();
    } catch (e) {
      setErro(e instanceof Error ? e.message : "Erro ao salvar");
    } finally {
      setSaving(false);
    }
  }

  async function apagar() {
    if (!edit) return;
    if (confirmUser.trim() !== edit.username) {
      setErro("Digite o username exatamente para confirmar a exclusão.");
      return;
    }
    setSaving(true);
    setErro("");
    try {
      await painelApagarAlunoDb(supabase, edit.id);
      const res = await fetch("/api/painel/delete-user", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ profileId: edit.id }),
      });
      if (!res.ok) {
        const body = (await res.json().catch(() => null)) as {
          error?: string;
        } | null;
        // Profile já removido; Auth pode falhar sem service role
        console.warn("delete-user auth:", body?.error);
      }
      setMsg(`Aluno ${edit.username} removido do perfil.`);
      setEdit(null);
      await carregar();
    } catch (e) {
      setErro(e instanceof Error ? e.message : "Erro ao apagar");
    } finally {
      setSaving(false);
    }
  }

  const horarios = horariosParaDia(dia);

  const turmasById = useMemo(() => {
    const map = new Map<string, PainelTurma>();
    for (const t of turmas) map.set(t.id, t);
    return map;
  }, [turmas]);

  const alunosPorTurma = useMemo(() => {
    type Grupo = { key: string; label: string; alunos: PainelAluno[] };
    if (isProfessor) {
      return [
        {
          key: "professores",
          label: "Contas de professor",
          alunos: [...alunos].sort((a, b) =>
            a.display_name.localeCompare(b.display_name, "pt-BR")
          ),
        },
      ] satisfies Grupo[];
    }
    const groups = new Map<string, Grupo>();

    for (const a of alunos) {
      const key = a.turma_id ?? "__sem_turma__";
      let g = groups.get(key);
      if (!g) {
        const t = a.turma_id ? turmasById.get(a.turma_id) : null;
        const label = t
          ? `${t.professor_nome} · ${t.dia_semana} · ${t.turno}`
          : a.turma_id
            ? `${a.professor_nome ?? "Turma"} · ${a.dia_semana ?? "—"} · ${a.turno ?? ""}`
            : "Sem turma";
        g = { key, label, alunos: [] };
        groups.set(key, g);
      }
      g.alunos.push(a);
    }

    return [...groups.values()].sort((a, b) =>
      a.label.localeCompare(b.label, "pt-BR")
    );
  }, [alunos, turmasById, isProfessor]);

  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-xl font-bold">
          {isProfessor ? "Professores" : "Alunos"}
        </h2>
        <p className="text-sm text-muted">
          {isProfessor
            ? "Edite nome, @ e pontos da Arena dos professores."
            : "Edite nome, @, turma, pontos da Arena ou apague contas (confirmação por username)."}
        </p>
      </div>

      <div className="flex flex-wrap gap-2">
        {(
          [
            { id: "student" as const, label: "Alunos" },
            { id: "teacher" as const, label: "Professores" },
          ] as const
        ).map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => {
              setAba(t.id);
              setEdit(null);
              setTurmaId("");
              setMsg("");
              setErro("");
            }}
            className={`rounded-full px-3 py-1.5 text-xs font-semibold border transition-colors ${
              aba === t.id
                ? "border-accent bg-accent/15 text-accent"
                : "border-surface-border text-muted hover:text-foreground"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      <Card className="flex flex-col gap-2 sm:flex-row sm:items-end">
        <label className="flex-1 text-xs">
          Busca
          <input
            className="mt-1 w-full rounded-lg border border-surface-border bg-background px-3 py-2 text-sm"
            value={busca}
            onChange={(e) => setBusca(e.target.value)}
            placeholder="Nome, username ou ID"
          />
        </label>
        {!isProfessor ? (
          <label className="flex-1 text-xs">
            Turma
            <select
              className="mt-1 w-full rounded-lg border border-surface-border bg-background px-3 py-2 text-sm"
              value={turmaId}
              onChange={(e) => setTurmaId(e.target.value)}
            >
              <option value="">Todas</option>
              {turmas.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.professor_nome} · {t.dia_semana} · {t.turno} ({t.alunos})
                </option>
              ))}
            </select>
          </label>
        ) : null}
        <Button type="button" onClick={() => void carregar()} disabled={loading}>
          Filtrar
        </Button>
      </Card>

      {erro && !edit && <p className="text-sm text-red-400">{erro}</p>}
      {msg && <p className="text-sm text-[#58cc02]">{msg}</p>}

      {loading ? (
        <p className="text-sm text-muted">Carregando…</p>
      ) : (
        <div className="space-y-4">
          {alunos.length > 0 && alunosPorTurma.map((grupo) => (
            <div key={grupo.key} className="space-y-2">
              <div className="flex items-baseline justify-between gap-2 px-0.5">
                <h3 className="text-sm font-bold text-foreground">
                  {grupo.label}
                </h3>
                <span className="text-[11px] text-muted tabular-nums">
                  {grupo.alunos.length}{" "}
                  {isProfessor
                    ? grupo.alunos.length === 1
                      ? "professor"
                      : "professores"
                    : grupo.alunos.length === 1
                      ? "aluno"
                      : "alunos"}
                </span>
              </div>
              {grupo.alunos.map((a) => (
                <Card
                  key={a.id}
                  className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="min-w-0">
                    <p className="font-semibold truncate">
                      {a.display_name}
                      {a.role === "admin" ? (
                        <span className="ml-2 rounded-full bg-accent/15 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-accent">
                          admin
                        </span>
                      ) : a.role === "teacher" ? (
                        <span className="ml-2 rounded-full bg-surface-elevated px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-muted">
                          professor
                        </span>
                      ) : null}
                    </p>
                    <p className="text-xs text-muted truncate">
                      @{a.username}
                      {" · "}
                      {(a.pontos_temporada ?? 0).toLocaleString("pt-BR")} PA
                      {!isProfessor && turmaId ? (
                        <>
                          {" "}
                          · {a.professor_nome ?? "—"} · {a.dia_semana ?? "—"}{" "}
                          {a.turno ?? ""}
                        </>
                      ) : null}
                    </p>
                  </div>
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={() => abrirEdit(a)}
                  >
                    Editar
                  </Button>
                </Card>
              ))}
            </div>
          ))}
          {alunos.length === 0 && (
            <p className="text-sm text-muted">
              {isProfessor
                ? "Nenhum professor encontrado."
                : "Nenhum aluno encontrado."}
            </p>
          )}
        </div>
      )}

      {edit && (
        <div
          className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-black/60 p-4 pt-10 sm:pt-16"
          role="dialog"
          aria-modal="true"
          aria-labelledby="painel-edit-aluno-title"
          onClick={() => !saving && setEdit(null)}
        >
          <div
            ref={editPanelRef}
            className="w-full max-w-lg"
            onClick={(e) => e.stopPropagation()}
          >
            <Card className="space-y-3 border-accent/30 shadow-xl">
              <h3 id="painel-edit-aluno-title" className="font-bold">
                Editar @{normalizeUsernameInput(username) || edit.username}
              </h3>
              {erro && <p className="text-sm text-red-400">{erro}</p>}
              <label className="block text-xs">
                {isProfessor ? "@ do professor" : "@ do aluno"}
                <input
                  className="mt-1 w-full rounded-lg border border-surface-border bg-background px-3 py-2 text-sm"
                  value={username}
                  onChange={(e) =>
                    setUsername(normalizeUsernameInput(e.target.value))
                  }
                  maxLength={20}
                  autoComplete="off"
                  spellCheck={false}
                />
                <span className="mt-1 block text-[11px] text-muted">
                  Perfil, ranking e amizades usam este @. 1–20 caracteres
                  (a-z, 0-9, _).
                </span>
              </label>
              <label className="block text-xs">
                Nome de exibição
                <input
                  className="mt-1 w-full rounded-lg border border-surface-border bg-background px-3 py-2 text-sm"
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                />
              </label>
              <label className="block text-xs">
                Nome completo
                <input
                  className="mt-1 w-full rounded-lg border border-surface-border bg-background px-3 py-2 text-sm"
                  value={nomeCompleto}
                  onChange={(e) => setNomeCompleto(e.target.value)}
                />
              </label>
              {!isProfessor ? (
                <div className="grid gap-2 sm:grid-cols-3">
                  <label className="text-xs">
                    Professor
                    <select
                      className="mt-1 w-full rounded-lg border border-surface-border bg-background px-3 py-2 text-sm"
                      value={professor}
                      onChange={(e) => setProfessor(e.target.value)}
                    >
                      {PROFESSORES_CADASTRO.map((p) => (
                        <option key={p} value={p}>
                          {p}
                        </option>
                      ))}
                    </select>
                  </label>
                  <label className="text-xs">
                    Dia
                    <select
                      className="mt-1 w-full rounded-lg border border-surface-border bg-background px-3 py-2 text-sm"
                      value={dia}
                      onChange={(e) => {
                        const next = e.target.value;
                        setDia(next);
                        setTurno((prev) => normalizeTurno(prev, next));
                      }}
                    >
                      {DIAS_CADASTRO.map((d) => (
                        <option key={d} value={d}>
                          {d}
                        </option>
                      ))}
                    </select>
                  </label>
                  <label className="text-xs">
                    Horário
                    <select
                      className="mt-1 w-full rounded-lg border border-surface-border bg-background px-3 py-2 text-sm"
                      value={turno}
                      onChange={(e) => setTurno(e.target.value)}
                    >
                      {horarios.map((h) => (
                        <option key={h} value={h}>
                          {labelHorarioCadastro(h)}
                        </option>
                      ))}
                    </select>
                  </label>
                </div>
              ) : null}
              <label className="block text-xs">
                Pontos da Arena (temporada)
                <input
                  type="number"
                  min={0}
                  inputMode="numeric"
                  className="mt-1 w-full rounded-lg border border-surface-border bg-background px-3 py-2 text-sm tabular-nums"
                  value={pontos}
                  onChange={(e) => setPontos(e.target.value)}
                />
                <span className="mt-1 block text-[11px] text-muted">
                  PA da temporada ativa. A posição no ranking recalcula sozinha.
                </span>
              </label>
              <div className="flex flex-wrap gap-2">
                <Button type="button" onClick={() => void salvar()} disabled={saving}>
                  Salvar
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  onClick={() => setEdit(null)}
                  disabled={saving}
                >
                  Cancelar
                </Button>
              </div>
              {!isProfessor ? (
                <div className="border-t border-surface-border pt-3 space-y-2">
                  <p className="text-xs text-red-400 font-semibold">Zona de exclusão</p>
                  <p className="text-[11px] text-muted">
                    Digite <strong>{edit.username}</strong> para confirmar.
                  </p>
                  <input
                    className="w-full rounded-lg border border-red-500/40 bg-background px-3 py-2 text-sm"
                    value={confirmUser}
                    onChange={(e) => setConfirmUser(e.target.value)}
                    placeholder={edit.username}
                  />
                  <Button
                    type="button"
                    variant="outline"
                    className="border-red-500/50 text-red-400"
                    disabled={saving}
                    onClick={() => void apagar()}
                  >
                    Apagar aluno
                  </Button>
                </div>
              ) : null}
            </Card>
          </div>
        </div>
      )}
    </div>
  );
}
