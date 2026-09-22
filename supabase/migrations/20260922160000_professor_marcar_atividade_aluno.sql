-- Professor marca manualmente no checklist que um aluno entregou uma atividade.

CREATE OR REPLACE FUNCTION public.professor_marcar_atividade_aluno(
  p_aluno_id uuid,
  p_atividade_id uuid
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  v_turma uuid;
  v_role text;
BEGIN
  IF auth.uid() IS NULL THEN
    RAISE EXCEPTION 'Não autenticado';
  END IF;

  IF p_aluno_id IS NULL OR p_atividade_id IS NULL THEN
    RAISE EXCEPTION 'Informe o aluno e a atividade';
  END IF;

  SELECT turma_id, role::text INTO v_turma, v_role
  FROM profiles
  WHERE id = p_aluno_id;

  IF v_role IS DISTINCT FROM 'student' OR v_turma IS NULL THEN
    RAISE EXCEPTION 'Aluno inválido';
  END IF;

  IF NOT public.professor_pode_gerir_turma(v_turma) THEN
    RAISE EXCEPTION 'Turma não permitida';
  END IF;

  IF NOT EXISTS (SELECT 1 FROM atividades WHERE id = p_atividade_id) THEN
    RAISE EXCEPTION 'Atividade não encontrada';
  END IF;

  IF EXISTS (
    SELECT 1 FROM atividade_respostas
    WHERE profile_id = p_aluno_id AND atividade_id = p_atividade_id
  ) THEN
    RETURN jsonb_build_object('ok', true, 'ja_tinha', true);
  END IF;

  PERFORM set_config('infoplay.aplicar_atividades_turma', '1', true);

  INSERT INTO atividade_liberacoes (atividade_id, turma_id, profile_id, liberado_por)
  SELECT p_atividade_id, NULL, p_aluno_id, auth.uid()
  WHERE NOT EXISTS (
    SELECT 1 FROM atividade_liberacoes
    WHERE atividade_id = p_atividade_id
      AND (profile_id = p_aluno_id OR turma_id = v_turma)
  );

  INSERT INTO atividade_respostas (profile_id, atividade_id, respostas_json, concluida_em)
  VALUES (
    p_aluno_id,
    p_atividade_id,
    jsonb_build_object(
      'origem', 'professor',
      'motivo', 'checklist_manual',
      'turma_id', v_turma
    ),
    now()
  );

  IF public.is_painel_dev() THEN
    PERFORM painel_audit(
      'professor_marcar_atividade_aluno',
      'atividade_resposta',
      p_aluno_id::text,
      jsonb_build_object(
        'aluno_id', p_aluno_id,
        'atividade_id', p_atividade_id,
        'turma_id', v_turma
      )
    );
  END IF;

  RETURN jsonb_build_object('ok', true, 'ja_tinha', false);
END;
$$;

REVOKE ALL ON FUNCTION public.professor_marcar_atividade_aluno(uuid, uuid) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.professor_marcar_atividade_aluno(uuid, uuid) TO authenticated;

COMMENT ON FUNCTION public.professor_marcar_atividade_aluno(uuid, uuid) IS
  'Professor/admin confirma entrega de uma atividade de um aluno da turma. Não desmarca.';
