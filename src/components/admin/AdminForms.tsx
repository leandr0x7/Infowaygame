"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Card } from "@/components/ui/Card";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { questaoSchema } from "@/lib/validators/auth";
import type { QuestaoTipo } from "@/types/database";
import type {
  AtividadeCheckinResumo,
  AlunoCheckins,
} from "@/lib/data/turma-checkins";
import { profilePublicName } from "@/lib/profile/display-name";
import { ChevronDown, ChevronRight, Check, Minus } from "lucide-react";
import Link from "next/link";
import { QuestaoImagemEditor } from "@/components/quiz/QuestaoImagemEditor";
import {
  uploadQuestaoImagem,
  validateQuestaoImagemFile,
} from "@/lib/quiz/questao-imagem";

interface QuestionFormProps {
  quizzes: { id: string; label: string }[];
  initialQuizId?: string;
  onCreated?: () => void;
}

const TIPOS_PROFESSOR: { value: QuestaoTipo; label: string }[] = [
  { value: "multipla_escolha", label: "Múltipla escolha" },
  { value: "verdadeiro_falso", label: "Verdadeiro ou Falso" },
  { value: "multipla_selecao", label: "Checkbox (várias corretas)" },
  { value: "complete_lacuna", label: "Completar lacuna (_____)" },
  { value: "ordenacao_blocos", label: "Ordenação de blocos" },
  { value: "resposta_digitada", label: "Digitar resposta (sem chips)" },
];

