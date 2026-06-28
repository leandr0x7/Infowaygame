-- Cadastro: turma sempre criada/encontrada por professor+dia+horário (código universal INFO)
-- Horários armazenados como HH:MM no campo turno

CREATE OR REPLACE FUNCTION obter_ou_criar_turma(
  p_professor_nome TEXT,
  p_dia_semana TEXT,
  p_turno TEXT
)
RETURNS UUID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_turma turmas%ROWTYPE;
  v_turno_label TEXT;
BEGIN
  SELECT * INTO v_turma
  FROM find_turma_by_normalized_fields(p_professor_nome, p_dia_semana, p_turno);

  IF FOUND THEN
    RETURN v_turma.id;
  END IF;

  v_turno_label := CASE
    WHEN p_turno ~ '^\d{1,2}:\d{2}$' THEN p_turno
    WHEN p_turno = 'manha' THEN '08:00'
    WHEN p_turno = 'tarde' THEN 'Tarde'
    WHEN p_turno = 'noite' THEN '19:30'
    ELSE initcap(trim(p_turno))
  END;

  INSERT INTO turmas (nome, ano_letivo, curso, professor_nome, dia_semana, turno)
  VALUES (
    'Informática · ' || trim(p_dia_semana) || ' · ' || v_turno_label || ' · Prof. ' || trim(p_professor_nome),
    '2026',
    'Informática',
    trim(p_professor_nome),
    trim(p_dia_semana),
    trim(p_turno)
  )
  RETURNING id INTO v_turma.id;

  RETURN v_turma.id;
END;
$$;

