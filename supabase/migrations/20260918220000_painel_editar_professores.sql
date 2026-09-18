-- Super Painel: editar perfil de professor/admin e alterar PA da temporada.

DROP FUNCTION IF EXISTS public.painel_listar_alunos(text, uuid, integer);

CREATE FUNCTION public.painel_listar_alunos(
  p_busca TEXT DEFAULT NULL,
  p_turma_id UUID DEFAULT NULL,
  p_limit INT DEFAULT 50,
  p_role TEXT DEFAULT 'student'
)
RETURNS JSONB
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  v_temp_id UUID;
  v_role TEXT := lower(trim(coalesce(p_role, 'student')));
BEGIN
  IF NOT public.is_painel_dev() THEN
    RAISE EXCEPTION 'Acesso negado';
  END IF;

  IF v_role NOT IN ('student', 'teacher') THEN
    RAISE EXCEPTION 'Papel inválido (use student ou teacher)';
  END IF;

  SELECT id INTO v_temp_id FROM public.arena_temporada_ativa();

  RETURN coalesce((
    SELECT jsonb_agg(row_to_json(x)::jsonb ORDER BY x.display_name)
    FROM (
      SELECT
        p.id,
        p.username,
        p.display_name,
        p.nome_completo,
        p.turma_id,
        p.professor_nome,
        p.dia_semana,
        p.turno,
        p.role,
        p.created_at,
        coalesce(ar.pontos_temporada, 0)::int AS pontos_temporada
      FROM profiles p
      LEFT JOIN arena_ranking ar
        ON ar.profile_id = p.id AND ar.temporada_id = v_temp_id
      WHERE (
          (v_role = 'student' AND p.role = 'student')
          OR (v_role = 'teacher' AND p.role IN ('teacher', 'admin'))
        )
        AND (
          v_role = 'teacher'
          OR p_turma_id IS NULL
          OR p.turma_id = p_turma_id
        )
        AND (
          p_busca IS NULL OR length(trim(p_busca)) = 0
          OR p.display_name ILIKE '%' || trim(p_busca) || '%'
          OR p.username ILIKE '%' || trim(p_busca) || '%'
          OR p.nome_completo ILIKE '%' || trim(p_busca) || '%'
          OR p.id::text ILIKE '%' || trim(p_busca) || '%'
        )
      ORDER BY p.display_name
      LIMIT greatest(1, least(coalesce(p_limit, 50), 200))
    ) x
  ), '[]'::jsonb);
END;
$$;

REVOKE ALL ON FUNCTION public.painel_listar_alunos(TEXT, UUID, INT, TEXT) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.painel_listar_alunos(TEXT, UUID, INT, TEXT) TO authenticated;

