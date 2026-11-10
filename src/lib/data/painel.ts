import type { SupabaseClient } from "@supabase/supabase-js";

export type PainelAluno = {
  id: string;
  username: string;
  display_name: string;
  nome_completo: string | null;
  turma_id: string | null;
  professor_nome: string | null;
  dia_semana: string | null;
  turno: string | null;
  role: string;
  created_at: string;
  pontos_temporada?: number;
};

export type PainelPerfilPapel = "student" | "teacher";

export type PainelTurma = {
  id: string;
  professor_nome: string;
  dia_semana: string;
  turno: string;
  alunos: number;
};

export type PainelAtividade = {
  id: string;
  titulo: string;
  aula_numero: number | null;
  ordem_global: number | null;
  ativo: boolean;
};

export type PainelCodigo = {
  id: string;
  codigo: string;
  tipo: string;
  pontos: number;
  mensagem_sucesso: string;
  mensagem_login: string | null;
  max_usos: number | null;
  ativo: boolean;
  expira_em: string | null;
  usos: number;
  created_at: string;
};

export type PainelMetricas = {
  gerado_em: string;
  presenca: {
    online_agora: number;
    ativos_1h: number;
    ativos_24h: number;
    ativos_7d: number;
    nunca_vistos: number;
  };
  contas: {
    total: number;
    alunos: number;
    professores: number;
    gestores: number;
    outros: number;
    cadastrados_hoje: number;
    cadastrados_7d: number;
    cadastrados_30d: number;
  };
  turmas: {
    total: number;
    com_alunos: number;
    alunos_sem_turma: number;
  };
  conteudo: {
    questoes: number;
    variantes: number;
    trilhas: number;
    licoes: number;
    atividades: number;
  };
  engajamento: {
    quizzes_hoje: number;
    quizzes_7d: number;
    arena_partidas_hoje: number;
    arena_partidas_7d: number;
    duelos_abertos: number;
    ofensiva_ativa: number;
  };
  economia: {
    moedas_em_circulacao: number;
    media_moedas_aluno: number;
    codigos_ativos: number;
    resgates_codigos_7d: number;
  };
  loja: {
    itens: number;
    compras_total: number;
    compras_7d: number;
  };
};

export async function painelMetricas(supabase: SupabaseClient) {
  const { data, error } = await supabase.rpc("painel_metricas");
  if (error) throw error;
  return data as PainelMetricas;
}

export type UsoPicoDetalhe = {
  online_count: number;
  alunos_count: number;
  professores_count: number;
  outros_count: number;
  amostrado_em: string;
  periodo_chave?: string;
  tipo?: string;
};

export type PainelUsoSimultaneo = {
  gerado_em: string;
  timezone: string;
  janela_online_min: number;
  amostra_intervalo_seg: number;
  online_agora: number;
  pico_hoje: UsoPicoDetalhe | null;
  pico_global: UsoPicoDetalhe | null;
  pico_7d: UsoPicoDetalhe | null;
  amostras_24h: Array<{
    amostrado_em: string;
    online_count: number;
    alunos_count: number;
    professores_count: number;
    outros_count: number;
    rotulo: string;
  }>;
  picos_por_hora: Array<{
    periodo_chave: string;
    periodo_inicio: string;
    online_count: number;
    alunos_count: number;
    professores_count: number;
    outros_count: number;
    amostrado_em: string;
    dia_label: string;
    hora_label: string;
    pico_em_label: string;
  }>;
  picos_por_dia: Array<{
    periodo_chave: string;
    periodo_inicio: string;
    online_count: number;
    alunos_count: number;
    professores_count: number;
    outros_count: number;
    amostrado_em: string;
    dia_label: string;
    pico_em_label: string;
  }>;
  top_picos_hora: Array<{
    periodo_chave: string;
    online_count: number;
    alunos_count: number;
    professores_count: number;
    outros_count: number;
    amostrado_em: string;
    dia_label: string;
    hora_label: string;
    pico_em_label: string;
  }>;
  resumo_dias: Array<{
    dia: string;
    dia_label: string;
    pico: number;
    media: number;
    pico_alunos: number;
    amostras: number;
  }>;
};

