-- Foguinho azul: persistir último gap de inatividade + corrigir responder_duelo

ALTER TABLE streaks
  ADD COLUMN IF NOT EXISTS ultimo_gap_dias INT NOT NULL DEFAULT 0;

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
  v_gap INT;
  v_streak streaks%ROWTYPE;
BEGIN
  v_semana_atual := iso_week_label();
  v_semana_anterior := iso_week_label(CURRENT_DATE - 7);

  SELECT * INTO v_streak FROM streaks WHERE profile_id = p_profile_id FOR UPDATE;
  IF NOT FOUND THEN
    INSERT INTO streaks (
      profile_id, semanas_consecutivas, ultima_semana_ativa, recorde,
      dias_consecutivos, ultimo_dia_ativo, recorde_dias, ultimo_gap_dias
    ) VALUES (p_profile_id, 1, v_semana_atual, 1, 1, v_hoje, 1, 0);
    RETURN;
  END IF;

  -- Ofensiva diária
  IF v_streak.ultimo_dia_ativo IS DISTINCT FROM v_hoje THEN
    IF v_streak.ultimo_dia_ativo IS NOT NULL THEN
      v_gap := (v_hoje - v_streak.ultimo_dia_ativo)::INT;
    ELSE
      v_gap := 0;
    END IF;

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
        ultimo_gap_dias = CASE WHEN v_gap > 0 THEN v_gap ELSE ultimo_gap_dias END,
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

-- Corrige INSERT inválido (coluna questao_id não existe em duelo_respostas)
CREATE OR REPLACE FUNCTION responder_duelo(
  p_sala_id UUID,
  p_ordem INT,
  p_alternativa_id UUID,
  p_tempo_ms INT,
  p_resposta_json JSONB DEFAULT NULL
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_uid UUID;
  v_sala duelo_salas%ROWTYPE;
  v_dq duelo_questoes%ROWTYPE;
  v_correta BOOLEAN;
  v_pontos INT;
  v_max_ms INT;
  v_tempo_validado INT;
  v_timeout BOOLEAN;
BEGIN
  v_uid := auth.uid();
  IF v_uid IS NULL THEN RAISE EXCEPTION 'Não autenticado'; END IF;

  SELECT * INTO v_sala FROM duelo_salas
  WHERE id = p_sala_id FOR UPDATE;

  IF NOT FOUND THEN RAISE EXCEPTION 'Duelo não encontrado'; END IF;
  IF v_uid NOT IN (v_sala.desafiante_id, v_sala.desafiado_id) THEN
    RAISE EXCEPTION 'Acesso negado';
  END IF;
  IF v_sala.status <> 'ativo' THEN RAISE EXCEPTION 'Duelo não está ativo'; END IF;

  IF EXISTS (
    SELECT 1 FROM duelo_respostas
    WHERE sala_id = p_sala_id AND profile_id = v_uid AND ordem = p_ordem
  ) THEN
    RAISE EXCEPTION 'Questão já respondida';
  END IF;

  SELECT * INTO v_dq FROM duelo_questoes
  WHERE sala_id = p_sala_id AND ordem = p_ordem;

  IF NOT FOUND THEN RAISE EXCEPTION 'Questão inválida'; END IF;

  v_max_ms := v_dq.tempo_max_seg * 1000;
  v_timeout := coalesce(p_resposta_json->>'timeout', 'false') = 'true';
  v_tempo_validado := least(greatest(coalesce(p_tempo_ms, 0), 0), v_max_ms + 2000);

  IF v_timeout THEN
    v_correta := false;
    v_pontos := 0;
  ELSE
    v_correta := questao_resposta_correta(v_dq.questao_id, p_alternativa_id, p_resposta_json);
    v_pontos := arena_calc_pontos(v_dq.dificuldade, v_tempo_validado, v_correta);
  END IF;

  INSERT INTO duelo_respostas (
    sala_id, profile_id, ordem, alternativa_id, correta, tempo_ms, pontos
  ) VALUES (
    p_sala_id, v_uid, p_ordem, p_alternativa_id, v_correta, v_tempo_validado, v_pontos
  );

  IF v_uid = v_sala.desafiante_id THEN
    UPDATE duelo_salas SET pontos_desafiante = pontos_desafiante + v_pontos
    WHERE id = p_sala_id;
  ELSE
    UPDATE duelo_salas SET pontos_desafiado = pontos_desafiado + v_pontos
    WHERE id = p_sala_id;
  END IF;

  RETURN jsonb_build_object(
    'correta', v_correta,
    'pontos', v_pontos,
    'tempo_ms', v_tempo_validado,
    'timeout', v_timeout,
    'explicacao', (SELECT explicacao FROM questoes WHERE id = v_dq.questao_id)
  );
END;
$$;

GRANT EXECUTE ON FUNCTION responder_duelo(UUID, INT, UUID, INT, JSONB) TO authenticated;
