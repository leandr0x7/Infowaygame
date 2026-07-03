"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Card } from "@/components/ui/Card";
import { questaoSchema } from "@/lib/validators/auth";
import type { QuestaoTipo } from "@/types/database";

interface QuestionFormProps {
  quizzes: { id: string; label: string }[];
  initialQuizId?: string;
  onCreated?: () => void;
}

const TIPOS_PROFESSOR: { value: QuestaoTipo; label: string }[] = [
  { value: "multipla_escolha", label: "Múltipla escolha" },
  { value: "verdadeiro_falso", label: "Verdadeiro ou Falso" },
  { value: "complete_lacuna", label: "Completar lacuna (_____)" },
  { value: "ordenacao_blocos", label: "Ordenação de blocos" },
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

    let alts: { texto: string; correta: boolean; ordem: number }[] =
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
  turmas: { id: string; nome: string; ano_letivo: string }[];
  codes: { id: string; turma_id: string; code: string; uses_count: number; max_uses: number }[];
  alunosPorTurma: Record<string, { id: string; display_name: string; username: string }[]>;
}

export function TurmaManager({ turmas, codes, alunosPorTurma }: TurmaManagerProps) {
  const [nome, setNome] = useState("");
  const [message, setMessage] = useState("");
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const supabase = createClient();

  async function createTurma(e: React.FormEvent) {
    e.preventDefault();
    const { data: turma } = await supabase
      .from("turmas")
      .insert({ nome, ano_letivo: new Date().getFullYear().toString() })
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

  async function deleteTurma(turmaId: string, turmaNome: string) {
    if (!confirm(`Excluir a turma "${turmaNome}"? Os alunos serão desvinculados.`)) return;
    setDeletingId(turmaId);
    const { data, error } = await supabase.rpc("excluir_turma", { p_turma_id: turmaId });
    setDeletingId(null);
    const payload = data as { success?: boolean; error?: string } | null;
    if (error || !payload?.success) {
      setMessage(payload?.error ?? "Não foi possível excluir a turma.");
      return;
    }
    setMessage(`Turma "${turmaNome}" excluída.`);
    window.location.reload();
  }

  return (
    <div className="space-y-6">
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
      <Card>
        <h2 className="text-lg font-bold mb-4">Turmas e Códigos</h2>
        <div className="space-y-3">
          {turmas.map((t) => {
            const turmaCodes = codes.filter((c) => c.turma_id === t.id);
            const alunos = alunosPorTurma[t.id] ?? [];
            return (
              <div
                key={t.id}
                className="border border-surface-border rounded-xl p-3"
              >
                <p className="font-semibold">{t.nome}</p>
                <p className="text-xs text-muted">{t.ano_letivo}</p>
                <button
                  type="button"
                  onClick={() => deleteTurma(t.id, t.nome)}
                  disabled={deletingId === t.id}
                  className="mt-2 text-xs text-red-400 hover:text-red-300 disabled:opacity-50"
                >
                  {deletingId === t.id ? "Excluindo..." : "Excluir turma"}
                </button>
                {turmaCodes.map((c) => (
                  <p key={c.id} className="text-sm mt-1">
                    Código: <span className="text-accent font-mono">{c.code}</span>{" "}
                    ({c.uses_count}/{c.max_uses} usos)
                  </p>
                ))}
                <div className="mt-3 border-t border-surface-border pt-3">
                  <p className="text-xs font-semibold text-muted mb-2">
                    Alunos ({alunos.length})
                  </p>
                  {alunos.length === 0 ? (
                    <p className="text-xs text-muted">Nenhum aluno matriculado.</p>
                  ) : (
                    <ul className="space-y-1 max-h-40 overflow-y-auto">
                      {alunos.map((a) => (
                        <li key={a.id} className="text-sm flex justify-between gap-2">
                          <span>{a.display_name}</span>
                          <span className="text-muted text-xs">@{a.username}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </Card>
    </div>
  );
}
