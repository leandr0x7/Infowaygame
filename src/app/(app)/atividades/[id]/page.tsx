"use client";

import { use } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, CheckCircle2 } from "@/lib/icons/game";
import { useAtividadeDetail } from "@/hooks/useAtividades";
import { AtividadeResultScreen } from "@/components/atividades/AtividadeResultScreen";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { labelModuloAtividade, labelLiberacaoAtividade, ATIVIDADE_INTERVALO_DIAS } from "@/lib/gamification/atividade-progresso";
import { captureChatKeyboardBaseline, liftFieldAboveKeyboard } from "@/hooks/useKeyboardOpen";

type PageProps = {
  params: Promise<{ id: string }>;
};

export default function AtividadeDetailPage({ params }: PageProps) {
  const { id } = use(params);
  const router = useRouter();
  const {
    atividade,
    respostas,
    setResposta,
    concluida,
    disponivel,
    diasRestantes,
    showResult,
    loading,
    submitting,
    error,
    submit,
    podeEnviar,
  } = useAtividadeDetail(id);

  const moduloLabel = atividade
    ? labelModuloAtividade(
        atividade.modulo?.trilha?.nome,
        atividade.modulo?.titulo
      )
    : "";

  const lockedMessage =
    diasRestantes != null && diasRestantes > 0
      ? `${labelLiberacaoAtividade(diasRestantes)}. Em geral a próxima aula libera ${ATIVIDADE_INTERVALO_DIAS} dias após a anterior; se você demorar uma semana ou mais, ela já libera na hora.`
      : "Conclua a atividade anterior da apostila para desbloquear esta.";

  const respostaPreview = atividade?.questoes
    ?.map((q, i) => {
      const texto = (respostas[q.id] ?? "").trim();
      if (!texto) return null;
      return `${i + 1}. ${texto}`;
    })
    .filter(Boolean)
    .join("\n\n") ?? "";

  if (loading) {
    return (
      <div className="space-y-4">
        <div className="h-6 w-32 bg-surface-border rounded animate-pulse" />
        <div className="h-40 bg-surface-border rounded-2xl animate-pulse" />
      </div>
    );
  }

  if (!atividade) {
    return (
      <Card className="text-center py-8">
        <p className="text-muted">{error ?? "Atividade não encontrada."}</p>
        <Link href="/atividades/lista" className="text-accent text-sm mt-4 inline-block">
          Voltar
        </Link>
      </Card>
    );
  }

  if (showResult) {
    return (
      <AtividadeResultScreen
        titulo={atividade.titulo}
        moduloLabel={moduloLabel}
        respostaPreview={respostaPreview}
        onContinue={() => {
          router.push("/atividades/lista");
        }}
      />
    );
  }

  if (!disponivel) {
    return (
      <div className="space-y-4">
        <Link
          href="/atividades/lista"
          className="inline-flex items-center gap-1 text-sm text-muted hover:text-foreground"
        >
          <ArrowLeft size={16} />
          Atividades
        </Link>
        <Card className="text-center py-8">
          <p className="font-semibold mb-2">Atividade bloqueada</p>
          <p className="text-sm text-muted">{lockedMessage}</p>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <Link
        href="/atividades/lista"
        className="inline-flex items-center gap-1 text-sm text-muted hover:text-foreground"
      >
        <ArrowLeft size={16} />
        Atividades
      </Link>

      <div>
        <p className="text-xs text-muted font-medium">{moduloLabel}</p>
        <h1 className="text-xl font-bold mt-1">{atividade.titulo}</h1>
        <p className="text-sm text-muted mt-1">
          {(atividade.questoes?.length ?? 0) <= 1
            ? "Responda a questão abaixo."
            : "Responda as questões abaixo."}
        </p>
      </div>

      <div className="space-y-4">
        {(atividade.questoes ?? []).map((questao, index) => (
          <Card key={questao.id} className="p-4 space-y-3">
            <p className="text-sm font-medium leading-relaxed">
              <span className="text-accent mr-1">{index + 1}.</span>
              {questao.enunciado}
            </p>
            <textarea
              value={respostas[questao.id] ?? ""}
              onChange={(e) => setResposta(questao.id, e.target.value)}
              onPointerDown={() => captureChatKeyboardBaseline()}
              onFocus={(e) => {
                captureChatKeyboardBaseline();
                const field = e.currentTarget;
                window.requestAnimationFrame(() => liftFieldAboveKeyboard(field));
                window.setTimeout(() => liftFieldAboveKeyboard(field), 160);
                window.setTimeout(() => liftFieldAboveKeyboard(field), 360);
              }}
              rows={4}
              placeholder="Sua resposta..."
              className="w-full scroll-mb-24 rounded-xl border border-surface-border bg-background px-4 py-3 text-base resize-y min-h-[100px] focus:outline-none focus:ring-2 focus:ring-accent/50"
              disabled={submitting}
            />
          </Card>
        ))}
      </div>

      {error && <p className="text-sm text-red-400">{error}</p>}

      {concluida ? (
        <div className="flex items-center gap-2 text-green-400 text-sm">
          <CheckCircle2 size={18} />
          Atividade enviada — você pode editar e reenviar.
        </div>
      ) : null}

      <Button
        fullWidth
        size="lg"
        onClick={submit}
        disabled={submitting || !podeEnviar()}
      >
        {submitting
          ? "Enviando..."
          : concluida
            ? "Atualizar respostas"
            : "Enviar atividade"}
      </Button>
    </div>
  );
}
