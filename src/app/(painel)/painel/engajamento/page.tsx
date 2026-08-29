import { PainelPicosUsoPanel } from "@/components/painel/PainelPicosUsoPanel";

export default function PainelEngajamentoPage() {
  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-xl font-bold">Engajamento · uso simultâneo</h2>
        <p className="mt-1 text-sm text-muted">
          Medidor de picos: quantas pessoas estão online ao mesmo tempo, com
          dia, horário e detalhe (alunos / professores).
        </p>
      </div>
      <PainelPicosUsoPanel />
    </div>
  );
}