export async function painelUsoSimultaneo(
  supabase: SupabaseClient,
  dias = 14
) {
  const { data, error } = await supabase.rpc("painel_uso_simultaneo", {
    p_dias: dias,
  });
  if (error) throw error;
  return data as PainelUsoSimultaneo;
}

export async function painelListarAlunos(
  supabase: SupabaseClient,
  opts?: {
    busca?: string;
    turmaId?: string | null;
    role?: PainelPerfilPapel;
  }
) {
  const { data, error } = await supabase.rpc("painel_listar_alunos", {
    p_busca: opts?.busca ?? null,
    p_turma_id: opts?.turmaId ?? null,
    p_limit: 100,
    p_role: opts?.role ?? "student",
  });
  if (error) throw error;
  return (data as PainelAluno[]) ?? [];
}

export async function painelAtualizarAluno(
  supabase: SupabaseClient,
  payload: {
    profileId: string;
    displayName?: string;
    nomeCompleto?: string;
    professorNome?: string;
    diaSemana?: string;
    turno?: string;
    username?: string;
  }
) {
  const { data, error } = await supabase.rpc("painel_atualizar_aluno", {
    p_profile_id: payload.profileId,
    p_display_name: payload.displayName ?? null,
    p_nome_completo: payload.nomeCompleto ?? null,
    p_professor_nome: payload.professorNome ?? null,
    p_dia_semana: payload.diaSemana ?? null,
    p_turno: payload.turno ?? null,
    p_username: payload.username ?? null,
  });
  if (error) throw error;
  return data;
}

export async function painelApagarAlunoDb(
  supabase: SupabaseClient,
  profileId: string
) {
  const { data, error } = await supabase.rpc("painel_apagar_aluno", {
    p_profile_id: profileId,
  });
  if (error) throw error;
  return data as { ok: boolean; username: string; profile_id: string };
}

export async function painelListarTurmas(supabase: SupabaseClient) {
  const { data, error } = await supabase.rpc("painel_listar_turmas");
  if (error) throw error;
  return (data as PainelTurma[]) ?? [];
}

export async function painelListarAtividades(supabase: SupabaseClient) {
  const { data, error } = await supabase.rpc("painel_listar_atividades");
  if (error) throw error;
  return (data as PainelAtividade[]) ?? [];
}

export async function painelLiberarAtividade(
  supabase: SupabaseClient,
  opts: { atividadeId: string; turmaId?: string; profileId?: string }
) {
  const { data, error } = await supabase.rpc("painel_liberar_atividade", {
    p_atividade_id: opts.atividadeId,
    p_turma_id: opts.turmaId ?? null,
    p_profile_id: opts.profileId ?? null,
  });
  if (error) throw error;
  return data;
}

export async function painelLiberarAtividadesLote(
  supabase: SupabaseClient,
  opts: { atividadeIds: string[]; turmaId?: string; profileId?: string }
) {
  const { data, error } = await supabase.rpc(
    "painel_liberar_atividades_lote",
    {
      p_atividade_ids: opts.atividadeIds,
      p_turma_id: opts.turmaId ?? null,
      p_profile_id: opts.profileId ?? null,
    }
  );
  if (error) throw error;
  return data as { ok: boolean; liberadas: number };
}

export async function painelPreviewMarcar(
  supabase: SupabaseClient,
  opts: {
    atividadeIds: string[];
    turmaId?: string;
    profileIds?: string[];
  }
) {
  const { data, error } = await supabase.rpc("painel_preview_marcar_atividades", {
    p_atividade_ids: opts.atividadeIds,
    p_turma_id: opts.turmaId ?? null,
    p_profile_ids: opts.profileIds ?? null,
  });
  if (error) throw error;
  return data as {
    alunos: number;
    atividades: number;
    serao_marcados: number;
    ja_tinham: number;
  };
}

export async function painelMarcarConcluidas(
  supabase: SupabaseClient,
  opts: {
    atividadeIds: string[];
    turmaId?: string;
    profileIds?: string[];
    motivo?: string;
  }
) {
  const { data, error } = await supabase.rpc(
    "painel_marcar_atividades_concluidas",
    {
      p_atividade_ids: opts.atividadeIds,
      p_turma_id: opts.turmaId ?? null,
      p_profile_ids: opts.profileIds ?? null,
      p_motivo: opts.motivo ?? "retroativo_painel",
    }
  );
  if (error) throw error;
  return data as { ok: boolean; inseridos: number; pulados: number };
}