CREATE OR REPLACE FUNCTION public.painel_atualizar_aluno(
  p_profile_id uuid,
  p_display_name text DEFAULT NULL,
  p_nome_completo text DEFAULT NULL,
  p_professor_nome text DEFAULT NULL,
  p_dia_semana text DEFAULT NULL,
  p_turno text DEFAULT NULL,
  p_username text DEFAULT NULL
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  v_turma uuid;
  v_before jsonb;
  v_username text;
  v_role text;
BEGIN
  IF NOT public.is_painel_dev() THEN
    RAISE EXCEPTION 'Acesso negado';
  END IF;

  SELECT role INTO v_role FROM profiles WHERE id = p_profile_id;
  IF v_role IS NULL THEN
    RAISE EXCEPTION 'Perfil não encontrado';
  END IF;

  IF p_username IS NOT NULL THEN
    v_username := lower(trim(regexp_replace(p_username, '^@+', '')));
    IF v_username IS NULL OR v_username = '' THEN
      RAISE EXCEPTION 'Username não pode ficar vazio';
    END IF;
    IF char_length(v_username) > 20
      OR v_username !~ '^[a-z0-9_.]+$'
      OR v_username ~ '^\.'
      OR v_username ~ '\.$'
      OR v_username ~ '\.\.'
    THEN
      RAISE EXCEPTION 'Username inválido (ex.: joaopedro ou joaopedro.s)';
    END IF;
    IF NOT public.username_disponivel(v_username, p_profile_id) THEN
      RAISE EXCEPTION 'Este @ já está em uso';
    END IF;
  END IF;

  SELECT to_jsonb(p) INTO v_before
  FROM profiles p WHERE p.id = p_profile_id;

  IF v_role = 'student'
    AND p_professor_nome IS NOT NULL
    AND p_dia_semana IS NOT NULL
    AND p_turno IS NOT NULL
  THEN
    v_turma := obter_ou_criar_turma(p_professor_nome, p_dia_semana, p_turno);
    UPDATE profiles SET
      display_name = coalesce(nullif(trim(p_display_name), ''), display_name),
      nome_completo = coalesce(nullif(trim(p_nome_completo), ''), nome_completo),
      professor_nome = p_professor_nome,
      dia_semana = p_dia_semana,
      turno = p_turno,
      turma_id = v_turma,
      username = coalesce(v_username, username)
    WHERE id = p_profile_id;
  ELSE
    UPDATE profiles SET
      display_name = coalesce(nullif(trim(p_display_name), ''), display_name),
      nome_completo = coalesce(nullif(trim(p_nome_completo), ''), nome_completo),
      username = coalesce(v_username, username)
    WHERE id = p_profile_id;
  END IF;

  PERFORM painel_audit(
    'atualizar_aluno',
    'profile',
    p_profile_id::text,
    jsonb_build_object('antes', v_before, 'username', v_username, 'role', v_role)
  );

  RETURN (
    SELECT to_jsonb(p) FROM profiles p WHERE p.id = p_profile_id
  );
END;
$$;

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
  v_uid UUID := auth.uid();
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
      SELECT jsonb_agg(row_to_json(x)::jsonb ORDER BY x.eu DESC, x.posicao)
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
          p.role,
          p.turma_id,
          p.professor_nome,
          p.dia_semana,
          p.turno,
          coalesce(ar.pontos_temporada, 0)::int AS pontos_temporada,
          coalesce(ar.partidas_jogadas, 0)::int AS partidas_jogadas,
          coalesce(ar.melhor_rodada_pontos, 0)::int AS melhor_rodada_pontos,
          (ar.profile_id IS NOT NULL) AS tem_ranking,
          (p.id = v_uid) AS eu
        FROM profiles p
        LEFT JOIN arena_ranking ar
          ON ar.profile_id = p.id AND ar.temporada_id = v_temp.id
        WHERE p.role IN ('student', 'teacher', 'admin')
          AND (
            p_busca IS NULL OR length(trim(p_busca)) = 0
            OR p.display_name ILIKE '%' || trim(p_busca) || '%'
            OR p.username ILIKE '%' || trim(p_busca) || '%'
            OR p.nome_completo ILIKE '%' || trim(p_busca) || '%'
            OR p.id::text ILIKE '%' || trim(p_busca) || '%'
          )
        ORDER BY (p.id = v_uid) DESC,
          coalesce(ar.pontos_temporada, 0) DESC,
          p.display_name ASC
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
  v_role TEXT;
  v_uid UUID := auth.uid();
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

  SELECT username, role INTO v_username, v_role
  FROM profiles
  WHERE id = p_profile_id;

  IF v_username IS NULL THEN
    RAISE EXCEPTION 'Perfil não encontrado';
  END IF;

  IF v_role NOT IN ('student', 'teacher', 'admin') THEN
    RAISE EXCEPTION 'Só é possível alterar aluno, professor ou admin';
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
      'role', v_role,
      'eu', p_profile_id = v_uid,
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

GRANT EXECUTE ON FUNCTION public.painel_atualizar_aluno(uuid, text, text, text, text, text, text) TO authenticated;
GRANT EXECUTE ON FUNCTION public.painel_listar_ranking_arena(text, integer) TO authenticated;
GRANT EXECUTE ON FUNCTION public.painel_set_pontos_arena(uuid, integer) TO authenticated;
