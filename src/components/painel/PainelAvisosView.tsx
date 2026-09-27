"use client";

import { useCallback, useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import {
  painelContarDestinatariosAviso,
  painelEnviarAviso,
  painelListarAvisos,
  type PainelAviso,
  type PainelAvisoPublico,
} from "@/lib/data/painel-avisos";

const PUBLICOS: { id: PainelAvisoPublico; label: string; hint: string }[] = [
  { id: "todos", label: "Todos", hint: "Alunos, professores e admins" },
  { id: "alunos", label: "Alunos", hint: "Só contas de aluno" },
  { id: "professores", label: "Professores", hint: "Professores e admins" },
];

function publicoLabel(publico: PainelAvisoPublico) {
  return PUBLICOS.find((p) => p.id === publico)?.label ?? publico;
}

function formatarQuando(iso: string) {
  return new Date(iso).toLocaleString("pt-BR", {
    day: "2-digit",
    month: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function PainelAvisosView() {
  const supabase = createClient();
  const [titulo, setTitulo] = useState("");
  const [mensagem, setMensagem] = useState("");
  const [href, setHref] = useState("");
  const [publico, setPublico] = useState<PainelAvisoPublico>("todos");
  const [destinatarios, setDestinatarios] = useState<number | null>(null);
  const [lista, setLista] = useState<PainelAviso[]>([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [erro, setErro] = useState("");
  const [ok, setOk] = useState("");

  const carregar = useCallback(async () => {
    setLoading(true);
    try {
      setLista(await painelListarAvisos(supabase));
    } catch (e) {
      setErro(e instanceof Error ? e.message : "Erro ao carregar avisos");
    } finally {
      setLoading(false);
    }
  }, [supabase]);

  useEffect(() => {
    void carregar();
  }, [carregar]);

  useEffect(() => {
    let cancelled = false;
    void painelContarDestinatariosAviso(supabase, publico)
      .then((n) => {
        if (!cancelled) setDestinatarios(n);
      })
      .catch(() => {
        if (!cancelled) setDestinatarios(null);
      });
    return () => {
      cancelled = true;
    };
  }, [supabase, publico]);

  function validarLocal() {
    const t = titulo.trim();
    const m = mensagem.trim();
    const link = href.trim();
    if (t.length < 3 || t.length > 80) {
      return "Título deve ter entre 3 e 80 caracteres.";
    }
    if (m.length < 8 || m.length > 500) {
      return "Mensagem deve ter entre 8 e 500 caracteres.";
    }
    if (link && !/^\/[A-Za-z0-9][A-Za-z0-9/_?#&=.%-]*$/.test(link)) {
      return "Link opcional: só caminho interno, ex. /aprender";
    }
    return "";
  }

  function pedirEnvio() {
    setErro("");
    setOk("");
    const local = validarLocal();
    if (local) {
      setErro(local);
      return;
    }
    setConfirmOpen(true);
  }

  async function enviar() {
    setBusy(true);
    setErro("");
    setOk("");
    try {
      const res = await painelEnviarAviso(supabase, {
        titulo,
        mensagem,
        publico,
        href,
      });
      setOk(`Enviado para ${res.enviados} ${res.enviados === 1 ? "conta" : "contas"}.`);
      setTitulo("");
      setMensagem("");
      setHref("");
      setConfirmOpen(false);
      setLista(await painelListarAvisos(supabase));
    } catch (e) {
      setErro(e instanceof Error ? e.message : "Erro ao enviar");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold">Push de notificações</h2>
        <p className="mt-1 text-sm text-muted">
          Manda atualização ou novidade do InfoPlay. Quem estiver no app vê o
          toast e o sino vermelho; os outros encontram na lista de notificações.
        </p>
      </div>

      <Card className="space-y-4">
        <Input
          label="Título"
          value={titulo}
          maxLength={80}
          placeholder="Novidade no InfoPlay"
          onChange={(e) => setTitulo(e.target.value)}
        />

        <div className="flex flex-col gap-1.5">
          <label htmlFor="aviso-mensagem" className="text-sm font-medium text-muted">
            Mensagem
          </label>
          <textarea
            id="aviso-mensagem"
            value={mensagem}
            maxLength={500}
            rows={4}
            placeholder="O que mudou e o que o aluno deve fazer."
            onChange={(e) => setMensagem(e.target.value)}
            className="w-full resize-y rounded-xl border border-surface-border bg-surface-elevated px-4 py-3 text-foreground placeholder:text-muted/60 focus:border-accent focus:outline-none focus:ring-1 focus:ring-accent"
          />
          <p className="text-right text-[11px] text-muted">
            {mensagem.trim().length}/500
          </p>
        </div>

        <Input
          label="Link interno (opcional)"
          value={href}
          placeholder="/aprender"
          onChange={(e) => setHref(e.target.value)}
        />

        <div className="space-y-2">
          <p className="text-sm font-medium text-muted">Quem recebe</p>
          <div className="grid gap-2 sm:grid-cols-3">
            {PUBLICOS.map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => setPublico(p.id)}
                className={`rounded-xl border px-3 py-2.5 text-left transition-colors ${
                  publico === p.id
                    ? "border-accent bg-accent/10"
                    : "border-surface-border hover:border-accent/40"
                }`}
              >
                <span className="block text-sm font-bold">{p.label}</span>
                <span className="block text-[11px] text-muted">{p.hint}</span>
              </button>
            ))}
          </div>
          <p className="text-xs text-muted">
            {destinatarios == null
              ? "Contando destinatários…"
              : `${destinatarios} ${destinatarios === 1 ? "conta" : "contas"} vão receber.`}
          </p>
        </div>

        {erro ? <p className="text-sm text-red-400">{erro}</p> : null}
        {ok ? <p className="text-sm text-[#58cc02]">{ok}</p> : null}

        <Button variant="duolingo" onClick={pedirEnvio} disabled={busy}>
          Enviar aviso
        </Button>
      </Card>

      <div>
        <h3 className="mb-3 text-sm font-bold uppercase tracking-wide text-muted">
          Enviados recentemente
        </h3>
        {loading ? (
          <p className="text-sm text-muted">Carregando…</p>
        ) : lista.length === 0 ? (
          <p className="text-sm text-muted">Nenhum aviso enviado ainda.</p>
        ) : (
          <div className="space-y-2">
            {lista.map((a) => (
              <Card key={a.id} className="space-y-1">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <p className="font-bold">{a.titulo}</p>
                  <p className="text-[11px] text-muted">
                    {formatarQuando(a.created_at)}
                  </p>
                </div>
                <p className="text-sm text-muted">{a.mensagem}</p>
                <p className="text-[11px] text-muted">
                  {publicoLabel(a.publico)} · {a.enviados}{" "}
                  {a.enviados === 1 ? "envio" : "envios"}
                  {a.autor ? ` · ${a.autor}` : ""}
                  {a.href ? ` · ${a.href}` : ""}
                </p>
              </Card>
            ))}
          </div>
        )}
      </div>

      <ConfirmDialog
        open={confirmOpen}
        title="Enviar este aviso?"
        message={
          <>
            Vai chegar para{" "}
            <strong className="text-foreground">
              {destinatarios ?? "—"} {publicoLabel(publico).toLowerCase()}
            </strong>
            . Quem estiver online vê na hora.
          </>
        }
        confirmLabel="Enviar"
        cancelLabel="Voltar"
        destructive={false}
        loading={busy}
        loadingLabel="Enviando…"
        onCancel={() => {
          if (!busy) setConfirmOpen(false);
        }}
        onConfirm={() => {
          void enviar();
        }}
      />
    </div>
  );
}