export async function painelCriarCodigo(
  supabase: SupabaseClient,
  opts: {
    codigo: string;
    pontos: number;
    tipo?: "bonus_pontos" | "bonus_moedas";
    mensagemSucesso?: string;
    mensagemLogin?: string;
    maxUsos?: number | null;
  }
) {
  const { data, error } = await supabase.rpc("painel_criar_codigo", {
    p_codigo: opts.codigo,
    p_pontos: opts.pontos,
    p_tipo: opts.tipo ?? "bonus_pontos",
    p_mensagem_sucesso: opts.mensagemSucesso ?? undefined,
    p_mensagem_login: opts.mensagemLogin ?? null,
    p_max_usos: opts.maxUsos ?? null,
    p_expira_em: null,
  });
  if (error) throw error;
  return data as PainelCodigo;
}

export async function painelListarCodigos(supabase: SupabaseClient) {
  const { data, error } = await supabase.rpc("painel_listar_codigos");
  if (error) throw error;
  return (data as PainelCodigo[]) ?? [];
}

export type PainelRankingArenaItem = {
  posicao: number;
  profile_id: string;
  username: string;
  display_name: string;
  avatar_url: string | null;
  role?: string;
  turma_id: string | null;
  professor_nome: string | null;
  dia_semana: string | null;
  turno: string | null;
  pontos_temporada: number;
  partidas_jogadas: number;
  melhor_rodada_pontos: number;
  tem_ranking: boolean;
  /** Não aparece nem ocupa posição no ranking (continua acumulando PA). */
  ranking_oculto?: boolean;
  /** Ranqueada: "alto" = acertos valem metade. */
  arena_dificuldade?: "normal" | "alto";
  /** Alto só a partir deste PA (null = sempre). */
  arena_dificuldade_alto_pa?: number | null;
  dificuldade_alta_ativa?: boolean;
  eu?: boolean;
};

export type PainelRankingArenaResult = {
  temporada: {
    id: string;
    slug: string;
    inicio: string;
    fim: string;
    ativa: boolean;
  } | null;
  itens: PainelRankingArenaItem[];
};

export async function painelListarRankingArena(
  supabase: SupabaseClient,
  opts?: { busca?: string; limit?: number }
) {
  const { data, error } = await supabase.rpc("painel_listar_ranking_arena", {
    p_busca: opts?.busca?.trim() || null,
    p_limit: opts?.limit ?? 100,
  });
  if (error) throw error;
  const row = data as PainelRankingArenaResult | null;
  return {
    temporada: row?.temporada ?? null,
    itens: row?.itens ?? [],
  };
}

export async function painelSetPontosArena(
  supabase: SupabaseClient,
  profileId: string,
  pontos: number
) {
  const { data, error } = await supabase.rpc("painel_set_pontos_arena", {
    p_profile_id: profileId,
    p_pontos: pontos,
  });
  if (error) throw error;
  return data as {
    profile_id: string;
    username: string;
    temporada_id: string;
    temporada_slug: string;
    pontos_antes: number;
    pontos_temporada: number;
  };
}

export async function painelSetRankingOculto(
  supabase: SupabaseClient,
  profileId: string,
  oculto: boolean
) {
  const { error } = await supabase.rpc("painel_set_ranking_oculto", {
    p_profile_id: profileId,
    p_oculto: oculto,
  });
  if (error) throw error;
}

export async function painelSetArenaDificuldade(
  supabase: SupabaseClient,
  profileId: string,
  nivel: "normal" | "alto",
  aPartirPa: number | null
) {
  const { error } = await supabase.rpc("painel_set_arena_dificuldade", {
    p_profile_id: profileId,
    p_nivel: nivel,
    p_a_partir_pa: aPartirPa,
  });
  if (error) throw error;
}

export async function resgatarCodigoPainel(
  supabase: SupabaseClient,
  codigo: string
) {
  const { data, error } = await supabase.rpc("resgatar_codigo_painel", {
    p_codigo: codigo,
  });
  if (error) throw error;
  return data as {
    ok: boolean;
    tipo?: string;
    pontos: number;
    moedas?: number;
    mensagem: string;
    mensagem_login: string | null;
  };
}

export const PENDING_CODIGO_KEY = "infoway_pending_codigo";
