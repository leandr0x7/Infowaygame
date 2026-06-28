-- Fix: find_turma_by_normalized_fields (SQL composite) sets FOUND=true with all-null row
-- when no turma matches, causing obter_ou_criar_turma to return NULL without INSERT.

CREATE OR REPLACE FUNCTION find_turma_by_normalized_fields(
  p_professor_nome TEXT,
  p_dia_semana TEXT,
  p_turno TEXT
)
RETURNS turmas
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_turma turmas%ROWTYPE;
BEGIN
  SELECT t.*
  INTO v_turma
  FROM turmas t
  WHERE normalize_turma_field(t.professor_nome) = normalize_turma_field(p_professor_nome)
    AND normalize_turma_field(t.dia_semana) = normalize_turma_field(p_dia_semana)
    AND normalize_turma_field(t.turno) = normalize_turma_field(p_turno)
  ORDER BY t.created_at
  LIMIT 1;

  IF NOT FOUND OR v_turma.id IS NULL THEN
    RETURN NULL;
  END IF;

  RETURN v_turma;
END;
$$;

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
  v_professor TEXT;
  v_dia TEXT;
  v_turno TEXT;
BEGIN
  v_professor := trim(coalesce(p_professor_nome, ''));
  v_dia := trim(coalesce(p_dia_semana, ''));
  v_turno := trim(coalesce(p_turno, ''));

  IF v_professor = '' OR v_dia = '' OR v_turno = '' THEN
    RAISE EXCEPTION 'Parâmetros obrigatórios: professor, dia e horário'
      USING ERRCODE = '22023';
  END IF;

  v_turma := find_turma_by_normalized_fields(v_professor, v_dia, v_turno);

  IF v_turma.id IS NOT NULL THEN
    RETURN v_turma.id;
  END IF;

  v_turno_label := CASE
    WHEN v_turno ~ '^\d{1,2}:\d{2}$' THEN v_turno
    WHEN lower(v_turno) = 'manha' THEN '08:00'
    WHEN lower(v_turno) = 'tarde' THEN 'Tarde'
    WHEN lower(v_turno) = 'noite' THEN '19:30'
    ELSE initcap(v_turno)
  END;

  BEGIN
    INSERT INTO turmas (nome, ano_letivo, curso, professor_nome, dia_semana, turno)
    VALUES (
      'Informática · ' || v_dia || ' · ' || v_turno_label || ' · Prof. ' || v_professor,
      '2026',
      'Informática',
      v_professor,
      v_dia,
      v_turno
    )
    RETURNING id INTO v_turma.id;
  EXCEPTION
    WHEN unique_violation THEN
      v_turma := find_turma_by_normalized_fields(v_professor, v_dia, v_turno);
      IF v_turma.id IS NULL THEN
        RAISE;
      END IF;
  END;

  RETURN v_turma.id;
END;
$$;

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
      BEGIN
        v_turma_id := obter_ou_criar_turma(p_professor_nome, p_dia_semana, p_turno);
      EXCEPTION
        WHEN OTHERS THEN
          RETURN jsonb_build_object(
            'success', false,
            'error', 'Falha ao criar turma: ' || SQLERRM
          );
      END;
      IF v_turma_id IS NULL THEN
        RETURN jsonb_build_object(
          'success', false,
          'error', 'Falha ao criar turma: retorno vazio após obter_ou_criar_turma'
        );
      END IF;
      SELECT * INTO v_turma FROM turmas WHERE id = v_turma_id;
    ELSIF p_turma_id IS NOT NULL THEN
      SELECT * INTO v_turma FROM turmas WHERE id = p_turma_id;
      IF NOT FOUND THEN
        RETURN jsonb_build_object('success', false, 'error', 'Turma selecionada não encontrada (id inválido)');
      END IF;
    ELSE
      RETURN jsonb_build_object(
        'success', false,
        'error', 'Informe professor, dia e horário (ou selecione uma turma existente)'
      );
    END IF;
  ELSE
    SELECT * INTO v_turma FROM turmas WHERE id = v_turma_id;
    IF NOT FOUND THEN
      RETURN jsonb_build_object('success', false, 'error', 'Turma do código de convite não encontrada');
    END IF;
  END IF;

  IF v_turma.id IS NULL THEN
    RETURN jsonb_build_object(
      'success', false,
      'error', 'Não foi possível vincular a turma: registro não encontrado após resolução'
    );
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
      BEGIN
        v_turma_id := obter_ou_criar_turma(p_professor_nome, p_dia_semana, p_turno);
      EXCEPTION
        WHEN OTHERS THEN
          RETURN jsonb_build_object(
            'success', false,
            'error', 'Falha ao criar turma: ' || SQLERRM
          );
      END;
      IF v_turma_id IS NULL THEN
        RETURN jsonb_build_object(
          'success', false,
          'error', 'Falha ao criar turma: retorno vazio após obter_ou_criar_turma'
        );
      END IF;
      SELECT * INTO v_turma FROM turmas WHERE id = v_turma_id;
    ELSIF p_turma_id IS NOT NULL THEN
      SELECT * INTO v_turma FROM turmas WHERE id = p_turma_id;
      IF NOT FOUND THEN
        RETURN jsonb_build_object('success', false, 'error', 'Turma selecionada não encontrada (id inválido)');
      END IF;
    ELSE
      RETURN jsonb_build_object(
        'success', false,
        'error', 'Informe professor, dia e horário (ou selecione uma turma existente)'
      );
    END IF;
  ELSE
    SELECT * INTO v_turma FROM turmas WHERE id = v_turma_id;
    IF NOT FOUND THEN
      RETURN jsonb_build_object('success', false, 'error', 'Turma do código de convite não encontrada');
    END IF;
  END IF;

  IF v_turma.id IS NULL THEN
    RETURN jsonb_build_object(
      'success', false,
      'error', 'Não foi possível vincular a turma: registro não encontrado após resolução'
    );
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

GRANT EXECUTE ON FUNCTION find_turma_by_normalized_fields(TEXT, TEXT, TEXT) TO authenticated;
GRANT EXECUTE ON FUNCTION obter_ou_criar_turma(TEXT, TEXT, TEXT) TO authenticated;
GRANT EXECUTE ON FUNCTION resgatar_codigo_convite(TEXT, UUID, TEXT, TEXT, TEXT) TO authenticated;
