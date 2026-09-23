-- Contador de rodadas da Competição: o dia segue Brasília (app_hoje),
-- não current_date UTC. E o ranking não pode zerar o número se
-- arena_garantir_ranking falhar — o aluno já jogou as partidas.

CREATE OR REPLACE FUNCTION public.arena_partidas_hoje_count(p_profile_id UUID)
RETURNS INT
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path TO 'public'
AS $$
  SELECT count(*)::int
  FROM public.arena_partidas
  WHERE profile_id = p_profile_id
    AND modo = 'competitivo'
    AND (timezone('America/Sao_Paulo', iniciada_em))::date = public.app_hoje();
$$;

CREATE OR REPLACE FUNCTION public.obter_ranking_arena()
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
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

  IF v_ranking IS NOT NULL THEN
    SELECT * INTO v_liga FROM ligas WHERE id = v_ranking.liga_id;
  END IF;

  v_dias := greatest(0, (v_temp.fim - public.app_hoje()));

  SELECT posicao INTO v_posicao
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
    'pontos_temporada', greatest(0, coalesce(v_ranking.pontos_temporada, 0)),
    'partidas_hoje', v_hoje,
    'partidas_restantes_hoje', greatest(0, 3 - v_hoje),
    'leaderboard', v_leaderboard
  );
END;
$function$;

REVOKE ALL ON FUNCTION public.arena_partidas_hoje_count(UUID) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.arena_partidas_hoje_count(UUID) TO authenticated;
GRANT EXECUTE ON FUNCTION public.obter_ranking_arena() TO authenticated;
