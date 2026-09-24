-- obter_ranking_arena não monta mais os 170+ perfis só para devolver top 5.
-- Perfil usa obter_posicao_ranking_arena em vez de listar o ranking inteiro.

CREATE OR REPLACE FUNCTION public.obter_posicao_ranking_arena(p_profile_id uuid)
RETURNS integer
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  v_temp arena_temporadas;
  v_pos INT;
BEGIN
  IF p_profile_id IS NULL THEN
    RETURN NULL;
  END IF;

  SELECT * INTO v_temp FROM arena_temporada_ativa();
  IF NOT FOUND THEN
    RETURN NULL;
  END IF;

  SELECT posicao INTO v_pos
  FROM (
    SELECT
      p.id AS profile_id,
      row_number() OVER (
        ORDER BY greatest(0, coalesce(ar.pontos_temporada, 0)) DESC,
          coalesce(ar.tempo_total_melhor_ms, 999999999) ASC,
          coalesce(ar.melhor_rodada_pontos, 0) DESC,
          p.display_name ASC
      )::int AS posicao
    FROM profiles p
    LEFT JOIN arena_ranking ar
      ON ar.profile_id = p.id AND ar.temporada_id = v_temp.id
    WHERE p.role IN ('student', 'teacher', 'admin')
  ) ranked
  WHERE profile_id = p_profile_id;

  RETURN v_pos;
END;
$$;

GRANT EXECUTE ON FUNCTION public.obter_posicao_ranking_arena(uuid) TO authenticated;

CREATE OR REPLACE FUNCTION public.obter_ranking_arena()
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  v_uid UUID;
  v_temp arena_temporadas;
  v_ranking arena_ranking;
  v_liga ligas;
  v_dias INT;
  v_hoje INT;
  v_cota INT;
  v_leaderboard JSONB;
  v_posicao INT;
  v_inscrito BOOLEAN := true;
BEGIN
  v_uid := auth.uid();
  IF v_uid IS NULL THEN RAISE EXCEPTION 'Não autenticado'; END IF;

  PERFORM arena_encerrar_partidas_competitivas_stale(v_uid);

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

  v_hoje := arena_partidas_hoje_count(v_uid);
  v_cota := public.arena_competicao_cota_hoje(v_uid);

  IF v_ranking IS NOT NULL THEN
    SELECT * INTO v_liga FROM ligas WHERE id = v_ranking.liga_id;
  END IF;

  v_dias := greatest(0, (v_temp.fim - public.app_hoje()));
  v_posicao := public.obter_posicao_ranking_arena(v_uid);

  SELECT coalesce(jsonb_agg(row_to_json(top) ORDER BY top.posicao), '[]'::jsonb)
  INTO v_leaderboard
  FROM (
    SELECT
      row_number() OVER (
        ORDER BY greatest(0, coalesce(ar.pontos_temporada, 0)) DESC,
          coalesce(ar.tempo_total_melhor_ms, 999999999) ASC,
          coalesce(ar.melhor_rodada_pontos, 0) DESC,
          p.display_name ASC
      )::int AS posicao,
      p.id AS profile_id,
      p.username,
      p.display_name,
      p.avatar_url,
      p.role,
      greatest(0, coalesce(ar.pontos_temporada, 0)) AS pontos_temporada,
      arena_patente_slug(
        greatest(0, coalesce(ar.pontos_temporada, 0)),
        row_number() OVER (
          ORDER BY greatest(0, coalesce(ar.pontos_temporada, 0)) DESC,
            coalesce(ar.tempo_total_melhor_ms, 999999999) ASC,
            coalesce(ar.melhor_rodada_pontos, 0) DESC,
            p.display_name ASC
        )::int
      ) AS patente_slug,
      (p.id = v_uid) AS eu
    FROM profiles p
    LEFT JOIN arena_ranking ar
      ON ar.profile_id = p.id AND ar.temporada_id = v_temp.id
    WHERE p.role IN ('student', 'teacher', 'admin')
    ORDER BY greatest(0, coalesce(ar.pontos_temporada, 0)) DESC,
      coalesce(ar.tempo_total_melhor_ms, 999999999) ASC,
      coalesce(ar.melhor_rodada_pontos, 0) DESC,
      p.display_name ASC
    LIMIT 5
  ) top;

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
    'pontos_temporada', greatest(0, coalesce(v_ranking.pontos_temporada, 0)),
    'partidas_hoje', v_hoje,
    'partidas_cota_hoje', v_cota,
    'partidas_restantes_hoje', greatest(0, v_cota - v_hoje),
    'leaderboard', v_leaderboard
  );
END;
$$;

GRANT EXECUTE ON FUNCTION public.obter_ranking_arena() TO authenticated;