export function QuestionForm({
  quizzes,
  initialQuizId,
  onCreated,
}: QuestionFormProps) {
  const [quizId, setQuizId] = useState(initialQuizId ?? quizzes[0]?.id ?? "");
  const [enunciado, setEnunciado] = useState("");
  const [tipo, setTipo] = useState<QuestaoTipo>("multipla_escolha");
  const [dificuldade, setDificuldade] = useState<
    "basico" | "intermediario" | "avancado"
  >("intermediario");
  const [explicacao, setExplicacao] = useState("");
  const [alternativas, setAlternativas] = useState([
    { texto: "", correta: true },
    { texto: "", correta: false },
    { texto: "", correta: false },
    { texto: "", correta: false },
  ]);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [imagemFile, setImagemFile] = useState<File | null>(null);
  const [imagemLegenda, setImagemLegenda] = useState("");
  const supabase = createClient();

  useEffect(() => {
    if (initialQuizId) setQuizId(initialQuizId);
  }, [initialQuizId]);

  useEffect(() => {
    if (tipo === "verdadeiro_falso") {
      setAlternativas([{ texto: "Verdadeiro", correta: true }]);
    } else if (tipo === "ordenacao_blocos") {
      setAlternativas([
        { texto: "", correta: true },
        { texto: "", correta: true },
        { texto: "", correta: true },
      ]);
    } else if (tipo === "resposta_digitada") {
      setDificuldade("basico");
      setAlternativas([{ texto: "", correta: true }]);
    } else if (tipo === "multipla_selecao") {
      setAlternativas([
        { texto: "", correta: true },
        { texto: "", correta: true },
        { texto: "", correta: false },
        { texto: "", correta: false },
      ]);
    } else if (alternativas.length < 2) {
      setAlternativas([
        { texto: "", correta: true },
        { texto: "", correta: false },
        { texto: "", correta: false },
        { texto: "", correta: false },
      ]);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps -- reset alts ao trocar tipo
  }, [tipo]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setMessage("");

    const alts: { texto: string; correta: boolean; ordem: number }[] =
      tipo === "verdadeiro_falso"
        ? [
            { texto: "Verdadeiro", correta: alternativas[0].correta, ordem: 0 },
            { texto: "Falso", correta: !alternativas[0].correta, ordem: 1 },
          ]
        : alternativas
            .filter((a) => a.texto.trim())
            .map((a, i) => ({
              texto: a.texto.trim(),
              correta: tipo === "ordenacao_blocos" ? true : a.correta,
              ordem: tipo === "ordenacao_blocos" ? i + 1 : i,
            }));

    if (tipo === "complete_lacuna" && !enunciado.includes("_____")) {
      setMessage('Inclua "_____" no enunciado para a lacuna.');
      return;
    }

    if (tipo === "resposta_digitada") {
      const gabaritos = alternativas.filter((a) => a.texto.trim() && a.correta);
      if (gabaritos.length < 1) {
        setMessage("Informe ao menos um gabarito correto (não aparece na tela).");
        return;
      }
    }

    if (tipo === "multipla_selecao") {
      const corretas = alternativas.filter((a) => a.texto.trim() && a.correta);
      const total = alternativas.filter((a) => a.texto.trim()).length;
      if (corretas.length < 2) {
        setMessage("Checkbox exige ao menos 2 alternativas corretas.");
        return;
      }
      if (total < 3) {
        setMessage("Inclua ao menos 3 alternativas (2+ corretas e distractores).");
        return;
      }
    }

    const parsed = questaoSchema.safeParse({
      enunciado,
      tipo,
      explicacao,
      quiz_id: quizId,
      alternativas: alts,
    });

    if (!parsed.success) {
      setMessage(parsed.error.issues[0]?.message ?? "Dados inválidos");
      return;
    }

    setLoading(true);

    const { data: maxRow } = await supabase
      .from("questoes")
      .select("ordem")
      .eq("quiz_id", quizId)
      .order("ordem", { ascending: false })
      .limit(1)
      .maybeSingle();

    const { data: questao, error } = await supabase
      .from("questoes")
      .insert({
        quiz_id: quizId,
        enunciado,
        tipo,
        explicacao: explicacao || null,
        dificuldade,
        ordem: (maxRow?.ordem ?? -1) + 1,
      })
      .select("id")
      .single();

    if (error || !questao) {
      setMessage(error?.message ?? "Erro ao criar pergunta");
      setLoading(false);
      return;
    }

    if (imagemFile) {
      const invalid = validateQuestaoImagemFile(imagemFile);
      if (invalid) {
        setMessage(`Pergunta criada, mas a imagem não foi enviada: ${invalid}`);
        setLoading(false);
        onCreated?.();
        return;
      }
      try {
        const url = await uploadQuestaoImagem(supabase, questao.id, imagemFile);
        const { error: imgErr } = await supabase
          .from("questoes")
          .update({
            imagem_url: url,
            imagem_legenda: imagemLegenda.trim() || null,
          })
          .eq("id", questao.id);
        if (imgErr) {
          setMessage(
            "Pergunta criada, mas falhou ao vincular a imagem. Você pode anexar depois na lista."
          );
          setLoading(false);
          onCreated?.();
          return;
        }
      } catch {
        setMessage(
          "Pergunta criada, mas o upload da imagem falhou. Você pode anexar depois na lista."
        );
        setLoading(false);
        onCreated?.();
        return;
      }
    }

    const { error: altError } = await supabase.from("alternativas").insert(
      alts.map((a, i) => ({
        questao_id: questao.id,
        texto: a.texto,
        correta: a.correta,
        ordem: a.ordem,
      }))
    );

    if (altError) {
      setMessage("Pergunta criada, mas falhou ao salvar alternativas.");
      setLoading(false);
      return;
    }

    setMessage("Pergunta criada com sucesso!");
    setEnunciado("");
    setExplicacao("");
    setImagemFile(null);
    setImagemLegenda("");
    setAlternativas([
      { texto: "", correta: true },
      { texto: "", correta: false },
      { texto: "", correta: false },
      { texto: "", correta: false },
    ]);
    setLoading(false);
    onCreated?.();
  }

  return (
    <Card>
      <h2 className="text-lg font-bold mb-4">Nova Pergunta</h2>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="text-sm text-muted font-medium">Quiz / Lição</label>
          <select
            value={quizId}
            onChange={(e) => setQuizId(e.target.value)}
            className="w-full mt-1.5 px-4 py-3 rounded-xl bg-surface-elevated border border-surface-border"
          >
            {quizzes.map((q) => (
              <option key={q.id} value={q.id}>
                {q.label}
              </option>
            ))}
          </select>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="text-sm text-muted font-medium">Tipo</label>
            <select
              value={tipo}
              onChange={(e) => setTipo(e.target.value as QuestaoTipo)}
              className="w-full mt-1.5 px-4 py-3 rounded-xl bg-surface-elevated border border-surface-border"
            >
              {TIPOS_PROFESSOR.map((t) => (
                <option key={t.value} value={t.value}>
                  {t.label}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="text-sm text-muted font-medium">Dificuldade</label>
            <select
              value={dificuldade}
              onChange={(e) =>
                setDificuldade(
                  e.target.value as "basico" | "intermediario" | "avancado"
                )
              }
              className="w-full mt-1.5 px-4 py-3 rounded-xl bg-surface-elevated border border-surface-border"
            >
              <option value="basico">Básico</option>
              <option value="intermediario">Intermediário</option>
              <option value="avancado">Avançado</option>
            </select>
          </div>
        </div>
        <Input
          label="Enunciado"
          value={enunciado}
          onChange={(e) => setEnunciado(e.target.value)}
          required
        />
        <QuestaoImagemEditor
          supabase={supabase}
          imagemLegenda={imagemLegenda}
          onLegendaChange={setImagemLegenda}
          onFilePicked={setImagemFile}
        />
        <Input
          label="Explicação (opcional)"
          value={explicacao}
          onChange={(e) => setExplicacao(e.target.value)}
        />
        {tipo === "verdadeiro_falso" ? (
          <div>
            <label className="text-sm text-muted">Resposta correta</label>
            <select
              value={alternativas[0]?.correta ? "v" : "f"}
              onChange={(e) =>
                setAlternativas([
                  { texto: "Verdadeiro", correta: e.target.value === "v" },
                ])
              }
              className="w-full mt-1.5 px-4 py-3 rounded-xl bg-surface-elevated border border-surface-border"
            >
              <option value="v">Verdadeiro</option>
              <option value="f">Falso</option>
            </select>
          </div>
        ) : tipo === "ordenacao_blocos" ? (
          <div className="space-y-2">
            <p className="text-xs text-muted">
              Blocos na ordem correta (1 → 2 → 3…). O aluno verá embaralhados.
            </p>
            {alternativas.map((alt, i) => (
              <div key={i} className="flex gap-2 items-center">
                <span className="text-xs font-mono text-muted w-5">{i + 1}.</span>
                <Input
                  value={alt.texto}
                  onChange={(e) =>
                    setAlternativas((prev) =>
                      prev.map((a, j) =>
                        j === i ? { ...a, texto: e.target.value } : a
                      )
                    )
                  }
                  placeholder={`Bloco ${i + 1}`}
                />
              </div>
            ))}
            <Button
              type="button"
              variant="secondary"
              className="text-xs"
              onClick={() =>
                setAlternativas((prev) => [...prev, { texto: "", correta: true }])
              }
            >
              + Bloco
            </Button>
          </div>
        ) : tipo === "resposta_digitada" ? (
          <div className="space-y-2">
            <p className="text-xs text-muted">
              Gabarito(s) aceitos — o aluno só digita; nada disso aparece na tela.
              Use só em dificuldade básica.
            </p>
            {alternativas.map((alt, i) => (
              <Input
                key={i}
                value={alt.texto}
                onChange={(e) =>
                  setAlternativas((prev) =>
                    prev.map((a, j) =>
                      j === i
                        ? { texto: e.target.value, correta: true }
                        : a
                    )
                  )
                }
                placeholder={i === 0 ? "Gabarito principal" : "Sinônimo aceito"}
              />
            ))}
            <Button
              type="button"
              variant="secondary"
              className="text-xs"
              onClick={() =>
                setAlternativas((prev) => [
                  ...prev,
                  { texto: "", correta: true },
                ])
              }
            >
              + Sinônimo
            </Button>
          </div>
        ) : tipo === "multipla_selecao" ? (
          <div className="space-y-2">
            <p className="text-xs text-muted">
              Marque os quadradinhos das alternativas corretas (mín. 2). O aluno
              precisa acertar o conjunto exato.
            </p>
            {alternativas.map((alt, i) => (
              <div key={i} className="flex gap-2 items-center">
                <input
                  type="checkbox"
                  checked={alt.correta}
                  onChange={() =>
                    setAlternativas((prev) =>
                      prev.map((a, j) =>
                        j === i ? { ...a, correta: !a.correta } : a
                      )
                    )
                  }
                  aria-label={`Alternativa ${i + 1} correta`}
                />
                <Input
                  value={alt.texto}
                  onChange={(e) =>
                    setAlternativas((prev) =>
                      prev.map((a, j) =>
                        j === i ? { ...a, texto: e.target.value } : a
                      )
                    )
                  }
                  placeholder={`Alternativa ${i + 1}`}
                />
              </div>
            ))}
            <Button
              type="button"
              variant="secondary"
              className="text-xs"
              onClick={() =>
                setAlternativas((prev) => [
                  ...prev,
                  { texto: "", correta: false },
                ])
              }
            >
              + Alternativa
            </Button>
          </div>
        ) : (
          <>
            {tipo === "complete_lacuna" && (
              <p className="text-xs text-muted -mt-2">
                Use &quot;_____&quot; no enunciado. Marque a alternativa correta
                abaixo (ou sinônimos aceitos).
              </p>
            )}
            {alternativas.map((alt, i) => (
              <div key={i} className="flex gap-2 items-center">
                <input
                  type="radio"
                  name="correta"
                  checked={alt.correta}
                  onChange={() =>
                    setAlternativas((prev) =>
                      prev.map((a, j) => ({ ...a, correta: j === i }))
                    )
                  }
                />
                <Input
                  value={alt.texto}
                  onChange={(e) =>
                    setAlternativas((prev) =>
                      prev.map((a, j) =>
                        j === i ? { ...a, texto: e.target.value } : a
                      )
                    )
                  }
                  placeholder={`Alternativa ${i + 1}`}
                />
              </div>
            ))}
          </>
        )}
        {message && (
          <p
            className={`text-sm ${message.includes("sucesso") ? "text-green-400" : "text-red-400"}`}
          >
            {message}
          </p>
        )}
        <Button type="submit" fullWidth disabled={loading}>
          {loading ? "Salvando..." : "Criar pergunta"}
        </Button>
      </form>
    </Card>
  );
}

interface TurmaManagerProps {
  turmas: {
    id: string;
    nome: string;
    ano_letivo: string;
    professor_id?: string | null;
  }[];
  codes: { id: string; turma_id: string; code: string; uses_count: number; max_uses: number }[];
  alunosPorTurma: Record<string, { id: string; display_name: string; username: string }[]>;
  atividades?: AtividadeCheckinResumo[];
  checkinsPorAluno?: Record<string, AlunoCheckins>;
  /** @deprecated use canCreateTurma / canDeleteTurma */
  isSuperAdmin?: boolean;
  canCreateTurma?: boolean;
  canDeleteTurma?: boolean;
  currentUserId?: string | null;
  /** Prefixo de rota para link "Detalhado" por aluno (ex.: /painel/detalhado). */
  detalhadoBasePath?: string | null;
}

function AlunoCheckinsBar({
  aluno,
  atividades,
  checkins,
  detalhadoHref,
}: {
  aluno: { id: string; username: string };
  atividades: AtividadeCheckinResumo[];
  checkins?: AlunoCheckins;
  /** Link opcional para progresso detalhado (módulo → atividade → questões). */
  detalhadoHref?: string;
}) {
  const entregues = checkins?.entregues ?? 0;
  const total = checkins?.total ?? atividades.length;
  const pct = total > 0 ? Math.round((entregues / total) * 100) : 0;

  return (
    <li className="border border-surface-border/60 rounded-lg p-2 space-y-2">
      <div className="flex justify-between gap-2 items-center">
        <span className="text-sm font-semibold">{profilePublicName(aluno)}</span>
        <span className="flex items-center gap-2 shrink-0">
          <span className="text-xs text-muted tabular-nums">
            {entregues}/{total} atividades
          </span>
          {detalhadoHref ? (
            <Link
              href={detalhadoHref}
              className="text-[10px] text-accent hover:underline"
              onClick={(e) => e.stopPropagation()}
            >
              Detalhado
            </Link>
          ) : null}
        </span>
      </div>
      <div className="h-1.5 rounded-full bg-surface-border overflow-hidden">
        <div
          className="h-full bg-accent transition-all"
          style={{ width: `${pct}%` }}
        />
      </div>
      {atividades.length > 0 && (
        <div className="flex flex-wrap gap-1">
          {atividades.map((a) => {
            const ok = checkins?.porAtividade[a.id];
            return (
              <span
                key={a.id}
                title={a.titulo}
                className={`inline-flex items-center gap-0.5 rounded px-1.5 py-0.5 text-[10px] font-medium ${
                  ok
                    ? "bg-green-500/15 text-green-400"
                    : "bg-surface-elevated text-muted"
                }`}
              >
                {ok ? <Check size={10} /> : <Minus size={10} />}
                A{a.ordem_global}
              </span>
            );
          })}
        </div>
      )}
    </li>
  );
}

export function TurmaManager({
  turmas,
  codes,
  alunosPorTurma,
  atividades = [],
  checkinsPorAluno = {},
  isSuperAdmin = false,
  canCreateTurma,
  canDeleteTurma,
  currentUserId = null,
  detalhadoBasePath = null,
}: TurmaManagerProps) {
  const allowCreate = canCreateTurma ?? isSuperAdmin ?? true;
  const allowDelete = canDeleteTurma ?? isSuperAdmin ?? false;
  const [nome, setNome] = useState("");
  const [message, setMessage] = useState("");
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [pendingDelete, setPendingDelete] = useState<{
    id: string;
    nome: string;
  } | null>(null);
  const supabase = createClient();

  async function createTurma(e: React.FormEvent) {
    e.preventDefault();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    const { data: turma } = await supabase
      .from("turmas")
      .insert({
        nome,
        ano_letivo: new Date().getFullYear().toString(),
        professor_id: user?.id ?? null,
      })
      .select("id")
      .single();

    if (turma) {
      const code = `TURMA${Math.random().toString(36).slice(2, 8).toUpperCase()}`;
      await supabase.from("invite_codes").insert({
        turma_id: turma.id,
        code,
      });
      setMessage(`Turma criada! Código: ${code}`);
      setNome("");
    }
  }

  async function deleteTurma() {
    if (!pendingDelete) return;
    const { id: turmaId, nome: turmaNome } = pendingDelete;
    setDeletingId(turmaId);
    const { data, error } = await supabase.rpc("excluir_turma", { p_turma_id: turmaId });
    setDeletingId(null);
    const payload = data as { success?: boolean; error?: string } | null;
    if (error || !payload?.success) {
      setMessage(payload?.error ?? "Não foi possível excluir a turma.");
      setPendingDelete(null);
      return;
    }
    setMessage(`Turma "${turmaNome}" excluída.`);
    window.location.reload();
  }

  function turmaCanBeDeleted(turma: { professor_id?: string | null }) {
    if (!allowDelete) return false;
    if (!currentUserId) return allowDelete;
    return !turma.professor_id || turma.professor_id === currentUserId;
  }

  return (
    <div className="space-y-6">
      {allowCreate && (
        <Card>
          <h2 className="text-lg font-bold mb-4">Nova Turma</h2>
          <form onSubmit={createTurma} className="flex gap-2">
            <Input
              value={nome}
              onChange={(e) => setNome(e.target.value)}
              placeholder="Nome da turma"
              required
            />
            <Button type="submit">Criar</Button>
          </form>
          {message && <p className="text-sm text-green-400 mt-2">{message}</p>}
        </Card>
      )}
      <Card>
        <h2 className="text-lg font-bold mb-4">Turmas e Códigos</h2>
        <div className="space-y-2">
          {turmas.map((t) => {
            const turmaCodes = codes.filter((c) => c.turma_id === t.id);
            const alunos = alunosPorTurma[t.id] ?? [];
            const expanded = expandedId === t.id;
            return (
              <div
                key={t.id}
                className="border border-surface-border rounded-xl overflow-hidden"
              >
                <button
                  type="button"
                  onClick={() => setExpandedId(expanded ? null : t.id)}
                  className="w-full flex items-center gap-2 p-3 text-left hover:bg-surface-elevated/50 transition-colors"
                >
                  {expanded ? (
                    <ChevronDown size={18} className="text-muted shrink-0" />
                  ) : (
                    <ChevronRight size={18} className="text-muted shrink-0" />
                  )}
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold truncate">{t.nome}</p>
                    <p className="text-xs text-muted">
                      {t.ano_letivo} · {alunos.length} aluno{alunos.length !== 1 ? "s" : ""}
                    </p>
                  </div>
                </button>

                {expanded && (
                  <div className="px-3 pb-3 border-t border-surface-border pt-3 space-y-3">
                    {turmaCanBeDeleted(t) && (
                      <button
                        type="button"
                        onClick={() => setPendingDelete({ id: t.id, nome: t.nome })}
                        disabled={deletingId === t.id}
                        className="text-xs text-red-400 hover:text-red-300 disabled:opacity-50"
                      >
                        {deletingId === t.id ? "Excluindo..." : "Excluir turma"}
                      </button>
                    )}
                    {turmaCodes.map((c) => (
                      <p key={c.id} className="text-sm">
                        Código: <span className="text-accent font-mono">{c.code}</span>{" "}
                        ({c.uses_count}/{c.max_uses} usos)
                      </p>
                    ))}
                    <div>
                      <p className="text-xs font-semibold text-muted mb-2">
                        Alunos e check-ins de atividades
                      </p>
                      {alunos.length === 0 ? (
                        <p className="text-xs text-muted">Nenhum aluno matriculado.</p>
                      ) : (
                        <ul className="space-y-2 max-h-96 overflow-y-auto">
                          {alunos.map((a) => (
                            <AlunoCheckinsBar
                              key={a.id}
                              aluno={a}
                              atividades={atividades}
                              checkins={checkinsPorAluno[a.id]}
                              detalhadoHref={
                                detalhadoBasePath
                                  ? `${detalhadoBasePath}/${a.id}`
                                  : undefined
                              }
                            />
                          ))}
                        </ul>
                      )}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </Card>
      <ConfirmDialog
        open={pendingDelete != null}
        title="Excluir turma?"
        message={
          pendingDelete
            ? `A turma “${pendingDelete.nome}” some e os alunos ficam sem turma.`
            : ""
        }
        confirmLabel="Excluir"
        cancelLabel="Voltar"
        loading={deletingId != null}
        loadingLabel="Excluindo…"
        onCancel={() => {
          if (deletingId) return;
          setPendingDelete(null);
        }}
        onConfirm={() => void deleteTurma()}
      />
    </div>
  );
}
