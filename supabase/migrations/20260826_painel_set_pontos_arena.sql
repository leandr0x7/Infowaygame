-- Super Painel: listar e alterar pontos do ranking Arena (temporada ativa).

CREATE OR REPLACE FUNCTION public.painel_listar_ranking_arena(
  p_busca TEXT DEFAULT NULL,
  p_limit INT DEFAULT 50
)
RETURNS JSONB
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  v_temp arena_temporadas;
BEGIN
  IF NOT public.is_painel_dev() THEN
    RAISE EXCEPTION 'Acesso negado';
  END IF;

  SELECT * INTO v_temp FROM arena_temporada_ativa();
  IF NOT FOUND THEN
    RETURN jsonb_build_object(
      'temporada', NULL,
      'itens', '[]'::jsonb
    );
  END IF;

  RETURN jsonb_build_object(
    'temporada', jsonb_build_object(
      'id', v_temp.id,
      'slug', v_temp.slug,
      'inicio', v_temp.inicio,
      'fim', v_temp.fim,
      'ativa', v_temp.ativa
    ),
    'itens', coalesce((
      SELECT jsonb_agg(row_to_json(x)::jsonb ORDER BY x.posicao)
      FROM (
        SELECT
          row_number() OVER (
            ORDER BY coalesce(ar.pontos_temporada, 0) DESC,
              coalesce(ar.tempo_total_melhor_ms, 999999999) ASC,
              coalesce(ar.melhor_rodada_pontos, 0) DESC,
              p.display_name ASC
          )::int AS posicao,
          p.id AS profile_id,
          p.username,
          p.display_name,
          p.avatar_url,
          p.turma_id,
          p.professor_nome,
          p.dia_semana,
          p.turno,
          coalesce(ar.pontos_temporada, 0)::int AS pontos_temporada,
          coalesce(ar.partidas_jogadas, 0)::int AS partidas_jogadas,
          coalesce(ar.melhor_rodada_pontos, 0)::int AS melhor_rodada_pontos,
          (ar.profile_id IS NOT NULL) AS tem_ranking
        FROM profiles p
        LEFT JOIN arena_ranking ar
          ON ar.profile_id = p.id AND ar.temporada_id = v_temp.id
        WHERE p.role = 'student'
          AND (
            p_busca IS NULL OR length(trim(p_busca)) = 0
            OR p.display_name ILIKE '%' || trim(p_busca) || '%'
            OR p.username ILIKE '%' || trim(p_busca) || '%'
            OR p.nome_completo ILIKE '%' || trim(p_busca) || '%'
            OR p.id::text ILIKE '%' || trim(p_busca) || '%'
          )
        ORDER BY coalesce(ar.pontos_temporada, 0) DESC, p.display_name ASC
        LIMIT greatest(1, least(coalesce(p_limit, 50), 300))
      ) x
    ), '[]'::jsonb)
  );
END;
$$;

CREATE OR REPLACE FUNCTION public.painel_set_pontos_arena(
  p_profile_id UUID,
  p_pontos INT
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  v_temp arena_temporadas;
  v_antes INT;
  v_depois INT;
  v_username TEXT;
BEGIN
  IF NOT public.is_painel_dev() THEN
    RAISE EXCEPTION 'Acesso negado';
  END IF;

  IF p_pontos IS NULL OR p_pontos < 0 THEN
    RAISE EXCEPTION 'Pontos inválidos (use um inteiro >= 0)';
  END IF;

  IF p_pontos > 10000000 THEN
    RAISE EXCEPTION 'Pontos acima do limite permitido';
  END IF;

  SELECT username INTO v_username
  FROM profiles
  WHERE id = p_profile_id AND role = 'student';

  IF v_username IS NULL THEN
    RAISE EXCEPTION 'Aluno não encontrado';
  END IF;

  SELECT * INTO v_temp FROM arena_temporada_ativa();
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Nenhuma temporada ativa';
  END IF;

  PERFORM arena_garantir_ranking(p_profile_id);

  SELECT pontos_temporada INTO v_antes
  FROM arena_ranking
  WHERE profile_id = p_profile_id AND temporada_id = v_temp.id;

  UPDATE arena_ranking
  SET pontos_temporada = p_pontos
  WHERE profile_id = p_profile_id AND temporada_id = v_temp.id
  RETURNING pontos_temporada INTO v_depois;

  PERFORM painel_audit(
    'set_pontos_arena',
    'arena_ranking',
    p_profile_id::text,
    jsonb_build_object(
      'username', v_username,
      'temporada_id', v_temp.id,
      'temporada_slug', v_temp.slug,
      'antes', v_antes,
      'depois', v_depois
    )
  );

  RETURN jsonb_build_object(
    'profile_id', p_profile_id,
    'username', v_username,
    'temporada_id', v_temp.id,
    'temporada_slug', v_temp.slug,
    'pontos_antes', v_antes,
    'pontos_temporada', v_depois
  );
END;
$$;

REVOKE ALL ON FUNCTION public.painel_listar_ranking_arena(TEXT, INT) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.painel_set_pontos_arena(UUID, INT) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.painel_listar_ranking_arena(TEXT, INT) TO authenticated;
GRANT EXECUTE ON FUNCTION public.painel_set_pontos_arena(UUID, INT) TO authenticated;
