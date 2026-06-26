-- Ranking da competição: listar todos com PA na temporada (não só o cohort isolado)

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

  -- Ranking global da temporada: quem já pontuou na Arena
  SELECT coalesce(jsonb_agg(row_to_json(t) ORDER BY t.posicao), '[]'::jsonb)
  INTO v_leaderboard
  FROM (
    SELECT
      row_number() OVER (
        ORDER BY ar.pontos_temporada DESC,
          coalesce(ar.tempo_total_melhor_ms, 999999999) ASC,
          coalesce(ar.melhor_rodada_pontos, 0) DESC
      )::int AS posicao,
      ar.pontos_temporada,
      ar.profile_id,
      p.username,
      p.display_name,
      p.avatar_url,
      (ar.profile_id = v_uid) AS eu
    FROM arena_ranking ar
    JOIN profiles p ON p.id = ar.profile_id
    WHERE ar.temporada_id = v_temp.id
      AND ar.pontos_temporada > 0
    ORDER BY ar.pontos_temporada DESC
    LIMIT 50
  ) t;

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
    'posicao', CASE WHEN v_ranking IS NOT NULL THEN v_ranking.posicao_cohort ELSE NULL END,
    'pontos_temporada', coalesce(v_ranking.pontos_temporada, 0),
    'partidas_hoje', v_hoje,
    'partidas_restantes_hoje', greatest(0, 5 - v_hoje),
    'leaderboard', v_leaderboard
  );
END;
$$;

GRANT EXECUTE ON FUNCTION obter_ranking_arena() TO authenticated;
