-- Métricas leves do Super Painel Dev (só contagens, sem listar perfis)

CREATE OR REPLACE FUNCTION public.painel_metricas()
RETURNS JSONB
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path TO 'public'
AS $$
BEGIN
  IF NOT public.is_painel_dev() THEN
    RAISE EXCEPTION 'Acesso negado';
  END IF;

  RETURN jsonb_build_object(
    'gerado_em', now(),
    'presenca', jsonb_build_object(
      'online_agora', (
        SELECT count(*)::int FROM profiles
        WHERE last_seen_at IS NOT NULL AND last_seen_at > now() - INTERVAL '3 minutes'
      ),
      'ativos_1h', (
        SELECT count(*)::int FROM profiles
        WHERE last_seen_at IS NOT NULL AND last_seen_at > now() - INTERVAL '1 hour'
      ),
      'ativos_24h', (
        SELECT count(*)::int FROM profiles
        WHERE last_seen_at IS NOT NULL AND last_seen_at > now() - INTERVAL '24 hours'
      ),
      'ativos_7d', (
        SELECT count(*)::int FROM profiles
        WHERE last_seen_at IS NOT NULL AND last_seen_at > now() - INTERVAL '7 days'
      ),
      'nunca_vistos', (
        SELECT count(*)::int FROM profiles WHERE last_seen_at IS NULL
      )
    ),
    'contas', jsonb_build_object(
      'total', (SELECT count(*)::int FROM profiles),
      'alunos', (SELECT count(*)::int FROM profiles WHERE role = 'student'),
      'professores', (SELECT count(*)::int FROM profiles WHERE role = 'teacher'),
      'gestores', (SELECT count(*)::int FROM profiles WHERE role = 'admin'),
      'outros', (
        SELECT count(*)::int FROM profiles
        WHERE role IS NULL
           OR role::text NOT IN ('student', 'teacher', 'admin')
      ),
      'cadastrados_hoje', (
        SELECT count(*)::int FROM profiles
        WHERE created_at >= date_trunc('day', now())
      ),
      'cadastrados_7d', (
        SELECT count(*)::int FROM profiles
        WHERE created_at >= now() - INTERVAL '7 days'
      ),
      'cadastrados_30d', (
        SELECT count(*)::int FROM profiles
        WHERE created_at >= now() - INTERVAL '30 days'
      )
    ),
    'turmas', jsonb_build_object(
      'total', (SELECT count(*)::int FROM turmas),
      'com_alunos', (
        SELECT count(DISTINCT turma_id)::int FROM profiles
        WHERE turma_id IS NOT NULL AND role = 'student'
      ),
      'alunos_sem_turma', (
        SELECT count(*)::int FROM profiles
        WHERE role = 'student' AND turma_id IS NULL
      )
    ),
    'conteudo', jsonb_build_object(
      'questoes', (SELECT count(*)::int FROM questoes),
      'variantes', (SELECT count(*)::int FROM questao_variantes),
      'trilhas', (SELECT count(*)::int FROM trilhas WHERE coalesce(ativo, true)),
      'licoes', (SELECT count(*)::int FROM licoes),
      'atividades', (SELECT count(*)::int FROM atividades WHERE coalesce(ativo, true))
    ),
    'engajamento', jsonb_build_object(
      'quizzes_hoje', (
        SELECT count(*)::int FROM tentativas_quiz
        WHERE iniciado_em >= date_trunc('day', now())
      ),
      'quizzes_7d', (
        SELECT count(*)::int FROM tentativas_quiz
        WHERE iniciado_em >= now() - INTERVAL '7 days'
      ),
      'arena_partidas_hoje', (
        SELECT count(*)::int FROM arena_partidas
        WHERE iniciada_em >= date_trunc('day', now())
      ),
      'arena_partidas_7d', (
        SELECT count(*)::int FROM arena_partidas
        WHERE iniciada_em >= now() - INTERVAL '7 days'
      ),
      'duelos_abertos', (
        SELECT count(*)::int FROM duelo_salas
        WHERE finalizada_em IS NULL
          AND created_at > now() - INTERVAL '2 hours'
      ),
      'ofensiva_ativa', (
        SELECT count(*)::int FROM streaks
        WHERE coalesce(dias_consecutivos, 0) > 0
           OR coalesce(semanas_consecutivas, 0) > 0
      )
    ),
    'economia', jsonb_build_object(
      'moedas_em_circulacao', (
        SELECT coalesce(sum(moedas), 0)::bigint FROM profiles
      ),
      'media_moedas_aluno', (
        SELECT coalesce(round(avg(moedas))::int, 0)
        FROM profiles WHERE role = 'student'
      ),
      'codigos_ativos', (
        SELECT count(*)::int FROM painel_codigos WHERE ativo = true
      ),
      'resgates_codigos_7d', (
        SELECT count(*)::int FROM painel_codigos_resgates
        WHERE created_at >= now() - INTERVAL '7 days'
      )
    ),
    'loja', jsonb_build_object(
      'itens', (
        SELECT count(*)::int FROM loja_itens WHERE coalesce(ativo, true)
      ),
      'compras_total', (SELECT count(*)::int FROM loja_compras),
      'compras_7d', (
        SELECT count(*)::int FROM loja_compras
        WHERE comprado_em >= now() - INTERVAL '7 days'
      )
    )
  );
END;
$$;

REVOKE ALL ON FUNCTION public.painel_metricas() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.painel_metricas() TO authenticated;

COMMENT ON FUNCTION public.painel_metricas() IS
  'Contagens agregadas para o Super Painel Dev (presença, contas, engajamento). Sem listar perfis.';
