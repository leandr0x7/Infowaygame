import { create } from "zustand";
import { persist } from "zustand/middleware";

/**
 * Progresso salvo no aparelho: coleção (o que o aluno já acertou),
 * cristais (moeda do jogo) e níveis de melhoria da prancha.
 * Local de propósito: nada aqui vale XP/moedas da conta — isso vem da RPC.
 */

export type Melhoria = "velocidade" | "controle" | "salto" | "ima";

export const MELHORIA_MAX = 5;
export const MELHORIAS: { id: Melhoria; nome: string; desc: string }[] = [
  { id: "velocidade", nome: "Velocidade", desc: "Menos arrasto do ar: desce mais rápido." },
  { id: "controle", nome: "Controle", desc: "Curvas mais rápidas e borda mais firme." },
  { id: "salto", nome: "Salto", desc: "Pulo e rampas te levam mais alto." },
  { id: "ima", nome: "Ímã", desc: "Pega itens um pouco mais de longe." },
];

export function custoMelhoria(nivel: number) {
  return 40 + nivel * 35;
}

type Registro = { certos: number; erros: number };

interface ProgressState {
  colecao: Record<string, Registro>;
  cristais: number;
  melhorias: Record<Melhoria, number>;
  corridas: number;
  recorde: number;
  registrarCorrida: (resultados: Record<string, Registro>, pontos: number) => number;
  comprarMelhoria: (m: Melhoria) => boolean;
}

export const useSnowboardProgress = create<ProgressState>()(
  persist(
    (set, get) => ({
      colecao: {},
      cristais: 0,
      melhorias: { velocidade: 0, controle: 0, salto: 0, ima: 0 },
      corridas: 0,
      recorde: 0,

      /** Soma a corrida na coleção e paga cristais. Retorna os cristais ganhos. */
      registrarCorrida: (resultados, pontos) => {
        const s = get();
        const colecao = { ...s.colecao };
        for (const [id, r] of Object.entries(resultados)) {
          const prev = colecao[id] ?? { certos: 0, erros: 0 };
          colecao[id] = { certos: prev.certos + r.certos, erros: prev.erros + r.erros };
        }
        const ganhos = Math.max(0, Math.floor(pontos / 40));
        set({
          colecao,
          cristais: s.cristais + ganhos,
          corridas: s.corridas + 1,
          recorde: Math.max(s.recorde, pontos),
        });
        return ganhos;
      },

      comprarMelhoria: (m) => {
        const s = get();
        const nivel = s.melhorias[m];
        const custo = custoMelhoria(nivel);
        if (nivel >= MELHORIA_MAX || s.cristais < custo) return false;
        set({ cristais: s.cristais - custo, melhorias: { ...s.melhorias, [m]: nivel + 1 } });
        return true;
      },
    }),
    { name: "infoplay-snowboard-progress-v1" }
  )
);

/** Itens que o aluno já acertou ao menos uma vez (desbloqueados na coleção). */
export function itensDescobertos(colecao: Record<string, Registro>) {
  return Object.entries(colecao).filter(([, r]) => r.certos > 0).length;
}
