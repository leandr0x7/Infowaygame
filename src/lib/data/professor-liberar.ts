import type { SupabaseClient } from "@supabase/supabase-js";

export type ProfessorLiberarTurma = {
  id: string;
  professor_nome: string;
  dia_semana: string;
  turno: string;
  alunos: number;
};

export type ProfessorLiberarAtividade = {
  id: string;
  titulo: string;
  aula_numero: number | null;
  ordem_global: number | null;
  ativo: boolean;
};

export type ProfessorLiberarPreview = {
  turma_id: string;
  ordem_global_max: number;
  alunos: number;
  atividades: number;
  a_liberar: number;
  ja_liberadas: number;
  serao_marcados: number;
  ja_tinham: number;
};

export type ProfessorLiberarResultado = {
  ok: boolean;
  turma_id: string;
  ordem_global_max: number;
  atividades: number;
  alunos: number;
  liberadas: number;
  ja_liberadas: number;
  inseridos: number;
  pulados: number;
};

export async function professorListarMinhasTurmas(supabase: SupabaseClient) {
  const { data, error } = await supabase.rpc("professor_listar_minhas_turmas");
  if (error) throw error;
  return (data as ProfessorLiberarTurma[]) ?? [];
}

export async function professorListarAtividadesLiberar(
  supabase: SupabaseClient
) {
  const { data, error } = await supabase.rpc("professor_listar_atividades");
  if (error) throw error;
  return (data as ProfessorLiberarAtividade[]) ?? [];
}

export async function professorPreviewAteAula(
  supabase: SupabaseClient,
  opts: { turmaId: string; ordemGlobalMax: number }
) {
  const { data, error } = await supabase.rpc("professor_preview_ate_aula", {
    p_turma_id: opts.turmaId,
    p_ordem_global_max: opts.ordemGlobalMax,
  });
  if (error) throw error;
  return data as ProfessorLiberarPreview;
}

export async function professorLiberarEMarcarAteAula(
  supabase: SupabaseClient,
  opts: { turmaId: string; ordemGlobalMax: number; motivo?: string }
) {
  const { data, error } = await supabase.rpc(
    "professor_liberar_e_marcar_ate_aula",
    {
      p_turma_id: opts.turmaId,
      p_ordem_global_max: opts.ordemGlobalMax,
      p_motivo: opts.motivo ?? "meio_ano_professor",
    }
  );
  if (error) throw error;
  return data as ProfessorLiberarResultado;
}
