"use client";

import { useState } from "react";
import { Send, CheckCircle2 } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { Card } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { CATEGORIA_LABEL, type SugestaoCategoria } from "@/lib/data/suporte";

const CATEGORIAS: SugestaoCategoria[] = [
  "animacoes",
  "avatares",
  "competicao",
  "assuntos",
  "social",
  "geral",
];

export function SugestaoForm() {
  const [categoria, setCategoria] = useState<SugestaoCategoria>("geral");
  const [titulo, setTitulo] = useState("");
  const [mensagem, setMensagem] = useState("");
  const [loading, setLoading] = useState(false);
  const [enviado, setEnviado] = useState(false);
  const [erro, setErro] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErro("");

    const t = titulo.trim();
    const m = mensagem.trim();
    if (t.length < 3) {
      setErro("Dê um título com pelo menos 3 caracteres.");
      return;
    }
    if (m.length < 10) {
      setErro("Descreva sua sugestão com pelo menos 10 caracteres.");
      return;
    }

    setLoading(true);
    const supabase = createClient();
    const { data, error } = await supabase.rpc("enviar_sugestao_sistema", {
      p_categoria: categoria,
      p_titulo: t,
      p_mensagem: m,
    });
    setLoading(false);

    if (error) {
      setErro("Não foi possível enviar. Tente novamente mais tarde.");
      return;
    }

    const payload = data as { success?: boolean; error?: string };
    if (!payload?.success) {
      setErro(payload?.error ?? "Não foi possível enviar.");
      return;
    }

    setEnviado(true);
    setTitulo("");
    setMensagem("");
  }

  if (enviado) {
    return (
      <Card className="text-center py-8 space-y-3">
        <CheckCircle2 size={40} className="mx-auto text-green-400" />
        <p className="font-bold">Sugestão enviada!</p>
        <p className="text-sm text-muted">
          Obrigado por ajudar a melhorar o Infoway Pro. Sua ideia foi registrada.
        </p>
        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={() => setEnviado(false)}
        >
          Enviar outra
        </Button>
      </Card>
    );
  }

  return (
    <div id="enviar-sugestao" className="scroll-mt-4">
    <Card className="space-y-4">
      <div>
        <h2 className="font-bold text-lg">Envie sua sugestão</h2>
        <p className="text-sm text-muted mt-1">
          Bugs, ideias de animação, avatares, competições ou novos assuntos — contamos com você.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="flex flex-col gap-1.5">
          <label className="text-sm text-muted font-medium">Categoria</label>
          <select
            value={categoria}
            onChange={(e) => setCategoria(e.target.value as SugestaoCategoria)}
            className="w-full px-4 py-3 rounded-xl bg-surface-elevated border border-surface-border text-foreground focus:outline-none focus:border-accent"
          >
            {CATEGORIAS.map((c) => (
              <option key={c} value={c}>
                {CATEGORIA_LABEL[c]}
              </option>
            ))}
          </select>
        </div>

        <Input
          label="Título"
          placeholder="Ex.: Mais avatares de robô"
          value={titulo}
          onChange={(e) => setTitulo(e.target.value)}
          maxLength={80}
          required
        />

        <div className="flex flex-col gap-1.5">
          <label
            htmlFor="sugestao-mensagem"
            className="text-sm text-muted font-medium"
          >
            Descrição
          </label>
          <textarea
            id="sugestao-mensagem"
            rows={4}
            placeholder="Conte o que você gostaria de ver no sistema..."
            value={mensagem}
            onChange={(e) => setMensagem(e.target.value)}
            maxLength={1000}
            className="w-full px-4 py-3 rounded-xl bg-surface-elevated border border-surface-border text-foreground placeholder:text-muted/60 focus:outline-none focus:border-accent resize-none"
            required
          />
        </div>

        {erro && <p className="text-sm text-red-400">{erro}</p>}

        <Button type="submit" fullWidth disabled={loading} className="gap-2">
          <Send size={18} />
          {loading ? "Enviando..." : "Enviar sugestão"}
        </Button>
      </form>
    </Card>
    </div>
  );
}