-- resgatar_codigo_convite: prioriza criar/obter turma pelos campos do formulário
CREATE OR REPLACE FUNCTION resgatar_codigo_convite(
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
  v_audience TEXT;
  v_profile profiles%ROWTYPE;
  v_turma turmas%ROWTYPE;
BEGIN
  IF auth.uid() IS NULL THEN
    RETURN jsonb_build_object('success', false, 'error', 'Não autenticado');
  END IF;

  SELECT * INTO v_profile FROM profiles WHERE id = auth.uid();
  IF NOT FOUND THEN
    RETURN jsonb_build_object('success', false, 'error', 'Perfil não encontrado');
  END IF;

  SELECT ic.id, ic.turma_id, ic.universal, ic.audience
  INTO v_invite_id, v_turma_id, v_universal, v_audience
  FROM invite_codes ic
  WHERE upper(ic.code) = upper(trim(p_code))
    AND ic.ativo = true
    AND ic.uses_count < ic.max_uses
    AND (ic.expires_at IS NULL OR ic.expires_at > now())
  FOR UPDATE;

  IF v_invite_id IS NULL THEN
    RETURN jsonb_build_object('success', false, 'error', 'Código inválido ou expirado');
  END IF;

  IF v_audience = 'teacher' THEN
    UPDATE profiles SET role = 'teacher' WHERE id = auth.uid();
    UPDATE invite_codes SET uses_count = uses_count + 1 WHERE id = v_invite_id;
    RETURN jsonb_build_object('success', true, 'role', 'teacher');
  END IF;

  IF v_profile.turma_id IS NOT NULL THEN
    RETURN jsonb_build_object('success', false, 'error', 'Turma já vinculada');
  END IF;

  IF v_universal THEN
    IF p_professor_nome IS NOT NULL AND trim(p_professor_nome) <> ''
       AND p_dia_semana IS NOT NULL AND trim(p_dia_semana) <> ''
       AND p_turno IS NOT NULL AND trim(p_turno) <> '' THEN
      v_turma_id := obter_ou_criar_turma(p_professor_nome, p_dia_semana, p_turno);
      SELECT * INTO v_turma FROM turmas WHERE id = v_turma_id;
    ELSIF p_turma_id IS NOT NULL THEN
      SELECT * INTO v_turma FROM turmas WHERE id = p_turma_id;
    ELSE
      RETURN jsonb_build_object('success', false, 'error', 'Selecione professor, dia e horário');
    END IF;
  ELSE
    SELECT * INTO v_turma FROM turmas WHERE id = v_turma_id;
  END IF;

  IF v_turma.id IS NULL THEN
    RETURN jsonb_build_object('success', false, 'error', 'Não foi possível vincular a turma. Selecione professor, dia e horário.');
  END IF;

  UPDATE profiles SET
    turma_id = v_turma.id,
    curso = v_turma.curso,
    dia_semana = v_turma.dia_semana,
    turno = v_turma.turno,
    professor_nome = v_turma.professor_nome
  WHERE id = auth.uid();

  UPDATE invite_codes SET uses_count = uses_count + 1 WHERE id = v_invite_id;

  PERFORM inicializar_progresso_aluno(auth.uid());

  RETURN jsonb_build_object(
    'success', true,
    'turma_nome', v_turma.nome,
    'turma_id', v_turma.id
  );
END;
$$;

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
  v_audience TEXT;
  v_profile profiles%ROWTYPE;
  v_turma turmas%ROWTYPE;
  v_retry INT := 0;
BEGIN
  IF p_user_id IS NULL THEN
    RETURN jsonb_build_object('success', false, 'error', 'Usuário inválido');
  END IF;

  LOOP
    SELECT * INTO v_profile FROM profiles WHERE id = p_user_id;
    IF FOUND THEN EXIT; END IF;
    v_retry := v_retry + 1;
    IF v_retry >= 10 THEN
      RETURN jsonb_build_object('success', false, 'error', 'Perfil não encontrado');
    END IF;
    PERFORM pg_sleep(0.15);
  END LOOP;

  SELECT ic.id, ic.turma_id, ic.universal, ic.audience
  INTO v_invite_id, v_turma_id, v_universal, v_audience
  FROM invite_codes ic
  WHERE upper(ic.code) = upper(trim(p_code))
    AND ic.ativo = true
    AND ic.uses_count < ic.max_uses
    AND (ic.expires_at IS NULL OR ic.expires_at > now())
  FOR UPDATE;

  IF v_invite_id IS NULL THEN
    RETURN jsonb_build_object('success', false, 'error', 'Código inválido ou expirado');
  END IF;

  IF v_audience = 'teacher' THEN
    UPDATE profiles SET role = 'teacher' WHERE id = p_user_id;
    UPDATE invite_codes SET uses_count = uses_count + 1 WHERE id = v_invite_id;
    RETURN jsonb_build_object('success', true, 'role', 'teacher');
  END IF;

  IF v_profile.turma_id IS NOT NULL THEN
    RETURN jsonb_build_object('success', false, 'error', 'Turma já vinculada');
  END IF;

  IF v_universal THEN
    IF p_professor_nome IS NOT NULL AND trim(p_professor_nome) <> ''
       AND p_dia_semana IS NOT NULL AND trim(p_dia_semana) <> ''
       AND p_turno IS NOT NULL AND trim(p_turno) <> '' THEN
      v_turma_id := obter_ou_criar_turma(p_professor_nome, p_dia_semana, p_turno);
      SELECT * INTO v_turma FROM turmas WHERE id = v_turma_id;
    ELSIF p_turma_id IS NOT NULL THEN
      SELECT * INTO v_turma FROM turmas WHERE id = p_turma_id;
    ELSE
      RETURN jsonb_build_object('success', false, 'error', 'Selecione professor, dia e horário');
    END IF;
  ELSE
    SELECT * INTO v_turma FROM turmas WHERE id = v_turma_id;
  END IF;

  IF v_turma.id IS NULL THEN
    RETURN jsonb_build_object('success', false, 'error', 'Não foi possível vincular a turma. Selecione professor, dia e horário.');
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

GRANT EXECUTE ON FUNCTION obter_ou_criar_turma(TEXT, TEXT, TEXT) TO authenticated;
GRANT EXECUTE ON FUNCTION resgatar_codigo_convite(TEXT, UUID, TEXT, TEXT, TEXT) TO authenticated;
