-- Desafiante: 3 vagas entre ALUNOS (não entre professores).
-- Sem Lendário aluno: 1º–3º aluno. Com Lendário aluno (1º global 10k+): 2º–4º aluno.
-- Lendário continua sendo o 1º global (aluno ou professor) com 10.000+ PA.

CREATE OR REPLACE FUNCTION public.arena_lendario_eh_aluno()
RETURNS boolean
LANGUAGE sql
STABLE SECURITY DEFINER
SET search_path TO 'public'
AS $$
  SELECT coalesce((
    SELECT p.role = 'student'
      AND greatest(0, coalesce(ar.pontos_temporada, 0)) >= 10000
    FROM profiles p
    JOIN arena_ranking ar ON ar.profile_id = p.id
    JOIN arena_temporadas t ON t.id = ar.temporada_id AND t.ativa = true
    WHERE p.role IN ('student', 'teacher', 'admin')
    ORDER BY greatest(0, coalesce(ar.pontos_temporada, 0)) DESC,
      coalesce(ar.tempo_total_melhor_ms, 999999999) ASC,
      coalesce(ar.melhor_rodada_pontos, 0) DESC,
      p.display_name ASC
    LIMIT 1
  ), false);
$$;

GRANT EXECUTE ON FUNCTION public.arena_lendario_eh_aluno() TO authenticated;

DROP FUNCTION IF EXISTS public.arena_patente_slug(integer, integer, boolean);

CREATE OR REPLACE FUNCTION public.arena_patente_slug(
  p_pontos integer,
  p_posicao integer,
  p_lendario_ativo boolean DEFAULT false,
  p_posicao_aluno integer DEFAULT NULL,
  p_role text DEFAULT NULL,
  p_lendario_eh_aluno boolean DEFAULT false
)
RETURNS text
LANGUAGE sql
IMMUTABLE
AS $$
  SELECT CASE
    WHEN p_pontos >= 10000 AND p_posicao = 1 THEN 'lendario'
    WHEN coalesce(p_role, 'student') = 'student'
      AND p_pontos >= 2100
      AND p_posicao_aluno IS NOT NULL
      AND p_posicao_aluno >= CASE
        WHEN p_lendario_ativo AND p_lendario_eh_aluno THEN 2
        ELSE 1
      END
      AND p_posicao_aluno <= CASE
        WHEN p_lendario_ativo AND p_lendario_eh_aluno THEN 4
        ELSE 3
      END
      THEN 'desafiante'
    -- Compat: chamadas antigas sem posicao_aluno (só alunos)
    WHEN p_posicao_aluno IS NULL
      AND coalesce(p_role, 'student') = 'student'
      AND p_pontos >= 2100
      AND p_posicao <= CASE WHEN p_lendario_ativo THEN 4 ELSE 3 END
      THEN 'desafiante'
    WHEN p_pontos >= 2000 THEN 'elite_iii'
    ELSE (
      ARRAY[
        'bronze_i', 'bronze_ii', 'bronze_iii',
        'prata_i', 'prata_ii', 'prata_iii',
        'ouro_i', 'ouro_ii', 'ouro_iii',
        'platina_i', 'platina_ii', 'platina_iii',
        'diamante_i', 'diamante_ii', 'diamante_iii',
        'mestre_i', 'mestre_ii', 'mestre_iii',
        'elite_i', 'elite_ii', 'elite_iii'
      ]
    )[least(20, greatest(0, p_pontos / 100)) + 1]
  END;
$$;

GRANT EXECUTE ON FUNCTION public.arena_patente_slug(integer, integer, boolean, integer, text, boolean) TO authenticated;

