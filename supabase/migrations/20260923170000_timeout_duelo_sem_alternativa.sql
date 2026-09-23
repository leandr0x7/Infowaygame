-- Timeout não pode mandar a 1ª alternativa (muitas vezes a certa) nem
-- pontuar como acerto. Flag timeout:true = erro, alternativa_id nula.
-- Mesma falha em Duelo, Competição e sala custom.

CREATE OR REPLACE FUNCTION public.responder_duelo(
  p_sala_id UUID,
  p_ordem INTEGER,
  p_alternativa_id UUID,
  p_tempo_ms INTEGER,
  p_resposta_json JSONB DEFAULT NULL
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
  v_uid UUID := auth.uid();
  v_sala public.duelo_salas%ROWTYPE;
  v_dq public.duelo_questoes%ROWTYPE;
  v_estado public.duelo_participante_estado%ROWTYPE;
  v_correta BOOLEAN;
  v_pontos INTEGER;
  v_max_ms INTEGER;
  v_tempo_servidor INTEGER;
  v_timeout BOOLEAN;
  v_sem_resposta BOOLEAN;
BEGIN
  IF v_uid IS NULL THEN RAISE EXCEPTION 'Não autenticado'; END IF;

  SELECT * INTO v_sala
  FROM public.duelo_salas
  WHERE id = p_sala_id
  FOR UPDATE;

  IF NOT FOUND THEN RAISE EXCEPTION 'Duelo não encontrado'; END IF;
  IF v_uid NOT IN (v_sala.desafiante_id, v_sala.desafiado_id) THEN
    RAISE EXCEPTION 'Acesso negado';
  END IF;
  IF v_sala.status <> 'ativo' THEN
    RAISE EXCEPTION 'Duelo não está ativo';
  END IF;

  SELECT * INTO v_dq
  FROM public.duelo_questoes
  WHERE sala_id = p_sala_id AND ordem = p_ordem;
  IF NOT FOUND THEN RAISE EXCEPTION 'Questão inválida'; END IF;

  SELECT * INTO v_estado
  FROM public.duelo_participante_estado
  WHERE sala_id = p_sala_id AND profile_id = v_uid
  FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'Estado do duelo não encontrado'; END IF;

  IF p_ordem <> v_estado.proxima_ordem THEN
    IF EXISTS (
      SELECT 1 FROM public.duelo_respostas
      WHERE sala_id = p_sala_id
        AND profile_id = v_uid
        AND ordem = p_ordem
    ) THEN
      RAISE EXCEPTION 'Questão já respondida';
    END IF;
    RAISE EXCEPTION 'Questão fora de sequência';
  END IF;

  v_max_ms := v_dq.tempo_max_seg * 1000;
  v_tempo_servidor := greatest(
    0,
    floor(extract(epoch FROM (
      clock_timestamp() - v_estado.questao_iniciada_em
    )) * 1000)::INTEGER
  );
  v_tempo_servidor := least(v_tempo_servidor, v_max_ms + 2000);

  v_sem_resposta :=
    p_alternativa_id IS NULL
    AND (
      p_resposta_json IS NULL
      OR (p_resposta_json - 'timeout') = '{}'::JSONB
    );
  v_timeout :=
    coalesce(p_resposta_json->>'timeout', 'false') = 'true'
    OR v_sem_resposta
    OR v_tempo_servidor >= v_max_ms + 2000;

  IF v_timeout THEN
    v_correta := false;
    p_alternativa_id := NULL;
  ELSE
    v_correta := public.questao_resposta_correta(
      v_dq.questao_id,
      p_alternativa_id,
      p_resposta_json - 'timeout'
    );
  END IF;

  v_pontos := public.arena_calc_pontos_duelo(
    v_dq.dificuldade,
    least(v_tempo_servidor, v_max_ms),
    v_correta,
    v_dq.tempo_max_seg
  );

  INSERT INTO public.duelo_respostas (
    sala_id,
    profile_id,
    ordem,
    alternativa_id,
    correta,
    tempo_ms,
    pontos
  )
  VALUES (
    p_sala_id,
    v_uid,
    p_ordem,
    p_alternativa_id,
    v_correta,
    least(v_tempo_servidor, v_max_ms),
    v_pontos
  );

  UPDATE public.duelo_participante_estado
  SET
    proxima_ordem = least(9, p_ordem + 1),
    questao_iniciada_em = clock_timestamp() + interval '1600 milliseconds',
    updated_at = clock_timestamp()
  WHERE sala_id = p_sala_id AND profile_id = v_uid;

  IF v_uid = v_sala.desafiante_id THEN
    UPDATE public.duelo_salas
    SET pontos_desafiante = pontos_desafiante + v_pontos
    WHERE id = p_sala_id;
  ELSE
    UPDATE public.duelo_salas
    SET pontos_desafiado = pontos_desafiado + v_pontos
    WHERE id = p_sala_id;
  END IF;

  RETURN jsonb_build_object(
    'correta', v_correta,
    'pontos', v_pontos,
    'tempo_ms', least(v_tempo_servidor, v_max_ms),
    'timeout', v_timeout,
    'explicacao', (
      SELECT explicacao
      FROM public.questoes
      WHERE id = v_dq.questao_id
    ),
    'resposta_correta', public.arena_texto_resposta_correta(v_dq.questao_id)
  );
END;
$$;

CREATE OR REPLACE FUNCTION public.responder_arena_competitiva(
  p_partida_id UUID,
  p_ordem INTEGER,
  p_alternativa_id UUID,
  p_tempo_ms INTEGER,
  p_resposta_json JSONB DEFAULT NULL
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
  v_uid UUID := auth.uid();
  v_partida public.arena_partidas%ROWTYPE;
  v_qp public.arena_questoes_partida%ROWTYPE;
  v_estado public.arena_partida_estado%ROWTYPE;
  v_correta BOOLEAN;
  v_pontos INTEGER;
  v_max_ms INTEGER;
  v_tempo_servidor INTEGER;
  v_timeout BOOLEAN;
  v_sem_resposta BOOLEAN;
BEGIN
  IF v_uid IS NULL THEN RAISE EXCEPTION 'Não autenticado'; END IF;

  SELECT * INTO v_partida
  FROM public.arena_partidas
  WHERE id = p_partida_id AND profile_id = v_uid
  FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'Partida não encontrada'; END IF;
  IF v_partida.finalizada_em IS NOT NULL THEN
    RAISE EXCEPTION 'Partida já finalizada';
  END IF;
  IF v_partida.modo <> 'competitivo' THEN
    RAISE EXCEPTION 'Partida não é competitiva';
  END IF;

  SELECT * INTO v_qp
  FROM public.arena_questoes_partida
  WHERE partida_id = p_partida_id AND ordem = p_ordem;
  IF NOT FOUND THEN RAISE EXCEPTION 'Questão inválida'; END IF;

  SELECT * INTO v_estado
  FROM public.arena_partida_estado
  WHERE partida_id = p_partida_id
  FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'Estado da partida não encontrado'; END IF;

  IF p_ordem <> v_estado.proxima_ordem THEN
    IF EXISTS (
      SELECT 1
      FROM public.arena_respostas_partida
      WHERE partida_id = p_partida_id AND ordem = p_ordem
    ) THEN
      RAISE EXCEPTION 'Questão já respondida';
    END IF;
    RAISE EXCEPTION 'Questão fora de sequência';
  END IF;

  v_max_ms := v_qp.tempo_max_seg * 1000;
  v_tempo_servidor := greatest(
    0,
    floor(extract(epoch FROM (
      clock_timestamp() - v_estado.questao_iniciada_em
    )) * 1000)::INTEGER
  );
  v_tempo_servidor := least(v_tempo_servidor, v_max_ms + 2000);

  v_sem_resposta :=
    p_alternativa_id IS NULL
    AND (
      p_resposta_json IS NULL
      OR (p_resposta_json - 'timeout') = '{}'::JSONB
    );
  v_timeout :=
    coalesce(p_resposta_json->>'timeout', 'false') = 'true'
    OR v_sem_resposta
    OR v_tempo_servidor >= v_max_ms + 2000;

  IF v_timeout THEN
    v_correta := false;
    p_alternativa_id := NULL;
  ELSE
    v_correta := public.questao_resposta_correta(
      v_qp.questao_id,
      p_alternativa_id,
      p_resposta_json - 'timeout'
    );
  END IF;

  v_pontos := public.arena_calc_pontos(
    v_qp.dificuldade,
    least(v_tempo_servidor, v_max_ms),
    v_correta
  );

  INSERT INTO public.arena_respostas_partida (
    partida_id,
    questao_id,
    ordem,
    alternativa_id,
    correta,
    tempo_ms,
    pontos
  )
  VALUES (
    p_partida_id,
    v_qp.questao_id,
    p_ordem,
    p_alternativa_id,
    v_correta,
    least(v_tempo_servidor, v_max_ms),
    v_pontos
  );

  UPDATE public.arena_partida_estado
  SET
    proxima_ordem = least(9, p_ordem + 1),
    questao_iniciada_em = clock_timestamp() + interval '1600 milliseconds',
    updated_at = clock_timestamp()
  WHERE partida_id = p_partida_id;

  RETURN jsonb_build_object(
    'correta', v_correta,
    'pontos', v_pontos,
    'tempo_ms', least(v_tempo_servidor, v_max_ms),
    'timeout', v_timeout,
    'explicacao', (
      SELECT explicacao
      FROM public.questoes
      WHERE id = v_qp.questao_id
    ),
    'resposta_correta', public.arena_texto_resposta_correta(v_qp.questao_id)
  );
END;
$$;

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
    p_alternativa_id := NULL;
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

REVOKE ALL ON FUNCTION public.responder_duelo(UUID, INTEGER, UUID, INTEGER, JSONB)
  FROM PUBLIC;
REVOKE ALL ON FUNCTION public.responder_arena_competitiva(UUID, INTEGER, UUID, INTEGER, JSONB)
  FROM PUBLIC;
REVOKE ALL ON FUNCTION public.responder_sala_custom(UUID, INT, UUID, INT, JSONB)
  FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.responder_duelo(UUID, INTEGER, UUID, INTEGER, JSONB)
  TO authenticated;
GRANT EXECUTE ON FUNCTION public.responder_arena_competitiva(UUID, INTEGER, UUID, INTEGER, JSONB)
  TO authenticated;
GRANT EXECUTE ON FUNCTION public.responder_sala_custom(UUID, INT, UUID, INT, JSONB)
  TO authenticated;
