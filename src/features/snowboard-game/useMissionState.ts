import { create } from "zustand";
import { ITEM_BY_ID, type Categoria } from "./lib/knowledge";
import { missaoTexto, type Fase, type Pergunta } from "./lib/missions";

export type Feedback = {
  ok: boolean;
  /** item que gerou o feedback (mostra a dica) */
  itemId: string;
  /** contador para reanimar o mesmo texto */
  seq: number;
};

type Resultado = { certos: number; erros: number };

interface MissionState {
  fases: Fase[];
  faseIdx: number;
  /** acertos na fase de coleta atual */
  progresso: number;
  faseConcluida: boolean;
  /** banner grande no início de cada fase */
  bannerSeq: number;
  feedback: Feedback | null;
  resultados: Record<string, Resultado>;
  porCategoria: Partial<Record<Categoria, Resultado>>;
  portoes: Resultado;
  /** Próximo portão-resposta à frente (texto no HUD) */
  pergunta: Pergunta | null;
  /** Cristais pagos na chegada (relatório do lobby) */
  cristaisGanhos: number;
  /** Ponto do mapa → índice em ITENS (só fases de coleta) */
  spotItens: Record<number, number>;
  /** Pontos já coletados nesta descida */
  pegos: Record<number, true>;
  /** Item mais próximo à frente (bússola do HUD) */
  rumo: { lado: number; dist: number; tipo: string } | null;
  setSpotItens: (m: Record<number, number>) => void;
  pegar: (spotId: number) => void;
  setRumo: (r: MissionState["rumo"]) => void;
  setPergunta: (q: Pergunta | null) => void;
  iniciar: (fases: Fase[]) => void;
  entrarFase: (i: number) => void;
  registrar: (itemId: string, ok: boolean) => void;
  registrarPortao: (ok: boolean) => void;
  concluirFase: () => void;
}

export const useMissionState = create<MissionState>((set, get) => ({
  fases: [],
  faseIdx: 0,
  progresso: 0,
  faseConcluida: false,
  bannerSeq: 0,
  feedback: null,
  resultados: {},
  porCategoria: {},
  portoes: { certos: 0, erros: 0 },
  pergunta: null,
  cristaisGanhos: 0,
  spotItens: {},
  pegos: {},
  rumo: null,

  setSpotItens: (m) => set({ spotItens: m, pegos: {} }),
  pegar: (spotId) => set({ pegos: { ...get().pegos, [spotId]: true } }),
  setRumo: (r) => {
    const o = get().rumo;
    if (o === r || (o && r && o.lado === r.lado && o.tipo === r.tipo && Math.abs(o.dist - r.dist) < 5)) return;
    set({ rumo: r });
  },

  setPergunta: (q) => {
    if (get().pergunta !== q) set({ pergunta: q });
  },

  iniciar: (fases) =>
    set({
      fases,
      faseIdx: 0,
      progresso: 0,
      faseConcluida: false,
      bannerSeq: get().bannerSeq + 1,
      feedback: null,
      resultados: {},
      porCategoria: {},
      portoes: { certos: 0, erros: 0 },
      pergunta: null,
      cristaisGanhos: 0,
      spotItens: {},
      pegos: {},
      rumo: null,
    }),

  entrarFase: (i) => {
    if (i === get().faseIdx) return;
    set({ faseIdx: i, progresso: 0, faseConcluida: false, bannerSeq: get().bannerSeq + 1 });
  },

  registrar: (itemId, ok) => {
    const s = get();
    const cat = ITEM_BY_ID[itemId]?.cat;
    const prev = s.resultados[itemId] ?? { certos: 0, erros: 0 };
    const prevCat = (cat && s.porCategoria[cat]) || { certos: 0, erros: 0 };
    const inc = (r: Resultado) => (ok ? { ...r, certos: r.certos + 1 } : { ...r, erros: r.erros + 1 });
    set({
      resultados: { ...s.resultados, [itemId]: inc(prev) },
      porCategoria: cat ? { ...s.porCategoria, [cat]: inc(prevCat) } : s.porCategoria,
      progresso: ok ? s.progresso + 1 : s.progresso,
      feedback: { ok, itemId, seq: (s.feedback?.seq ?? 0) + 1 },
    });
  },

  registrarPortao: (ok) => {
    const p = get().portoes;
    set({ portoes: ok ? { ...p, certos: p.certos + 1 } : { ...p, erros: p.erros + 1 } });
  },

  concluirFase: () => set({ faseConcluida: true }),
}));

export function faseAtualTexto() {
  const s = useMissionState.getState();
  const f = s.fases[s.faseIdx];
  return f ? missaoTexto(f) : "";
}
