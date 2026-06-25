"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Card } from "@/components/ui/Card";
import { questaoSchema } from "@/lib/validators/auth";

interface QuestionFormProps {
  quizzes: { id: string; label: string }[];
}

export function QuestionForm({ quizzes }: QuestionFormProps) {
  const [quizId, setQuizId] = useState(quizzes[0]?.id ?? "");
  const [enunciado, setEnunciado] = useState("");
  const [tipo, setTipo] = useState<"multipla_escolha" | "verdadeiro_falso">(
    "multipla_escolha"
  );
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

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setMessage("");

    const alts =
      tipo === "verdadeiro_falso"
        ? [
            { texto: "Verdadeiro", correta: alternativas[0].correta },
            { texto: "Falso", correta: !alternativas[0].correta },
          ]
        : alternativas.filter((a) => a.texto.trim());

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

    const { data: maxOrdem } = await supabase
      .from("questoes")
      .select("ordem")
      .eq("quiz_id", quizId)
      .order("ordem", { ascending: false })
      .limit(1)
      .single();

    const { data: questao, error } = await supabase
      .from("questoes")
      .insert({
        quiz_id: quizId,
        enunciado,
        tipo,
        explicacao: explicacao || null,
        ordem: (maxOrdem?.ordem ?? -1) + 1,
      })
      .select("id")
      .single();

    if (error || !questao) {
      setMessage("Erro ao criar pergunta");
      setLoading(false);
      return;
    }

    await supabase.from("alternativas").insert(
      alts.map((a, i) => ({
        questao_id: questao.id,
        texto: a.texto,
        correta: a.correta,
        ordem: i,
      }))
    );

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
        <div>
          <label className="text-sm text-muted font-medium">Tipo</label>
          <select
            value={tipo}
            onChange={(e) =>
              setTipo(e.target.value as "multipla_escolha" | "verdadeiro_falso")
            }
            className="w-full mt-1.5 px-4 py-3 rounded-xl bg-surface-elevated border border-surface-border"
          >
            <option value="multipla_escolha">Múltipla escolha</option>
            <option value="verdadeiro_falso">Verdadeiro ou Falso</option>
          </select>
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
              value={alternativas[0].correta ? "v" : "f"}
              onChange={(e) =>
                setAlternativas([{ texto: "Verdadeiro", correta: e.target.value === "v" }])
              }
              className="w-full mt-1.5 px-4 py-3 rounded-xl bg-surface-elevated border border-surface-border"
            >
              <option value="v">Verdadeiro</option>
              <option value="f">Falso</option>
            </select>
          </div>
        ) : (
          alternativas.map((alt, i) => (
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
          ))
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
}

export function TurmaManager({ turmas, codes }: TurmaManagerProps) {
  const [nome, setNome] = useState("");
  const [message, setMessage] = useState("");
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
            return (
              <div
                key={t.id}
                className="border border-surface-border rounded-xl p-3"
              >
                <p className="font-semibold">{t.nome}</p>
                <p className="text-xs text-muted">{t.ano_letivo}</p>
                {turmaCodes.map((c) => (
                  <p key={c.id} className="text-sm mt-1">
                    Código: <span className="text-accent font-mono">{c.code}</span>{" "}
                    ({c.uses_count}/{c.max_uses} usos)
                  </p>
                ))}
              </div>
            );
          })}
        </div>
      </Card>
    </div>
  );
}
