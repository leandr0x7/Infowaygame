-- Ranking público: aluno, professor e admin sempre visíveis.
-- PA nunca fica negativo: quem cair abaixo de 0 permanece na lista com 0.

UPDATE public.arena_ranking
SET pontos_temporada = 0
WHERE pontos_temporada < 0;

ALTER TABLE public.arena_ranking
  DROP CONSTRAINT IF EXISTS arena_ranking_pontos_temporada_nao_negativo;

ALTER TABLE public.arena_ranking
  ADD CONSTRAINT arena_ranking_pontos_temporada_nao_negativo
  CHECK (pontos_temporada >= 0);

CREATE OR REPLACE FUNCTION public.listar_ranking_arena(p_escopo text DEFAULT 'global'::text)
RETURNS jsonb
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
DECLARE
  v_uid UUID;
  v_temp arena_temporadas;
  v_prof TEXT;
  v_dia TEXT;
  v_turno TEXT;
  v_role TEXT;
  v_result JSONB;
  v_aluno_ids UUID[];
BEGIN
  v_uid := auth.uid();
  IF v_uid IS NULL THEN RAISE EXCEPTION 'Não autenticado'; END IF;

  SELECT * INTO v_temp FROM arena_temporada_ativa();
  IF NOT FOUND THEN
    RETURN '[]'::jsonb;
  END IF;

  SELECT role INTO v_role FROM profiles WHERE id = v_uid;

  IF p_escopo = 'turma' THEN
    IF v_role IN ('teacher', 'admin') THEN
      SELECT coalesce(array_agg((x)::uuid), ARRAY[]::uuid[])
      INTO v_aluno_ids
      FROM jsonb_array_elements_text(listar_alunos_do_professor()) AS t(x);
    ELSE
      SELECT professor, dia_semana, turno
      INTO v_prof, v_dia, v_turno
      FROM perfil_campos_turma(v_uid);

      IF v_prof IS NULL OR v_dia IS NULL OR v_turno IS NULL THEN
        RETURN '[]'::jsonb;
      END IF;
    END IF;
  ELSIF p_escopo IS DISTINCT FROM 'global' THEN
    RAISE EXCEPTION 'Escopo inválido: use global ou turma';
  END IF;

  SELECT coalesce(jsonb_agg(row_to_json(ranked) ORDER BY ranked.posicao), '[]'::jsonb)
  INTO v_result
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
    LEFT JOIN turmas tp ON tp.id = p.turma_id
    LEFT JOIN arena_ranking ar
      ON ar.profile_id = p.id AND ar.temporada_id = v_temp.id
    WHERE p.role IN ('student', 'teacher', 'admin')
      AND (
        p_escopo = 'global'
        OR (
          p_escopo = 'turma'
          AND v_role IN ('teacher', 'admin')
          AND (p.id = ANY (v_aluno_ids) OR p.id = v_uid)
        )
        OR (
          p_escopo = 'turma'
          AND coalesce(v_role, 'student') NOT IN ('teacher', 'admin')
          AND coalesce(p.professor_nome, tp.professor_nome) IS NOT NULL
          AND coalesce(p.dia_semana, tp.dia_semana) IS NOT NULL
          AND coalesce(p.turno, tp.turno) IS NOT NULL
          AND normalize_turma_field(coalesce(p.professor_nome, tp.professor_nome))
            = normalize_turma_field(v_prof)
          AND normalize_turma_field(coalesce(p.dia_semana, tp.dia_semana))
            = normalize_turma_field(v_dia)
          AND normalize_turma_field(coalesce(p.turno, tp.turno))
            = normalize_turma_field(v_turno)
        )
      )
    ORDER BY greatest(0, coalesce(ar.pontos_temporada, 0)) DESC, p.display_name ASC
    LIMIT 500
  ) ranked;

  RETURN v_result;
END;
$function$;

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
