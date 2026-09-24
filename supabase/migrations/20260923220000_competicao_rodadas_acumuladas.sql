-- Competição: 3 rodadas por dia civil (Brasília). As não jogadas
-- acumulam a partir de 2026-09-23. 1 dia sem jogar → 6; 5 dias → 15+.
-- Quem joga todo dia continua com 3. Professor/admin sem teto.

CREATE OR REPLACE FUNCTION public.arena_competicao_acumulo_inicio()
RETURNS date
LANGUAGE sql
IMMUTABLE
AS $$
  SELECT date '2026-09-23';
$$;

CREATE OR REPLACE FUNCTION public.arena_competicao_inicio_aluno(p_profile_id uuid)
RETURNS date
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path TO 'public'
AS $$
  SELECT greatest(
    public.arena_competicao_acumulo_inicio(),
    coalesce(
      (
        SELECT (timezone('America/Sao_Paulo', p.created_at))::date
        FROM public.profiles p
        WHERE p.id = p_profile_id
      ),
      public.arena_competicao_acumulo_inicio()
    )
  );
$$;

CREATE OR REPLACE FUNCTION public.arena_competicao_usadas_desde_acumulo(p_profile_id uuid)
RETURNS int
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path TO 'public'
AS $$
  SELECT count(*)::int
  FROM public.arena_partidas
  WHERE profile_id = p_profile_id
    AND modo = 'competitivo'
    AND (timezone('America/Sao_Paulo', iniciada_em))::date
          >= public.arena_competicao_inicio_aluno(p_profile_id);
$$;

CREATE OR REPLACE FUNCTION public.arena_competicao_cota_hoje(p_profile_id uuid)
RETURNS int
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path TO 'public'
AS $$
  SELECT greatest(
    0,
    3 * (
      public.app_hoje()
      - public.arena_competicao_inicio_aluno(p_profile_id)
      + 1
    )
    - (
      public.arena_competicao_usadas_desde_acumulo(p_profile_id)
      - public.arena_partidas_hoje_count(p_profile_id)
    )
  );
$$;

REVOKE ALL ON FUNCTION public.arena_competicao_acumulo_inicio() FROM PUBLIC;
REVOKE ALL ON FUNCTION public.arena_competicao_inicio_aluno(uuid) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.arena_competicao_usadas_desde_acumulo(uuid) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.arena_competicao_cota_hoje(uuid) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.arena_competicao_acumulo_inicio() TO authenticated;
GRANT EXECUTE ON FUNCTION public.arena_competicao_inicio_aluno(uuid) TO authenticated;
GRANT EXECUTE ON FUNCTION public.arena_competicao_usadas_desde_acumulo(uuid) TO authenticated;
GRANT EXECUTE ON FUNCTION public.arena_competicao_cota_hoje(uuid) TO authenticated;

DO $$
DECLARE
  def text;
  old_bit text := $old$
  v_hoje := arena_partidas_hoje_count(v_uid);
  IF v_hoje >= 3 AND NOT public.is_teacher_or_admin() THEN
    RAISE EXCEPTION 'Limite diário de 3 rodadas competitivas atingido';
  END IF;
$old$;
  new_bit text := $new$
  v_hoje := arena_partidas_hoje_count(v_uid);
  IF v_hoje >= public.arena_competicao_cota_hoje(v_uid)
     AND NOT public.is_teacher_or_admin() THEN
    RAISE EXCEPTION 'Limite diário de rodadas competitivas atingido';
  END IF;
$new$;
BEGIN
  def := pg_get_functiondef('public.iniciar_arena_competitiva()'::regprocedure);
  IF position(old_bit in def) > 0 THEN
    EXECUTE replace(def, old_bit, new_bit);
  ELSIF def LIKE '%arena_competicao_cota_hoje%' THEN
    NULL;
  ELSE
    RAISE EXCEPTION 'Não achei o bloco de limite em iniciar_arena_competitiva';
  END IF;
END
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
    'partidas_cota_hoje', v_cota,
    'partidas_restantes_hoje', greatest(0, v_cota - v_hoje),
    'leaderboard', v_leaderboard
  );
END;
$function$;

GRANT EXECUTE ON FUNCTION public.obter_ranking_arena() TO authenticated;
