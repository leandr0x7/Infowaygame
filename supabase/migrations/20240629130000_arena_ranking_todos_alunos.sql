-- Arena ranking: incluir todos os alunos (com ou sem turma) e o usuário logado

CREATE OR REPLACE FUNCTION listar_ranking_arena(p_escopo TEXT DEFAULT 'global')
RETURNS JSONB
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_uid UUID;
  v_temp arena_temporadas;
  v_turma_id UUID;
  v_result JSONB;
BEGIN
  v_uid := auth.uid();
  IF v_uid IS NULL THEN RAISE EXCEPTION 'Não autenticado'; END IF;

  SELECT * INTO v_temp FROM arena_temporada_ativa();
  IF NOT FOUND THEN
    RETURN '[]'::jsonb;
  END IF;

  IF p_escopo = 'turma' THEN
    SELECT turma_id INTO v_turma_id FROM profiles WHERE id = v_uid;
    IF v_turma_id IS NULL THEN
      RETURN '[]'::jsonb;
    END IF;
  ELSIF p_escopo IS DISTINCT FROM 'global' THEN
    RAISE EXCEPTION 'Escopo inválido: use global ou turma';
  END IF;

  SELECT coalesce(jsonb_agg(row_to_json(ranked) ORDER BY ranked.posicao), '[]'::jsonb)
  INTO v_result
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
      coalesce(ar.pontos_temporada, 0) AS pontos_temporada,
      arena_patente_slug(
        coalesce(ar.pontos_temporada, 0),
        row_number() OVER (
          ORDER BY coalesce(ar.pontos_temporada, 0) DESC,
            coalesce(ar.tempo_total_melhor_ms, 999999999) ASC,
            coalesce(ar.melhor_rodada_pontos, 0) DESC,
            p.display_name ASC
        )::int
      ) AS patente_slug,
      (p.id = v_uid) AS eu
    FROM profiles p
    LEFT JOIN arena_ranking ar
      ON ar.profile_id = p.id AND ar.temporada_id = v_temp.id
    WHERE (
        p.role = 'student'
        OR p.id = v_uid
      )
      AND (
        p_escopo = 'global'
        OR (p_escopo = 'turma' AND p.turma_id = v_turma_id)
      )
    ORDER BY coalesce(ar.pontos_temporada, 0) DESC, p.display_name ASC
    LIMIT 500
  ) ranked;

  RETURN v_result;
END;
$$;

CREATE OR REPLACE FUNCTION obter_ranking_arena()
RETURNS JSONB
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_uid UUID;
  v_temp arena_temporadas;
  v_ranking arena_ranking;
  v_liga ligas;
  v_dias INT;
  v_hoje INT;
  v_leaderboard JSONB;
  v_posicao INT;
  v_inscrito BOOLEAN := true;
BEGIN
  v_uid := auth.uid();
  IF v_uid IS NULL THEN RAISE EXCEPTION 'Não autenticado'; END IF;

  SELECT * INTO v_temp FROM arena_temporada_ativa();
  IF NOT FOUND THEN
    RETURN jsonb_build_object('ativa', false);
  END IF;

  BEGIN
    v_ranking := arena_garantir_ranking(v_uid);
  EXCEPTION WHEN OTHERS THEN
    v_inscrito := false;
    v_ranking := NULL;
  END;

  IF v_ranking IS NOT NULL THEN
    SELECT * INTO v_liga FROM ligas WHERE id = v_ranking.liga_id;
    v_hoje := arena_partidas_hoje_count(v_uid);
  ELSE
    v_hoje := 0;
  END IF;

  v_dias := greatest(0, (v_temp.fim - current_date));

  SELECT posicao INTO v_posicao
  FROM (
    SELECT
      p.id AS profile_id,
      row_number() OVER (
        ORDER BY coalesce(ar.pontos_temporada, 0) DESC,
          coalesce(ar.tempo_total_melhor_ms, 999999999) ASC,
          coalesce(ar.melhor_rodada_pontos, 0) DESC,
          p.display_name ASC
      )::int AS posicao
    FROM profiles p
    LEFT JOIN arena_ranking ar
      ON ar.profile_id = p.id AND ar.temporada_id = v_temp.id
    WHERE p.role = 'student' OR p.id = v_uid
  ) ranked
  WHERE profile_id = v_uid;

  v_leaderboard := listar_ranking_arena('global');
  IF jsonb_array_length(v_leaderboard) > 5 THEN
    v_leaderboard := (
      SELECT coalesce(jsonb_agg(elem ORDER BY (elem->>'posicao')::int), '[]'::jsonb)
      FROM (
        SELECT elem
        FROM jsonb_array_elements(v_leaderboard) AS elem
        ORDER BY (elem->>'posicao')::int
        LIMIT 5
      ) top5
    );
  END IF;

  RETURN jsonb_build_object(
    'ativa', true,
    'inscrito', v_inscrito,
    'temporada', jsonb_build_object(
      'slug', v_temp.slug,
      'inicio', v_temp.inicio,
      'fim', v_temp.fim,
      'dias_restantes', v_dias
    ),
    'liga', CASE WHEN v_liga.id IS NOT NULL THEN
      jsonb_build_object('slug', v_liga.slug, 'nome', v_liga.nome, 'ordem', v_liga.ordem)
    ELSE NULL END,
    'posicao', v_posicao,
    'pontos_temporada', coalesce(v_ranking.pontos_temporada, 0),
    'partidas_hoje', v_hoje,
    'partidas_restantes_hoje', greatest(0, 5 - v_hoje),
    'leaderboard', v_leaderboard
  );
END;
$$;

GRANT EXECUTE ON FUNCTION listar_ranking_arena(TEXT) TO authenticated;
GRANT EXECUTE ON FUNCTION obter_ranking_arena() TO authenticated;
