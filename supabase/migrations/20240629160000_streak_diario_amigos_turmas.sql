-- Streak diário, notificação de pedido de amizade, criar turma no cadastro

-- ── Streak diário ───────────────────────────────────────────────────────────
ALTER TABLE streaks
  ADD COLUMN IF NOT EXISTS dias_consecutivos INT NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS ultimo_dia_ativo DATE,
  ADD COLUMN IF NOT EXISTS recorde_dias INT NOT NULL DEFAULT 0;

CREATE OR REPLACE FUNCTION atualizar_streak(p_profile_id UUID)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_semana_atual TEXT;
  v_semana_anterior TEXT;
  v_hoje DATE := CURRENT_DATE;
  v_ontem DATE := CURRENT_DATE - 1;
  v_streak streaks%ROWTYPE;
BEGIN
  v_semana_atual := iso_week_label();
  v_semana_anterior := iso_week_label(CURRENT_DATE - 7);

  SELECT * INTO v_streak FROM streaks WHERE profile_id = p_profile_id FOR UPDATE;
  IF NOT FOUND THEN
    INSERT INTO streaks (
      profile_id, semanas_consecutivas, ultima_semana_ativa, recorde,
      dias_consecutivos, ultimo_dia_ativo, recorde_dias
    ) VALUES (p_profile_id, 1, v_semana_atual, 1, 1, v_hoje, 1);
    RETURN;
  END IF;

  -- Ofensiva diária
  IF v_streak.ultimo_dia_ativo IS DISTINCT FROM v_hoje THEN
    IF v_streak.ultimo_dia_ativo = v_ontem THEN
      UPDATE streaks SET
        dias_consecutivos = dias_consecutivos + 1,
        ultimo_dia_ativo = v_hoje,
        recorde_dias = GREATEST(recorde_dias, dias_consecutivos + 1),
        updated_at = now()
      WHERE profile_id = p_profile_id;
    ELSE
      UPDATE streaks SET
        dias_consecutivos = 1,
        ultimo_dia_ativo = v_hoje,
        recorde_dias = GREATEST(recorde_dias, 1),
        updated_at = now()
      WHERE profile_id = p_profile_id;
    END IF;
  END IF;

  -- Ofensiva semanal (legado)
  IF v_streak.ultima_semana_ativa = v_semana_atual THEN
    RETURN;
  END IF;

  IF v_streak.ultima_semana_ativa = v_semana_anterior THEN
    UPDATE streaks SET
      semanas_consecutivas = semanas_consecutivas + 1,
      ultima_semana_ativa = v_semana_atual,
      recorde = GREATEST(recorde, semanas_consecutivas + 1),
      updated_at = now()
    WHERE profile_id = p_profile_id;
  ELSE
    UPDATE streaks SET
      semanas_consecutivas = 1,
      ultima_semana_ativa = v_semana_atual,
      recorde = GREATEST(recorde, 1),
      updated_at = now()
    WHERE profile_id = p_profile_id;
  END IF;
END;
$$;

-- ── Turma: criar se não existir no cadastro ─────────────────────────────────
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

  v_turno_label := CASE p_turno
    WHEN 'manha' THEN '08:00'
    WHEN 'noite' THEN '19:30'
    ELSE initcap(p_turno)
  END;

  INSERT INTO turmas (nome, ano_letivo, curso, professor_nome, dia_semana, turno)
  VALUES (
    'Informática · ' || p_dia_semana || ' · ' || v_turno_label || ' · Prof. ' || p_professor_nome,
    '2026',
    'Informática',
    p_professor_nome,
    p_dia_semana,
    p_turno
  )
  RETURNING id INTO v_turma.id;

  RETURN v_turma.id;
END;
$$;

-- Atualiza resgatar_codigo_convite para criar turma quando necessário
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
  v_profile profiles%ROWTYPE;
  v_turma turmas%ROWTYPE;
BEGIN
  IF auth.uid() IS NULL THEN
    RETURN jsonb_build_object('success', false, 'error', 'Não autenticado');
  END IF;

  SELECT * INTO v_profile FROM profiles WHERE id = auth.uid();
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