CREATE OR REPLACE FUNCTION public.listar_ranking_arena(p_escopo text DEFAULT 'global'::text)
RETURNS jsonb
LANGUAGE plpgsql
STABLE SECURITY DEFINER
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
  v_lend BOOLEAN := public.arena_lendario_ativo();
  v_lend_aluno BOOLEAN := public.arena_lendario_eh_aluno();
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
  ELSIF p_escopo IS DISTINCT FROM 'global'
     AND p_escopo IS DISTINCT FROM 'alunos' THEN
    RAISE EXCEPTION 'Escopo inválido: use global, alunos ou turma';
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
      (SELECT li.payload->>'classe' FROM loja_itens li WHERE li.id = p.efeito_nome_equipado_id) AS efeito_nome,
      (SELECT li.payload FROM loja_itens li WHERE li.id = p.medalha_equipada_id) AS medalha,
      (SELECT li.payload->>'estilo' FROM loja_itens li WHERE li.id = p.banner_equipado_id) AS banner,
      p.turma_id,
      coalesce(p.dia_semana, tp.dia_semana) AS dia_semana,
      coalesce(p.turno, tp.turno) AS turno,
      greatest(0, coalesce(ar.pontos_temporada, 0)) AS pontos_temporada,
      gl.gpos AS posicao_global,
      al.apos AS posicao_aluno,
      arena_patente_slug(
        greatest(0, coalesce(ar.pontos_temporada, 0)),
        coalesce(gl.gpos, 9999),
        v_lend,
        al.apos,
        p.role::text,
        v_lend_aluno
      ) AS patente_slug,
      (p.id = v_uid) AS eu
    FROM profiles p
    LEFT JOIN turmas tp ON tp.id = p.turma_id
    LEFT JOIN (
      SELECT g.id AS pid, row_number() OVER (
        ORDER BY greatest(0, coalesce(gar.pontos_temporada, 0)) DESC,
          coalesce(gar.tempo_total_melhor_ms, 999999999) ASC,
          coalesce(gar.melhor_rodada_pontos, 0) DESC,
          g.display_name ASC
      )::int AS gpos
      FROM profiles g
      LEFT JOIN arena_ranking gar ON gar.profile_id = g.id AND gar.temporada_id = v_temp.id
      WHERE g.role IN ('student', 'teacher', 'admin')
    ) gl ON gl.pid = p.id
    LEFT JOIN (
      SELECT g.id AS pid, row_number() OVER (
        ORDER BY greatest(0, coalesce(gar.pontos_temporada, 0)) DESC,
          coalesce(gar.tempo_total_melhor_ms, 999999999) ASC,
          coalesce(gar.melhor_rodada_pontos, 0) DESC,
          g.display_name ASC
      )::int AS apos
      FROM profiles g
      LEFT JOIN arena_ranking gar ON gar.profile_id = g.id AND gar.temporada_id = v_temp.id
      WHERE g.role = 'student'
    ) al ON al.pid = p.id
    LEFT JOIN arena_ranking ar
      ON ar.profile_id = p.id AND ar.temporada_id = v_temp.id
    WHERE
      (
        p_escopo = 'global'
        AND p.role IN ('student', 'teacher', 'admin')
      )
      OR (
        p_escopo = 'alunos'
        AND p.role = 'student'
      )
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
  v_cota INT;
  v_leaderboard JSONB;
  v_posicao INT;
  v_pos_aluno INT;
  v_role TEXT;
  v_inscrito BOOLEAN := true;
  v_lend BOOLEAN := public.arena_lendario_ativo();
  v_lend_aluno BOOLEAN := public.arena_lendario_eh_aluno();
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
  SELECT role INTO v_role FROM profiles WHERE id = v_uid;

  SELECT x.apos INTO v_pos_aluno
  FROM (
    SELECT g.id AS pid, row_number() OVER (
      ORDER BY greatest(0, coalesce(gar.pontos_temporada, 0)) DESC,
        coalesce(gar.tempo_total_melhor_ms, 999999999) ASC,
        coalesce(gar.melhor_rodada_pontos, 0) DESC,
        g.display_name ASC
    )::int AS apos
    FROM profiles g
    LEFT JOIN arena_ranking gar ON gar.profile_id = g.id AND gar.temporada_id = v_temp.id
    WHERE g.role = 'student'
  ) x
  WHERE x.pid = v_uid;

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
      al.apos AS posicao_aluno,
      arena_patente_slug(
        greatest(0, coalesce(ar.pontos_temporada, 0)),
        row_number() OVER (
          ORDER BY greatest(0, coalesce(ar.pontos_temporada, 0)) DESC,
            coalesce(ar.tempo_total_melhor_ms, 999999999) ASC,
            coalesce(ar.melhor_rodada_pontos, 0) DESC,
            p.display_name ASC
        )::int,
        v_lend,
        al.apos,
        p.role::text,
        v_lend_aluno
      ) AS patente_slug,
      (p.id = v_uid) AS eu
    FROM profiles p
    LEFT JOIN arena_ranking ar
      ON ar.profile_id = p.id AND ar.temporada_id = v_temp.id
    LEFT JOIN (
      SELECT g.id AS pid, row_number() OVER (
        ORDER BY greatest(0, coalesce(gar.pontos_temporada, 0)) DESC,
          coalesce(gar.tempo_total_melhor_ms, 999999999) ASC,
          coalesce(gar.melhor_rodada_pontos, 0) DESC,
          g.display_name ASC
      )::int AS apos
      FROM profiles g
      LEFT JOIN arena_ranking gar ON gar.profile_id = g.id AND gar.temporada_id = v_temp.id
      WHERE g.role = 'student'
    ) al ON al.pid = p.id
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
    'posicao_aluno', v_pos_aluno,
    'lendario_ativo', v_lend,
    'lendario_eh_aluno', v_lend_aluno,
    'pontos_temporada', greatest(0, coalesce(v_ranking.pontos_temporada, 0)),
    'partidas_hoje', v_hoje,
    'partidas_cota_hoje', v_cota,
    'partidas_restantes_hoje', greatest(0, v_cota - v_hoje),
    'leaderboard', v_leaderboard
  );
END;
$function$;
