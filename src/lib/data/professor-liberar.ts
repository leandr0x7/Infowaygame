import type { SupabaseClient } from "@supabase/supabase-js";
import { materiaLabelCurto } from "@/lib/data/professor-alunos-checklist";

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
  trilha_slug: string | null;
  trilha_nome: string | null;
  trilha_ordem: number;
};

export type ProfessorLiberarMateriaGrupo = {
  key: string;
  label: string;
  atividades: ProfessorLiberarAtividade[];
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
  const { data, error } = await supabase
    .from("atividades")
    .select(
      `
      id,
      titulo,
      aula_numero,
      ordem_global,
      ativo,
      modulo:modulos(
        ordem,
        trilha:trilhas(id, slug, nome, ordem)
      )
    `
    )
    .order("ordem_global", { ascending: true });

  if (error) throw error;

  const mapped: ProfessorLiberarAtividade[] = (data ?? []).map((row) => {
    const moduloRaw = row.modulo as
      | {
          ordem?: number;
          trilha?:
            | { id: string; slug: string; nome: string; ordem: number }
            | { id: string; slug: string; nome: string; ordem: number }[]
            | null;
        }
      | {
          ordem?: number;
          trilha?:
            | { id: string; slug: string; nome: string; ordem: number }
            | { id: string; slug: string; nome: string; ordem: number }[]
            | null;
        }[]
      | null;
    const modulo = Array.isArray(moduloRaw) ? moduloRaw[0] : moduloRaw;
    const trilhaRaw = modulo?.trilha;
    const trilha = Array.isArray(trilhaRaw) ? trilhaRaw[0] : trilhaRaw;

    return {
      id: row.id as string,
      titulo: row.titulo as string,
      aula_numero: (row.aula_numero as number | null) ?? null,
      ordem_global: (row.ordem_global as number | null) ?? null,
      ativo: Boolean(row.ativo),
      trilha_slug: trilha?.slug ?? null,
      trilha_nome: trilha?.nome ?? null,
      trilha_ordem: trilha?.ordem ?? 999,
    };
  });

  mapped.sort(
    (a, b) =>
      a.trilha_ordem - b.trilha_ordem ||
      (a.ordem_global ?? 999) - (b.ordem_global ?? 999)
  );

  return mapped;
}

const MATERIA_ORDEM_FALLBACK = [
  "IPD",
  "Windows",
  "Segurança",
  "Word",
  "Excel",
  "PowerPoint",
  "Workspace",
];

export function groupLiberarAtividadesPorMateria(
  atividades: ProfessorLiberarAtividade[]
): ProfessorLiberarMateriaGrupo[] {
  const temTrilha = atividades.some((a) => a.trilha_slug || a.trilha_nome);
  if (!temTrilha) {
    const grupos: ProfessorLiberarMateriaGrupo[] = [];
    let i = 0;
    for (const a of atividades) {
      const aula = a.aula_numero ?? 0;
      const atual = grupos[grupos.length - 1];
      if (!atual || (aula === 1 && atual.atividades.length > 0)) {
        grupos.push({
          key: `materia-${i}`,
          label: MATERIA_ORDEM_FALLBACK[i] ?? `Módulo ${i + 1}`,
          atividades: [a],
        });
        i += 1;
      } else {
        atual.atividades.push(a);
      }
    }
    return grupos;
  }

  const grupos = new Map<string, ProfessorLiberarMateriaGrupo>();
  for (const a of atividades) {
    const key = a.trilha_slug ?? a.trilha_nome ?? "__outros__";
    const label = materiaLabelCurto(a.trilha_slug, a.trilha_nome);
    let grupo = grupos.get(key);
    if (!grupo) {
      grupo = { key, label, atividades: [] };
      grupos.set(key, grupo);
    }
    grupo.atividades.push(a);
  }
  return [...grupos.values()];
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
