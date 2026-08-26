-- Professor: liberar + marcar atividades até uma aula, só na turma própria

CREATE OR REPLACE FUNCTION public.professor_pode_gerir_turma(p_turma_id UUID)
RETURNS BOOLEAN
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  v_uid UUID := auth.uid();
  v_nome TEXT;
BEGIN
  IF v_uid IS NULL THEN
    RETURN false;
  END IF;

  IF NOT (public.is_teacher_or_admin() OR public.is_painel_dev()) THEN
    RETURN false;
  END IF;

  SELECT display_name INTO v_nome FROM profiles WHERE id = v_uid;
  IF v_nome IS NULL OR trim(v_nome) = '' THEN
    RETURN false;
  END IF;

  RETURN EXISTS (
    SELECT 1
    FROM turmas t
    WHERE t.id = p_turma_id
      AND normalize_turma_field(t.professor_nome) = normalize_turma_field(v_nome)
  );
END;
$$;

CREATE OR REPLACE FUNCTION public.professor_listar_minhas_turmas()
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  v_uid UUID := auth.uid();
  v_nome TEXT;
BEGIN
  IF v_uid IS NULL THEN
    RAISE EXCEPTION 'Não autenticado';
  END IF;

  IF NOT (public.is_teacher_or_admin() OR public.is_painel_dev()) THEN
    RAISE EXCEPTION 'Acesso negado';
  END IF;

  SELECT display_name INTO v_nome FROM profiles WHERE id = v_uid;
  IF v_nome IS NULL OR trim(v_nome) = '' THEN
    RETURN '[]'::jsonb;
  END IF;

  RETURN coalesce((
    SELECT jsonb_agg(row_to_json(x)::jsonb ORDER BY x.dia_semana, x.turno)
    FROM (
      SELECT
        tu.id,
        tu.professor_nome,
        tu.dia_semana,
        tu.turno,
        (SELECT count(*)::int FROM profiles p WHERE p.turma_id = tu.id AND p.role = 'student') AS alunos
      FROM turmas tu
      WHERE normalize_turma_field(tu.professor_nome) = normalize_turma_field(v_nome)
    ) x
  ), '[]'::jsonb);
END;
$$;

CREATE OR REPLACE FUNCTION public.professor_listar_atividades()
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
BEGIN
  IF auth.uid() IS NULL THEN
    RAISE EXCEPTION 'Não autenticado';
  END IF;

  IF NOT (public.is_teacher_or_admin() OR public.is_painel_dev()) THEN
    RAISE EXCEPTION 'Acesso negado';
  END IF;

  RETURN coalesce((
    SELECT jsonb_agg(row_to_json(a)::jsonb ORDER BY a.ordem_global NULLS LAST, a.ordem)
    FROM (
      SELECT id, titulo, aula_numero, ordem_global, ativo, ordem
      FROM atividades
      ORDER BY ordem_global NULLS LAST, ordem
    ) a
  ), '[]'::jsonb);
END;
$$;

CREATE OR REPLACE FUNCTION public.professor_preview_ate_aula(
  p_turma_id UUID,
  p_ordem_global_max INT
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  v_alunos UUID[];
  v_aids UUID[];
  v_marcaveis INT := 0;
  v_ja INT := 0;
  v_ja_liberadas INT := 0;
  v_a_liberar INT := 0;
  v_aid UUID;
  v_pid UUID;
BEGIN
  IF auth.uid() IS NULL THEN
    RAISE EXCEPTION 'Não autenticado';
  END IF;

  IF p_turma_id IS NULL THEN
    RAISE EXCEPTION 'Informe a turma';
  END IF;

  IF p_ordem_global_max IS NULL THEN
    RAISE EXCEPTION 'Informe até qual aula (ordem_global)';
  END IF;

  IF NOT public.professor_pode_gerir_turma(p_turma_id) THEN
    RAISE EXCEPTION 'Turma não permitida';
  END IF;

  SELECT coalesce(array_agg(id ORDER BY ordem_global NULLS LAST, ordem), ARRAY[]::uuid[])
  INTO v_aids
  FROM atividades
  WHERE ordem_global IS NOT NULL
    AND ordem_global <= p_ordem_global_max;

  SELECT coalesce(array_agg(id), ARRAY[]::uuid[])
  INTO v_alunos
  FROM profiles
  WHERE turma_id = p_turma_id AND role = 'student';

  FOREACH v_aid IN ARRAY v_aids LOOP
    IF EXISTS (
      SELECT 1 FROM atividade_liberacoes
      WHERE atividade_id = v_aid AND turma_id = p_turma_id
    ) THEN
      v_ja_liberadas := v_ja_liberadas + 1;
    ELSE
      v_a_liberar := v_a_liberar + 1;
    END IF;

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
    'turma_id', p_turma_id,
    'ordem_global_max', p_ordem_global_max,
    'alunos', coalesce(array_length(v_alunos, 1), 0),
    'atividades', coalesce(array_length(v_aids, 1), 0),
    'a_liberar', v_a_liberar,
    'ja_liberadas', v_ja_liberadas,
    'serao_marcados', v_marcaveis,
    'ja_tinham', v_ja
  );
