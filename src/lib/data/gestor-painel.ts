import type { SupabaseClient } from "@supabase/supabase-js";

export interface GestorModuloStats {
  modulo_id: string;
  titulo: string;
  atividades_total: number;
  atividades_com_entrega: number;
  pct_enviadas: number;
  alunos_responderam: number;
  total_alunos: number;
}

export interface GestorTurmaStats {
  turma_id: string;
  turma_key: string;
  label: string;
  professor_nome: string | null;
  dia_semana: string | null;
  turno: string | null;
  curso: string | null;
  total_alunos: number;
  alunos_responderam: number;
  total_entregas: number;
  atividades_com_entrega: number;
  total_atividades: number;
  pct_alunos: number;
  pct_atividades: number;
  status_entrega: "entregando" | "sem_entrega";
  modulos: GestorModuloStats[];
}

export interface GestorPainelResumo {
  total_turmas: number;
  turmas_com_entrega: number;
  turmas_sem_entrega: number;
  total_alunos: number;
  alunos_que_responderam: number;
  total_atividades: number;
  total_entregas: number;
}

/** Turma que entregou uma atividade específica (sem enunciados/questões). */
export interface GestorAtividadeTurmaEntrega {
  turma_key: string;
  label: string;
  alunos_responderam: number;
  total_alunos: number;
}

/** Atividade de um módulo (trilha), com o status de entrega por turma. */
export interface GestorModuloAtividade {
  atividade_id: string;
  titulo: string;
  aula_numero: number | null;
  turmas_entregando_count: number;
  turmas_total: number;
  turmas_entregando: GestorAtividadeTurmaEntrega[];
}

/** Módulo = uma das 7 trilhas essenciais (Fase 1), com suas atividades. */
export interface GestorModuloAtividades {
  modulo_id: string;
  titulo: string;
  atividades_total: number;
  atividades: GestorModuloAtividade[];
}

export interface GestorPainelData {
  resumo: GestorPainelResumo;
  professores: string[];
  turmas: GestorTurmaStats[];
  /** Módulo (trilha) → atividade → turmas entregando. Nunca inclui enunciados/questões. */
  modulos_atividades: GestorModuloAtividades[];
}

const EMPTY: GestorPainelData = {
  resumo: {
    total_turmas: 0,
    turmas_com_entrega: 0,
    turmas_sem_entrega: 0,
    total_alunos: 0,
    alunos_que_responderam: 0,
    total_atividades: 0,
    total_entregas: 0,
  },
  professores: [],
  turmas: [],
  modulos_atividades: [],
};

export async function fetchGestorPainelAtividades(
  supabase: SupabaseClient,
  professor?: string | null
): Promise<GestorPainelData> {
  const { data, error } = await supabase.rpc("gestor_painel_atividades", {
    p_professor: professor?.trim() || null,
  });

  if (error) throw error;
  if (!data || typeof data !== "object") return EMPTY;

  const payload = data as Partial<GestorPainelData>;
  return {
    resumo: { ...EMPTY.resumo, ...(payload.resumo ?? {}) },
    professores: Array.isArray(payload.professores) ? payload.professores : [],
    turmas: Array.isArray(payload.turmas) ? payload.turmas : [],
    modulos_atividades: Array.isArray(payload.modulos_atividades)
      ? payload.modulos_atividades
      : [],
  };
}
