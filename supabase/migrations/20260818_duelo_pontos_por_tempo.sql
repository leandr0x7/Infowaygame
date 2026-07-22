-- Pontuação de duelo (amigos + sala custom): base maior + bônus por tempo.
-- Competição continua em arena_calc_pontos (sem tempo).

CREATE OR REPLACE FUNCTION public.arena_calc_pontos_duelo(
  p_dificuldade TEXT,
  p_tempo_ms INT,
  p_correta BOOLEAN,
  p_tempo_max_seg INT DEFAULT 25
)
RETURNS INT
LANGUAGE plpgsql
IMMUTABLE
AS $$
DECLARE
  v_base INT;
  v_max_ms INT;
  v_t INT;
  v_bonus INT;
BEGIN
  IF NOT coalesce(p_correta, false) THEN
    RETURN CASE p_dificuldade
      WHEN 'basico' THEN -4
      WHEN 'intermediario' THEN -3
      WHEN 'avancado' THEN -2
      ELSE -4
    END;
  END IF;

  -- Base elevada para sobrar margem ao bônus de velocidade
  v_base := CASE p_dificuldade
    WHEN 'basico' THEN 8
    WHEN 'intermediario' THEN 12
    WHEN 'avancado' THEN 18
    ELSE 8
  END;

  v_max_ms := greatest(coalesce(p_tempo_max_seg, 25), 1) * 1000;
  v_t := least(greatest(coalesce(p_tempo_ms, 0), 0), v_max_ms);
  -- Até +6 pts: quanto mais rápido, maior o bônus (0 no limite do tempo)
  v_bonus := floor(((v_max_ms - v_t)::numeric / v_max_ms) * 6)::int;

  RETURN v_base + v_bonus;
END;
$$;

COMMENT ON FUNCTION public.arena_calc_pontos_duelo(TEXT, INT, BOOLEAN, INT) IS
  'Duelo: base 8/12/18 + até 6 pts por velocidade; erro −4/−3/−2. Não usado na Competição.';

-- Duelo 1x1 entre amigos
CREATE OR REPLACE FUNCTION public.responder_duelo(
  p_sala_id UUID,
  p_ordem INT,
  p_alternativa_id UUID,
  p_tempo_ms INT,
  p_resposta_json JSONB DEFAULT NULL
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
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
    v_pontos := arena_calc_pontos_duelo(
      v_dq.dificuldade, v_tempo_validado, false, v_dq.tempo_max_seg
    );
  ELSE
    v_correta := questao_resposta_correta(v_dq.questao_id, p_alternativa_id, p_resposta_json);
    v_pontos := arena_calc_pontos_duelo(
      v_dq.dificuldade, v_tempo_validado, v_correta, v_dq.tempo_max_seg
    );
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
    'explicacao', (SELECT explicacao FROM questoes WHERE id = v_dq.questao_id),
    'resposta_correta', arena_texto_resposta_correta(v_dq.questao_id)
  );
END;
$$;

-- Sala personalizada (também duelo)
CREATE OR REPLACE FUNCTION public.responder_sala_custom(
  p_sala_id UUID,
  p_ordem INT,
  p_alternativa_id UUID,
  p_tempo_ms INT,
  p_resposta_json JSONB DEFAULT NULL
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  v_uid UUID;
  v_sala sala_custom%ROWTYPE;
  v_sq sala_custom_questoes%ROWTYPE;
  v_correta BOOLEAN;
  v_pontos INT;
  v_max_ms INT;
  v_tempo_validado INT;
  v_timeout BOOLEAN;
BEGIN
  v_uid := auth.uid();
  IF v_uid IS NULL THEN RAISE EXCEPTION 'Não autenticado'; END IF;

  SELECT * INTO v_sala FROM sala_custom WHERE id = p_sala_id FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'Sala não encontrada'; END IF;
  IF NOT EXISTS (
    SELECT 1 FROM sala_custom_membros WHERE sala_id = p_sala_id AND profile_id = v_uid
  ) THEN
    RAISE EXCEPTION 'Acesso negado';
  END IF;
  IF v_sala.status <> 'ativo' THEN RAISE EXCEPTION 'Partida não está ativa'; END IF;

  IF EXISTS (
    SELECT 1 FROM sala_custom_respostas
    WHERE sala_id = p_sala_id AND profile_id = v_uid AND ordem = p_ordem
  ) THEN
    RAISE EXCEPTION 'Questão já respondida';
  END IF;

  SELECT * INTO v_sq FROM sala_custom_questoes
  WHERE sala_id = p_sala_id AND ordem = p_ordem;
  IF NOT FOUND THEN RAISE EXCEPTION 'Questão inválida'; END IF;

  v_max_ms := v_sq.tempo_max_seg * 1000;
  v_timeout := coalesce(p_resposta_json->>'timeout', 'false') = 'true';
  v_tempo_validado := least(greatest(coalesce(p_tempo_ms, 0), 0), v_max_ms + 2000);

  IF v_timeout THEN
    v_correta := false;
    v_pontos := arena_calc_pontos_duelo(
      v_sq.dificuldade, v_tempo_validado, false, v_sq.tempo_max_seg
    );
  ELSE
    v_correta := questao_resposta_correta(v_sq.questao_id, p_alternativa_id, p_resposta_json);
    v_pontos := arena_calc_pontos_duelo(
      v_sq.dificuldade, v_tempo_validado, v_correta, v_sq.tempo_max_seg
    );
  END IF;

  INSERT INTO sala_custom_respostas (
    sala_id, profile_id, ordem, alternativa_id, correta, tempo_ms, pontos
  ) VALUES (
    p_sala_id, v_uid, p_ordem, p_alternativa_id, v_correta, v_tempo_validado, v_pontos
  );

  UPDATE sala_custom_membros
  SET pontos = pontos + v_pontos
  WHERE sala_id = p_sala_id AND profile_id = v_uid;

  RETURN jsonb_build_object(
    'correta', v_correta,
    'pontos', v_pontos,
    'tempo_ms', v_tempo_validado,
    'timeout', v_timeout,
    'explicacao', (SELECT explicacao FROM questoes WHERE id = v_sq.questao_id)
  );
END;
$$;

GRANT EXECUTE ON FUNCTION public.arena_calc_pontos_duelo(TEXT, INT, BOOLEAN, INT) TO authenticated;
GRANT EXECUTE ON FUNCTION public.responder_duelo(UUID, INT, UUID, INT, JSONB) TO authenticated;
GRANT EXECUTE ON FUNCTION public.responder_sala_custom(UUID, INT, UUID, INT, JSONB) TO authenticated;