END;
$$;

CREATE OR REPLACE FUNCTION public.professor_liberar_e_marcar_ate_aula(
  p_turma_id UUID,
  p_ordem_global_max INT,
  p_motivo TEXT DEFAULT 'meio_ano_professor'
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  v_alunos UUID[];
  v_aids UUID[];
  v_liberadas INT := 0;
  v_ja_liberadas INT := 0;
  v_inseridos INT := 0;
  v_pulados INT := 0;
  v_aid UUID;
  v_pid UUID;
  v_motivo TEXT := coalesce(nullif(trim(p_motivo), ''), 'meio_ano_professor');
BEGIN
  IF auth.uid() IS NULL THEN
    RAISE EXCEPTION 'Não autenticado';
  END IF;

  IF p_turma_id IS NULL THEN
    RAISE EXCEPTION 'Informe a turma';
  END IF;

  IF p_ordem_global_max IS NULL THEN
    RAISE EXCEPTION 'Informe até qual aula (ordem_global)';
  END IF;

  IF NOT public.professor_pode_gerir_turma(p_turma_id) THEN
    RAISE EXCEPTION 'Turma não permitida';
  END IF;

  SELECT coalesce(array_agg(id ORDER BY ordem_global NULLS LAST, ordem), ARRAY[]::uuid[])
  INTO v_aids
  FROM atividades
  WHERE ordem_global IS NOT NULL
    AND ordem_global <= p_ordem_global_max;

  SELECT coalesce(array_agg(id), ARRAY[]::uuid[])
  INTO v_alunos
  FROM profiles
  WHERE turma_id = p_turma_id AND role = 'student';

  FOREACH v_aid IN ARRAY v_aids LOOP
    IF EXISTS (
      SELECT 1 FROM atividade_liberacoes
      WHERE atividade_id = v_aid AND turma_id = p_turma_id
    ) THEN
      v_ja_liberadas := v_ja_liberadas + 1;
    ELSE
      INSERT INTO atividade_liberacoes (atividade_id, turma_id, profile_id, liberado_por)
      VALUES (v_aid, p_turma_id, NULL, auth.uid());
      v_liberadas := v_liberadas + 1;
    END IF;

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
          jsonb_build_object(
            'origem', 'professor',
            'motivo', v_motivo,
            'turma_id', p_turma_id,
            'ordem_global_max', p_ordem_global_max
          ),
          now()
        );
        v_inseridos := v_inseridos + 1;
      END IF;
    END LOOP;
  END LOOP;

  IF public.is_painel_dev() THEN
    PERFORM painel_audit(
      'professor_liberar_e_marcar_ate_aula',
      'turma',
      p_turma_id::text,
      jsonb_build_object(
        'ordem_global_max', p_ordem_global_max,
        'atividades', coalesce(array_length(v_aids, 1), 0),
        'liberadas', v_liberadas,
        'ja_liberadas', v_ja_liberadas,
        'inseridos', v_inseridos,
        'pulados', v_pulados,
        'motivo', v_motivo
      )
    );
  END IF;

  RETURN jsonb_build_object(
    'ok', true,
    'turma_id', p_turma_id,
    'ordem_global_max', p_ordem_global_max,
    'atividades', coalesce(array_length(v_aids, 1), 0),
    'alunos', coalesce(array_length(v_alunos, 1), 0),
    'liberadas', v_liberadas,
    'ja_liberadas', v_ja_liberadas,
    'inseridos', v_inseridos,
    'pulados', v_pulados
  );
END;
$$;

REVOKE ALL ON FUNCTION public.professor_pode_gerir_turma(UUID) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.professor_listar_minhas_turmas() FROM PUBLIC;
REVOKE ALL ON FUNCTION public.professor_listar_atividades() FROM PUBLIC;
REVOKE ALL ON FUNCTION public.professor_preview_ate_aula(UUID, INT) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.professor_liberar_e_marcar_ate_aula(UUID, INT, TEXT) FROM PUBLIC;

GRANT EXECUTE ON FUNCTION public.professor_pode_gerir_turma(UUID) TO authenticated;
GRANT EXECUTE ON FUNCTION public.professor_listar_minhas_turmas() TO authenticated;
GRANT EXECUTE ON FUNCTION public.professor_listar_atividades() TO authenticated;
GRANT EXECUTE ON FUNCTION public.professor_preview_ate_aula(UUID, INT) TO authenticated;
GRANT EXECUTE ON FUNCTION public.professor_liberar_e_marcar_ate_aula(UUID, INT, TEXT) TO authenticated;
