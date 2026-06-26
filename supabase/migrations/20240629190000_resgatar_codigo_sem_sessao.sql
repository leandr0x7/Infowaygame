-- Permite vincular turma no cadastro quando ainda não há sessão (ex.: confirmação de e-mail)
-- Usado apenas pela API /api/auth/signup com service_role.

CREATE OR REPLACE FUNCTION resgatar_codigo_convite_para_usuario(
  p_user_id UUID,
  p_code TEXT,
  p_turma_id UUID DEFAULT NULL,
  p_professor_nome TEXT DEFAULT NULL,
  p_dia_semana TEXT DEFAULT NULL,
  p_turno TEXT DEFAULT NULL
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_turma_id UUID;
  v_invite_id UUID;
  v_universal BOOLEAN;
  v_profile profiles%ROWTYPE;
  v_turma turmas%ROWTYPE;
BEGIN
  IF p_user_id IS NULL THEN
    RETURN jsonb_build_object('success', false, 'error', 'Usuário inválido');
  END IF;

  SELECT * INTO v_profile FROM profiles WHERE id = p_user_id;
  IF NOT FOUND THEN
    RETURN jsonb_build_object('success', false, 'error', 'Perfil não encontrado');
  END IF;

  IF v_profile.turma_id IS NOT NULL THEN
    RETURN jsonb_build_object('success', false, 'error', 'Turma já vinculada');
  END IF;

  SELECT ic.id, ic.turma_id, ic.universal
  INTO v_invite_id, v_turma_id, v_universal
  FROM invite_codes ic
  WHERE upper(ic.code) = upper(trim(p_code))
    AND ic.ativo = true
    AND ic.uses_count < ic.max_uses
    AND (ic.expires_at IS NULL OR ic.expires_at > now())
  FOR UPDATE;

  IF v_invite_id IS NULL THEN
    RETURN jsonb_build_object('success', false, 'error', 'Código inválido ou expirado');
  END IF;

  IF v_universal THEN
    IF p_turma_id IS NOT NULL THEN
      SELECT * INTO v_turma FROM turmas WHERE id = p_turma_id;
    ELSIF p_professor_nome IS NOT NULL AND p_dia_semana IS NOT NULL AND p_turno IS NOT NULL THEN
      v_turma_id := obter_ou_criar_turma(p_professor_nome, p_dia_semana, p_turno);
      SELECT * INTO v_turma FROM turmas WHERE id = v_turma_id;
    ELSE
      RETURN jsonb_build_object('success', false, 'error', 'Selecione professor, dia e horário');
    END IF;
  ELSE
    SELECT * INTO v_turma FROM turmas WHERE id = v_turma_id;
  END IF;

  IF v_turma.id IS NULL THEN
    RETURN jsonb_build_object('success', false, 'error', 'Turma não encontrada');
  END IF;

  UPDATE profiles SET
    turma_id = v_turma.id,
    curso = v_turma.curso,
    dia_semana = v_turma.dia_semana,
    turno = v_turma.turno,
    professor_nome = v_turma.professor_nome
  WHERE id = p_user_id;

  UPDATE invite_codes SET uses_count = uses_count + 1 WHERE id = v_invite_id;

  PERFORM inicializar_progresso_aluno(p_user_id);

  RETURN jsonb_build_object(
    'success', true,
    'turma_nome', v_turma.nome,
    'turma_id', v_turma.id
  );
END;
$$;

REVOKE ALL ON FUNCTION resgatar_codigo_convite_para_usuario(UUID, TEXT, UUID, TEXT, TEXT, TEXT) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION resgatar_codigo_convite_para_usuario(UUID, TEXT, UUID, TEXT, TEXT, TEXT) TO service_role;
