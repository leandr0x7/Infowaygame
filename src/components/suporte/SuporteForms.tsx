"use client";

import { useState } from "react";
import { Lightbulb, MessageSquareWarning, Send, CheckCircle2 } from "@/lib/icons/game";
import { Card } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";

async function submitSuporte(body: Record<string, unknown>) {
  const res = await fetch("/api/suporte", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  const data = (await res.json().catch(() => ({}))) as {
    success?: boolean;
    error?: string;
  };
  if (!res.ok || !data.success) {
    throw new Error(data.error ?? "Não foi possível enviar.");
  }
}

function SuccessMessage({
  title,
  onReset,
}: {
  title: string;
  onReset: () => void;
}) {
  return (
    <div className="rounded-xl border border-green-500/30 bg-green-500/10 p-4 space-y-2">
      <div className="flex items-start gap-3">
        <CheckCircle2 size={22} className="text-green-400 shrink-0 mt-0.5" />
        <div>
          <p className="font-semibold text-sm">{title}</p>
          <p className="text-xs text-muted mt-1">
            Recebemos sua mensagem e a equipe será notificada por e-mail.
          </p>
        </div>
      </div>
      <Button type="button" variant="ghost" size="sm" onClick={onReset}>
        Enviar outra
      </Button>
    </div>
  );
}

function IdeiasForm() {
  const [titulo, setTitulo] = useState("");
  const [mensagem, setMensagem] = useState("");
  const [loading, setLoading] = useState(false);
  const [erro, setErro] = useState("");
  const [enviado, setEnviado] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErro("");
    const m = mensagem.trim();
    if (m.length < 10) {
      setErro("Descreva sua ideia com pelo menos 10 caracteres.");
      return;
    }

    setLoading(true);
    try {
      await submitSuporte({
        type: "ideia",
        titulo: titulo.trim() || undefined,
        mensagem: m,
      });
      setEnviado(true);
      setTitulo("");
      setMensagem("");
    } catch (err) {
      setErro(err instanceof Error ? err.message : "Não foi possível enviar.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div id="enviar-ideia" className="scroll-mt-4">
    <Card className="space-y-4">
      <div className="flex items-start gap-3">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-yellow-500/15 border border-yellow-500/30">
          <Lightbulb size={20} className="text-yellow-400" />
        </div>
        <div>
          <h2 className="font-bold text-lg">Ideias</h2>
          <p className="text-sm text-muted mt-1">
            Conte o que você gostaria de ver no Infoway Pro — animações, avatares, competições ou novos assuntos.
          </p>
        </div>
      </div>

      {enviado ? (
        <SuccessMessage
          title="Ideia enviada!"
          onReset={() => setEnviado(false)}
        />
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            label="Título (opcional)"
            placeholder="Ex.: Mais avatares de robô"
            value={titulo}
            onChange={(e) => setTitulo(e.target.value)}
            maxLength={80}
          />

          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="ideia-mensagem"
              className="text-sm text-muted font-medium"
            >
              Sua ideia *
            </label>
            <textarea
              id="ideia-mensagem"
              rows={4}
              placeholder="Descreva sua sugestão..."
              value={mensagem}
              onChange={(e) => setMensagem(e.target.value)}
              maxLength={1000}
              required
              className="w-full px-4 py-3 rounded-xl bg-surface-elevated border border-surface-border text-foreground placeholder:text-muted/60 focus:outline-none focus:border-accent resize-none"
            />
          </div>

          {erro && <p className="text-sm text-red-400">{erro}</p>}

          <Button type="submit" fullWidth disabled={loading} className="gap-2">
            <Send size={18} />
            {loading ? "Enviando..." : "Enviar ideia"}
          </Button>
        </form>
      )}
    </Card>
    </div>
  );
}

function FeedbackForm() {
  const [categoria, setCategoria] = useState<"bug" | "melhoria">("bug");
  const [mensagem, setMensagem] = useState("");
  const [loading, setLoading] = useState(false);
  const [erro, setErro] = useState("");
  const [enviado, setEnviado] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErro("");
    const m = mensagem.trim();
    if (m.length < 10) {
      setErro("Descreva com pelo menos 10 caracteres.");
      return;
    }

    setLoading(true);
    try {
      await submitSuporte({
        type: "feedback",
        categoria,
        mensagem: m,
      });
      setEnviado(true);
      setMensagem("");
    } catch (err) {
      setErro(err instanceof Error ? err.message : "Não foi possível enviar.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div id="enviar-feedback" className="scroll-mt-4">
    <Card className="space-y-4">
      <div className="flex items-start gap-3">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-red-500/15 border border-red-500/30">
          <MessageSquareWarning size={20} className="text-red-400" />
        </div>
        <div>
          <h2 className="font-bold text-lg">Feedback</h2>
          <p className="text-sm text-muted mt-1">
            Reporte bugs, erros ou sugira melhorias no app.
          </p>
        </div>
      </div>

      {enviado ? (
        <SuccessMessage
          title="Feedback enviado!"
          onReset={() => setEnviado(false)}
        />
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="flex flex-col gap-1.5">
            <label className="text-sm text-muted font-medium">Categoria *</label>
            <select
              value={categoria}
              onChange={(e) =>
                setCategoria(e.target.value as "bug" | "melhoria")
              }
              className="w-full px-4 py-3 rounded-xl bg-surface-elevated border border-surface-border text-foreground focus:outline-none focus:border-accent"
            >
              <option value="bug">Bug / erro</option>
              <option value="melhoria">Melhoria</option>
            </select>
          </div>

          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="feedback-mensagem"
              className="text-sm text-muted font-medium"
            >
              Descrição *
            </label>
            <textarea
              id="feedback-mensagem"
              rows={4}
              placeholder="O que aconteceu? Em qual tela? Como reproduzir?"
              value={mensagem}
              onChange={(e) => setMensagem(e.target.value)}
              maxLength={1000}
              required
              className="w-full px-4 py-3 rounded-xl bg-surface-elevated border border-surface-border text-foreground placeholder:text-muted/60 focus:outline-none focus:border-accent resize-none"
            />
          </div>

          {erro && <p className="text-sm text-red-400">{erro}</p>}

          <Button type="submit" fullWidth disabled={loading} className="gap-2">
            <Send size={18} />
            {loading ? "Enviando..." : "Enviar feedback"}
          </Button>
        </form>
      )}
    </Card>
    </div>
  );
}

export function SuporteForms() {
  return (
    <section className="space-y-4">
      <div>
        <h2 className="text-sm font-semibold uppercase tracking-wide text-muted">
          Envie sua mensagem
        </h2>
        <p className="text-sm text-muted mt-1">
          Suas ideias e relatos chegam direto à equipe por e-mail.
        </p>
      </div>
      <IdeiasForm />
      <FeedbackForm />
    </section>
  );
}