-- Progresso público para perfil de outros alunos
CREATE OR REPLACE FUNCTION get_progresso_trilhas_aluno(p_profile_id UUID)
RETURNS TABLE (
  trilha_id UUID,
  trilha_nome TEXT,
  slug TEXT,
  total_licoes BIGINT,
  licoes_concluidas BIGINT,
  percentual NUMERIC
)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT
    t.id,
    t.nome,
    t.slug,
    count(l.id),
    count(*) FILTER (WHERE prog.status = 'completed'),
    CASE WHEN count(l.id) > 0
      THEN round(100.0 * count(*) FILTER (WHERE prog.status = 'completed') / count(l.id), 0)
      ELSE 0
    END
  FROM trilhas t
  JOIN modulos m ON m.trilha_id = t.id
  JOIN licoes l ON l.modulo_id = m.id
  LEFT JOIN progresso_licao prog
    ON prog.licao_id = l.id AND prog.profile_id = p_profile_id
  WHERE t.ativo = true
  GROUP BY t.id, t.nome, t.slug
  ORDER BY t.ordem;
$$;

GRANT EXECUTE ON FUNCTION get_progresso_trilhas_aluno(UUID) TO authenticated;
GRANT EXECUTE ON FUNCTION obter_ou_criar_turma(TEXT, TEXT, TEXT) TO authenticated;

-- ── Notificação: pedido de amizade ──────────────────────────────────────────
-- Esta migration é anterior ao módulo social no histórico, mas já tipa e usa
-- amizades. Criar somente a estrutura aqui mantém o replay em banco limpo; os
-- índices e as políticas canônicas continuam na migration do módulo social.
CREATE TABLE IF NOT EXISTS amizades (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  usuario_envio_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  usuario_recebe_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  status TEXT NOT NULL DEFAULT 'pendente',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  CONSTRAINT amizades_distintos CHECK (usuario_envio_id <> usuario_recebe_id),
  CONSTRAINT amizades_status_check CHECK (status IN ('pendente', 'aceito', 'recusado')),
  UNIQUE (usuario_envio_id, usuario_recebe_id)
);

ALTER TYPE tipo_notificacao ADD VALUE IF NOT EXISTS 'pedido_amizade';

CREATE OR REPLACE FUNCTION solicitar_amizade(p_codigo TEXT)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_uid UUID;
  v_alvo profiles%ROWTYPE;
  v_amizade amizades%ROWTYPE;
  v_remetente profiles%ROWTYPE;
BEGIN
  v_uid := auth.uid();
  IF v_uid IS NULL THEN RAISE EXCEPTION 'Não autenticado'; END IF;

  SELECT * INTO v_alvo FROM profiles
  WHERE upper(trim(codigo_aluno)) = upper(trim(p_codigo));

  IF NOT FOUND THEN
    RETURN jsonb_build_object('success', false, 'error', 'Código não encontrado');
  END IF;

  IF v_alvo.id = v_uid THEN
    RETURN jsonb_build_object('success', false, 'error', 'Não é possível adicionar a si mesmo');
  END IF;

  IF amizade_aceita_entre(v_uid, v_alvo.id) THEN
    RETURN jsonb_build_object('success', false, 'error', 'Vocês já são amigos');
  END IF;

  IF EXISTS (
    SELECT 1 FROM amizades
    WHERE usuario_envio_id = v_uid
      AND usuario_recebe_id = v_alvo.id
      AND status = 'pendente'
  ) THEN
    RETURN jsonb_build_object('success', false, 'error', 'Solicitação já enviada');
  END IF;

  SELECT * INTO v_amizade FROM amizades
  WHERE usuario_envio_id = v_alvo.id
    AND usuario_recebe_id = v_uid
    AND status = 'pendente';

  IF FOUND THEN
    UPDATE amizades SET status = 'aceito' WHERE id = v_amizade.id;
    RETURN jsonb_build_object(
      'success', true,
      'amizade_id', v_amizade.id,
      'status', 'aceito',
      'display_name', v_alvo.display_name
    );
  END IF;

  INSERT INTO amizades (usuario_envio_id, usuario_recebe_id, status)
  VALUES (v_uid, v_alvo.id, 'pendente')
  RETURNING * INTO v_amizade;

  SELECT * INTO v_remetente FROM profiles WHERE id = v_uid;

  PERFORM criar_notificacao(
    v_alvo.id,
    'pedido_amizade',
    v_remetente.display_name || ' quer ser seu amigo',
    'Aceite ou recuse o pedido na Arena ou em Notificações.',
    '👋',
    jsonb_build_object(
      'amizade_id', v_amizade.id,
      'remetente_id', v_uid,
      'remetente_username', v_remetente.username,
      'remetente_nome', v_remetente.display_name
    )
  );

  RETURN jsonb_build_object(
    'success', true,
    'amizade_id', v_amizade.id,
    'status', 'pendente',
    'display_name', v_alvo.display_name
  );
END;
$$;
