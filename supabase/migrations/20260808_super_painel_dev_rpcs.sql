-- Super Painel Dev — RPCs operacionais

CREATE OR REPLACE FUNCTION public.painel_listar_alunos(
  p_busca TEXT DEFAULT NULL,
  p_turma_id UUID DEFAULT NULL,
  p_limit INT DEFAULT 50
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
BEGIN
  IF NOT public.is_painel_dev() THEN
    RAISE EXCEPTION 'Acesso negado';
  END IF;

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
        p.created_at
      FROM profiles p
      WHERE p.role = 'student'
        AND (p_turma_id IS NULL OR p.turma_id = p_turma_id)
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

CREATE OR REPLACE FUNCTION public.painel_atualizar_aluno(
  p_profile_id UUID,
  p_display_name TEXT DEFAULT NULL,
  p_nome_completo TEXT DEFAULT NULL,
  p_professor_nome TEXT DEFAULT NULL,
  p_dia_semana TEXT DEFAULT NULL,
  p_turno TEXT DEFAULT NULL
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  v_turma UUID;
  v_before JSONB;
BEGIN
  IF NOT public.is_painel_dev() THEN
    RAISE EXCEPTION 'Acesso negado';
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM profiles WHERE id = p_profile_id AND role = 'student'
  ) THEN
    RAISE EXCEPTION 'Aluno não encontrado';
  END IF;

  SELECT to_jsonb(p) INTO v_before
  FROM profiles p WHERE p.id = p_profile_id;

  IF p_professor_nome IS NOT NULL AND p_dia_semana IS NOT NULL AND p_turno IS NOT NULL THEN
    v_turma := obter_ou_criar_turma(p_professor_nome, p_dia_semana, p_turno);
    UPDATE profiles SET
      display_name = coalesce(nullif(trim(p_display_name), ''), display_name),
      nome_completo = coalesce(nullif(trim(p_nome_completo), ''), nome_completo),
      professor_nome = p_professor_nome,
      dia_semana = p_dia_semana,
      turno = p_turno,
      turma_id = v_turma
    WHERE id = p_profile_id;
  ELSE
    UPDATE profiles SET
      display_name = coalesce(nullif(trim(p_display_name), ''), display_name),
      nome_completo = coalesce(nullif(trim(p_nome_completo), ''), nome_completo)
    WHERE id = p_profile_id;
  END IF;

  PERFORM painel_audit(
    'atualizar_aluno',
    'profile',
    p_profile_id::text,
    jsonb_build_object('antes', v_before)
  );

  RETURN (
    SELECT to_jsonb(p) FROM profiles p WHERE p.id = p_profile_id
  );
END;
$$;

CREATE OR REPLACE FUNCTION public.painel_apagar_aluno(p_profile_id UUID)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  v_username TEXT;
BEGIN
  IF NOT public.is_painel_dev() THEN
    RAISE EXCEPTION 'Acesso negado';
  END IF;

  IF p_profile_id = auth.uid() THEN
    RAISE EXCEPTION 'Não é possível apagar a própria conta Dev';
  END IF;

  SELECT username INTO v_username
  FROM profiles
  WHERE id = p_profile_id AND role = 'student';

  IF v_username IS NULL THEN
    RAISE EXCEPTION 'Aluno não encontrado';
  END IF;

  PERFORM painel_audit(
    'apagar_aluno',
    'profile',
    p_profile_id::text,
    jsonb_build_object('username', v_username)
  );

  DELETE FROM profiles WHERE id = p_profile_id;

  RETURN jsonb_build_object('ok', true, 'username', v_username, 'profile_id', p_profile_id);
END;
$$;

CREATE OR REPLACE FUNCTION public.painel_listar_turmas()
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
BEGIN
  IF NOT public.is_painel_dev() THEN
    RAISE EXCEPTION 'Acesso negado';
  END IF;

  RETURN coalesce((
    SELECT jsonb_agg(row_to_json(t)::jsonb ORDER BY t.professor_nome, t.dia_semana, t.turno)
    FROM (
      SELECT
        tu.id,
        tu.professor_nome,
        tu.dia_semana,
        tu.turno,
        (SELECT count(*) FROM profiles p WHERE p.turma_id = tu.id AND p.role = 'student') AS alunos
      FROM turmas tu
    ) t
  ), '[]'::jsonb);
END;
$$;

CREATE OR REPLACE FUNCTION public.painel_listar_atividades()
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
BEGIN
  IF NOT public.is_painel_dev() THEN
    RAISE EXCEPTION 'Acesso negado';
  END IF;

  RETURN coalesce((
    SELECT jsonb_agg(row_to_json(a)::jsonb ORDER BY a.ordem_global)
    FROM (
      SELECT id, titulo, modulo_slug, ordem_global, ativo
      FROM atividades
      ORDER BY ordem_global
    ) a
  ), '[]'::jsonb);
END;
$$;

CREATE OR REPLACE FUNCTION public.painel_liberar_atividade(
  p_atividade_id UUID,
  p_turma_id UUID DEFAULT NULL,
  p_profile_id UUID DEFAULT NULL
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  v_id UUID;
BEGIN
  IF NOT public.is_painel_dev() THEN
    RAISE EXCEPTION 'Acesso negado';
  END IF;

  IF (p_turma_id IS NULL AND p_profile_id IS NULL)
     OR (p_turma_id IS NOT NULL AND p_profile_id IS NOT NULL) THEN
    RAISE EXCEPTION 'Informe turma_id OU profile_id';
  END IF;

  IF NOT EXISTS (SELECT 1 FROM atividades WHERE id = p_atividade_id) THEN
    RAISE EXCEPTION 'Atividade não encontrada';
  END IF;

  INSERT INTO atividade_liberacoes (atividade_id, turma_id, profile_id, liberado_por)
  VALUES (p_atividade_id, p_turma_id, p_profile_id, auth.uid())
  RETURNING id INTO v_id;

  PERFORM painel_audit(
    'liberar_atividade',
    'atividade',
    p_atividade_id::text,
    jsonb_build_object('turma_id', p_turma_id, 'profile_id', p_profile_id, 'liberacao_id', v_id)
  );

  RETURN jsonb_build_object('ok', true, 'liberacao_id', v_id);
END;
$$;

CREATE OR REPLACE FUNCTION public.painel_preview_marcar_atividades(
  p_atividade_ids UUID[],
  p_turma_id UUID DEFAULT NULL,
  p_profile_ids UUID[] DEFAULT NULL
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  v_alunos UUID[];
  v_marcaveis INT := 0;
  v_ja INT := 0;
  v_aid UUID;
  v_pid UUID;
BEGIN
  IF NOT public.is_painel_dev() THEN
    RAISE EXCEPTION 'Acesso negado';
  END IF;

  IF p_turma_id IS NOT NULL THEN
    SELECT coalesce(array_agg(id), ARRAY[]::uuid[])
    INTO v_alunos
    FROM profiles
    WHERE turma_id = p_turma_id AND role = 'student';
  ELSIF p_profile_ids IS NOT NULL THEN
    v_alunos := p_profile_ids;
  ELSE
    RAISE EXCEPTION 'Informe turma ou alunos';
  END IF;

  FOREACH v_aid IN ARRAY p_atividade_ids LOOP
    FOREACH v_pid IN ARRAY v_alunos LOOP
      IF EXISTS (
        SELECT 1 FROM atividade_respostas
        WHERE profile_id = v_pid AND atividade_id = v_aid
      ) THEN
        v_ja := v_ja + 1;
      ELSE
        v_marcaveis := v_marcaveis + 1;
      END IF;
    END LOOP;
  END LOOP;

  RETURN jsonb_build_object(
    'alunos', coalesce(array_length(v_alunos, 1), 0),
    'atividades', coalesce(array_length(p_atividade_ids, 1), 0),
    'serao_marcados', v_marcaveis,
    'ja_tinham', v_ja
  );
END;
$$;

CREATE OR REPLACE FUNCTION public.painel_marcar_atividades_concluidas(
  p_atividade_ids UUID[],
  p_turma_id UUID DEFAULT NULL,
  p_profile_ids UUID[] DEFAULT NULL,
  p_motivo TEXT DEFAULT 'retroativo_painel'
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  v_alunos UUID[];
  v_inseridos INT := 0;
  v_pulados INT := 0;
  v_aid UUID;
  v_pid UUID;
BEGIN
  IF NOT public.is_painel_dev() THEN
    RAISE EXCEPTION 'Acesso negado';
  END IF;

  IF p_turma_id IS NOT NULL THEN
    SELECT coalesce(array_agg(id), ARRAY[]::uuid[])
    INTO v_alunos
    FROM profiles
    WHERE turma_id = p_turma_id AND role = 'student';
  ELSIF p_profile_ids IS NOT NULL THEN
    v_alunos := p_profile_ids;
  ELSE
    RAISE EXCEPTION 'Informe turma ou alunos';
  END IF;

  FOREACH v_aid IN ARRAY p_atividade_ids LOOP
    FOREACH v_pid IN ARRAY v_alunos LOOP
      IF EXISTS (
        SELECT 1 FROM atividade_respostas
        WHERE profile_id = v_pid AND atividade_id = v_aid
      ) THEN
        v_pulados := v_pulados + 1;
      ELSE
        INSERT INTO atividade_respostas (profile_id, atividade_id, respostas_json, concluida_em)
        VALUES (
          v_pid,
          v_aid,
          jsonb_build_object('origem', 'painel', 'motivo', coalesce(p_motivo, 'retroativo_painel')),
          now()
        );
        v_inseridos := v_inseridos + 1;
      END IF;
    END LOOP;
  END LOOP;

  PERFORM painel_audit(
    'marcar_atividades_concluidas',
    'atividade',
    NULL,
    jsonb_build_object(
      'atividade_ids', to_jsonb(p_atividade_ids),
      'turma_id', p_turma_id,
      'profile_ids', to_jsonb(p_profile_ids),
      'inseridos', v_inseridos,
      'pulados', v_pulados,
      'motivo', p_motivo
    )
  );

  RETURN jsonb_build_object('ok', true, 'inseridos', v_inseridos, 'pulados', v_pulados);
END;
$$;

CREATE OR REPLACE FUNCTION public.painel_criar_codigo(
  p_codigo TEXT,
  p_pontos INT,
  p_mensagem_sucesso TEXT DEFAULT 'Parabéns! Você recebeu pontos na Arena.',
  p_mensagem_login TEXT DEFAULT NULL,
  p_max_usos INT DEFAULT NULL,
  p_expira_em TIMESTAMPTZ DEFAULT NULL
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  v_row painel_codigos;
  v_code TEXT;
BEGIN
  IF NOT public.is_painel_dev() THEN
    RAISE EXCEPTION 'Acesso negado';
  END IF;

  v_code := upper(trim(p_codigo));
  IF length(v_code) < 4 THEN
    RAISE EXCEPTION 'Código muito curto';
  END IF;
  IF p_pontos IS NULL OR p_pontos < 1 OR p_pontos > 500 THEN
    RAISE EXCEPTION 'Pontos inválidos (1–500)';
  END IF;

  INSERT INTO painel_codigos (
    codigo, tipo, pontos, mensagem_sucesso, mensagem_login,
    max_usos, max_por_aluno, ativo, expira_em, criado_por
  ) VALUES (
    v_code, 'bonus_pontos', p_pontos,
    coalesce(nullif(trim(p_mensagem_sucesso), ''), 'Parabéns! Você recebeu pontos na Arena.'),
    nullif(trim(p_mensagem_login), ''),
    p_max_usos, 1, true, p_expira_em, auth.uid()
  )
  RETURNING * INTO v_row;

  PERFORM painel_audit('criar_codigo', 'codigo', v_row.id::text, to_jsonb(v_row));

  RETURN to_jsonb(v_row);
END;
$$;

CREATE OR REPLACE FUNCTION public.painel_listar_codigos()
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
BEGIN
  IF NOT public.is_painel_dev() THEN
    RAISE EXCEPTION 'Acesso negado';
  END IF;

  RETURN coalesce((
    SELECT jsonb_agg(row_to_json(c)::jsonb ORDER BY c.created_at DESC)
    FROM (
      SELECT
        pc.*,
        (SELECT count(*) FROM painel_codigos_resgates r WHERE r.codigo_id = pc.id) AS usos
      FROM painel_codigos pc
    ) c
  ), '[]'::jsonb);
END;
$$;

CREATE OR REPLACE FUNCTION public.resgatar_codigo_painel(p_codigo TEXT)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  v_uid UUID;
  v_row painel_codigos;
  v_usos INT;
  v_ranking arena_ranking;
  v_msg TEXT;
BEGIN
  v_uid := auth.uid();
  IF v_uid IS NULL THEN
    RAISE EXCEPTION 'Não autenticado';
  END IF;

  SELECT * INTO v_row
  FROM painel_codigos
  WHERE codigo = upper(trim(p_codigo))
  FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Código inválido';
  END IF;
  IF NOT v_row.ativo THEN
    RAISE EXCEPTION 'Código desativado';
  END IF;
  IF v_row.expira_em IS NOT NULL AND v_row.expira_em < now() THEN
    RAISE EXCEPTION 'Código expirado';
  END IF;

  IF EXISTS (
    SELECT 1 FROM painel_codigos_resgates
    WHERE codigo_id = v_row.id AND profile_id = v_uid
  ) THEN
    RAISE EXCEPTION 'Você já resgatou este código';
  END IF;

  SELECT count(*) INTO v_usos FROM painel_codigos_resgates WHERE codigo_id = v_row.id;
  IF v_row.max_usos IS NOT NULL AND v_usos >= v_row.max_usos THEN
    RAISE EXCEPTION 'Limite de usos do código atingido';
  END IF;

  v_ranking := arena_garantir_ranking(v_uid);

  UPDATE arena_ranking
  SET pontos_temporada = pontos_temporada + v_row.pontos
  WHERE profile_id = v_uid AND temporada_id = v_ranking.temporada_id;

  PERFORM arena_atualizar_posicoes_cohorte(v_ranking.cohorte_id);

  INSERT INTO painel_codigos_resgates (codigo_id, profile_id, pontos_aplicados)
  VALUES (v_row.id, v_uid, v_row.pontos);

  v_msg := replace(v_row.mensagem_sucesso, '{pontos}', v_row.pontos::text);

  RETURN jsonb_build_object(
    'ok', true,
    'pontos', v_row.pontos,
    'mensagem', v_msg,
    'mensagem_login', v_row.mensagem_login
  );
END;
$$;

GRANT EXECUTE ON FUNCTION public.painel_listar_alunos(TEXT, UUID, INT) TO authenticated;
GRANT EXECUTE ON FUNCTION public.painel_atualizar_aluno(UUID, TEXT, TEXT, TEXT, TEXT, TEXT) TO authenticated;
GRANT EXECUTE ON FUNCTION public.painel_apagar_aluno(UUID) TO authenticated;
GRANT EXECUTE ON FUNCTION public.painel_listar_turmas() TO authenticated;
GRANT EXECUTE ON FUNCTION public.painel_listar_atividades() TO authenticated;
GRANT EXECUTE ON FUNCTION public.painel_liberar_atividade(UUID, UUID, UUID) TO authenticated;
GRANT EXECUTE ON FUNCTION public.painel_preview_marcar_atividades(UUID[], UUID, UUID[]) TO authenticated;
GRANT EXECUTE ON FUNCTION public.painel_marcar_atividades_concluidas(UUID[], UUID, UUID[], TEXT) TO authenticated;
GRANT EXECUTE ON FUNCTION public.painel_criar_codigo(TEXT, INT, TEXT, TEXT, INT, TIMESTAMPTZ) TO authenticated;
GRANT EXECUTE ON FUNCTION public.painel_listar_codigos() TO authenticated;
GRANT EXECUTE ON FUNCTION public.resgatar_codigo_painel(TEXT) TO authenticated;
