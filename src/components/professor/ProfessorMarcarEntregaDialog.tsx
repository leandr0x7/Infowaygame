"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { professorMarcarAtividadeAluno } from "@/lib/data/professor-alunos-checklist";

export type ProfessorMarcarEntregaTarget = {
  alunoId: string;
  alunoNome: string;
  atividadeId: string;
  atividadeLabel: string;
};

type Props = {
  target: ProfessorMarcarEntregaTarget | null;
  onClose: () => void;
  onMarked: (target: ProfessorMarcarEntregaTarget) => void;
};

export function ProfessorMarcarEntregaDialog({
  target,
  onClose,
  onMarked,
}: Props) {
  const [loading, setLoading] = useState(false);
  const [erro, setErro] = useState("");

  useEffect(() => {
    setErro("");
    setLoading(false);
  }, [target?.alunoId, target?.atividadeId]);

  async function confirmar() {
    if (!target || loading) return;
    setLoading(true);
    setErro("");
    try {
      await professorMarcarAtividadeAluno(createClient(), {
        alunoId: target.alunoId,
        atividadeId: target.atividadeId,
      });
      onMarked(target);
      onClose();
    } catch (e) {
      setErro(e instanceof Error ? e.message : "Não foi possível marcar.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <ConfirmDialog
      open={target != null}
      title="Confirmar entrega?"
      confirmLabel="Confirmar"
      cancelLabel="Não"
      destructive={false}
      loading={loading}
      loadingLabel="Marcando…"
      onConfirm={() => void confirmar()}
      onCancel={loading ? () => undefined : () => {
        setErro("");
        onClose();
      }}
      message={
        target ? (
          <div className="space-y-2">
            <p>
              Confirma que{" "}
              <span className="font-semibold text-foreground">
                {target.alunoNome}
              </span>{" "}
              entregou esta atividade?
            </p>
            <p className="text-foreground">{target.atividadeLabel}</p>
            {erro ? (
              <p className="text-sm text-red-400">{erro}</p>
            ) : null}
          </div>
        ) : (
          ""
        )
      }
    />
  );
}
