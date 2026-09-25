-- Duelo: saída acidental pausa os dois relógios (como a Competição).
-- O oponente vê “esperando reconectar”. Ao voltar: countdown 3s e segue
-- de onde parou. Sair/Cancelar continua em abandonar_duelo.

ALTER TABLE public.duelo_participante_estado
  ADD COLUMN IF NOT EXISTS pausada_em TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS decorrido_ms INTEGER NOT NULL DEFAULT 0;

CREATE OR REPLACE FUNCTION public.duelo_tempo_decorrido_ms(
  p_estado public.duelo_participante_estado,
  p_max_ms INTEGER
)
RETURNS INTEGER
LANGUAGE plpgsql
STABLE
SET search_path TO 'public', 'pg_temp'
AS $$
DECLARE
  v_max INTEGER := greatest(1000, coalesce(p_max_ms, 35000));
  v_base INTEGER := greatest(0, coalesce(p_estado.decorrido_ms, 0));
  v_extra INTEGER := 0;
BEGIN
  IF p_estado.pausada_em IS NOT NULL THEN
    RETURN least(v_max, v_base);
  END IF;
  v_extra := greatest(
    0,
    floor(extract(epoch FROM (
      clock_timestamp() - p_estado.questao_iniciada_em
    )) * 1000)::INTEGER
  );
  RETURN least(v_max, v_base + v_extra);
END;
$$;

CREATE OR REPLACE FUNCTION public.duelo_max_ms_ordem(
  p_sala_id UUID,
  p_ordem INTEGER
)
RETURNS INTEGER
LANGUAGE sql
STABLE
SET search_path TO 'public', 'pg_temp'
AS $$
  SELECT coalesce(
    (
      SELECT dq.tempo_max_seg * 1000
      FROM public.duelo_questoes dq
      WHERE dq.sala_id = p_sala_id AND dq.ordem = p_ordem
    ),
    35000
  );
$$;

CREATE OR REPLACE FUNCTION public.duelo_json_questoes(p_sala_id UUID)
RETURNS JSONB
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path TO 'public', 'pg_temp'
AS $$
  SELECT coalesce(jsonb_agg(jsonb_build_object(
    'ordem', dq.ordem,
    'id', q.id,
    'enunciado', q.enunciado,
    'tipo', q.tipo,
    'explicacao', q.explicacao,
    'ilustracao', q.ilustracao,
    'imagem_url', q.imagem_url,
    'imagem_legenda', q.imagem_legenda,
    'dificuldade', dq.dificuldade,
    'tempo_max_seg', dq.tempo_max_seg,
    'alternativas', (
      SELECT coalesce(jsonb_agg(jsonb_build_object(
        'id', a.id,
        'texto', a.texto,
        'ordem', a.ordem
      ) ORDER BY a.ordem), '[]'::JSONB)
      FROM public.alternativas a
      WHERE a.questao_id = q.id
    )
  ) ORDER BY dq.ordem), '[]'::JSONB)
  FROM public.duelo_questoes dq
  JOIN public.questoes q ON q.id = dq.questao_id
  WHERE dq.sala_id = p_sala_id;
$$;

CREATE OR REPLACE FUNCTION public.pausar_duelo(p_sala_id UUID)
RETURNS JSONB
LANGUAGE plpgsql
VOLATILE
SECURITY DEFINER
SET search_path TO 'public', 'pg_temp'
AS $$
DECLARE
  v_uid UUID := auth.uid();
  v_sala public.duelo_salas%ROWTYPE;
  v_eu public.duelo_participante_estado%ROWTYPE;
  v_op public.duelo_participante_estado%ROWTYPE;
  v_op_id UUID;
  v_max INTEGER;
  v_dec INTEGER;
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
    RETURN jsonb_build_object('ok', true, 'status', v_sala.status);
  END IF;

  v_op_id := CASE
    WHEN v_uid = v_sala.desafiante_id THEN v_sala.desafiado_id
    ELSE v_sala.desafiante_id
  END;

  SELECT * INTO v_eu
  FROM public.duelo_participante_estado
  WHERE sala_id = p_sala_id AND profile_id = v_uid
  FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'Estado do duelo não encontrado'; END IF;

  SELECT * INTO v_op
  FROM public.duelo_participante_estado
  WHERE sala_id = p_sala_id AND profile_id = v_op_id
  FOR UPDATE;

  IF v_eu.proxima_ordem <= 8 AND v_eu.pausada_em IS NULL THEN
    v_max := public.duelo_max_ms_ordem(p_sala_id, v_eu.proxima_ordem);
    v_dec := public.duelo_tempo_decorrido_ms(v_eu, v_max);
    UPDATE public.duelo_participante_estado
    SET
      pausada_em = clock_timestamp(),
      decorrido_ms = v_dec,
      updated_at = clock_timestamp()
    WHERE sala_id = p_sala_id AND profile_id = v_uid;
  ELSIF v_eu.pausada_em IS NULL THEN
    UPDATE public.duelo_participante_estado
    SET
      pausada_em = clock_timestamp(),
      updated_at = clock_timestamp()
    WHERE sala_id = p_sala_id AND profile_id = v_uid;
  END IF;

  IF v_op.sala_id IS NOT NULL AND v_op.proxima_ordem <= 8 AND v_op.pausada_em IS NULL THEN
    v_max := public.duelo_max_ms_ordem(p_sala_id, v_op.proxima_ordem);
    v_dec := public.duelo_tempo_decorrido_ms(v_op, v_max);
    UPDATE public.duelo_participante_estado
    SET
      pausada_em = clock_timestamp(),
      decorrido_ms = v_dec,
      updated_at = clock_timestamp()
    WHERE sala_id = p_sala_id AND profile_id = v_op_id;
  END IF;

  RETURN jsonb_build_object('ok', true, 'pausado', true);
END;
$$;

CREATE OR REPLACE FUNCTION public.obter_duelo_conexao(p_sala_id UUID)
RETURNS JSONB
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path TO 'public', 'pg_temp'
AS $$
DECLARE
  v_uid UUID := auth.uid();
  v_sala public.duelo_salas%ROWTYPE;
  v_eu public.duelo_participante_estado%ROWTYPE;
  v_op public.duelo_participante_estado%ROWTYPE;
  v_op_id UUID;
BEGIN
  IF v_uid IS NULL THEN RAISE EXCEPTION 'Não autenticado'; END IF;

  SELECT * INTO v_sala FROM public.duelo_salas WHERE id = p_sala_id;
  IF NOT FOUND THEN RAISE EXCEPTION 'Duelo não encontrado'; END IF;
  IF v_uid NOT IN (v_sala.desafiante_id, v_sala.desafiado_id) THEN
    RAISE EXCEPTION 'Acesso negado';
  END IF;

  v_op_id := CASE
    WHEN v_uid = v_sala.desafiante_id THEN v_sala.desafiado_id
    ELSE v_sala.desafiante_id
  END;

  SELECT * INTO v_eu
  FROM public.duelo_participante_estado
  WHERE sala_id = p_sala_id AND profile_id = v_uid;
  SELECT * INTO v_op
  FROM public.duelo_participante_estado
  WHERE sala_id = p_sala_id AND profile_id = v_op_id;

  RETURN jsonb_build_object(
    'sala_id', p_sala_id,
    'status', v_sala.status,
    'eu_pausado', v_eu.pausada_em IS NOT NULL,
    'oponente_pausado', v_op.pausada_em IS NOT NULL,
    'eu_pronto', CASE
      WHEN v_uid = v_sala.desafiante_id THEN v_sala.desafiante_pronto
      ELSE v_sala.desafiado_pronto
    END,
    'oponente_pronto', CASE
      WHEN v_uid = v_sala.desafiante_id THEN v_sala.desafiado_pronto
      ELSE v_sala.desafiante_pronto
    END,
    'proxima_ordem', v_eu.proxima_ordem,
    'decorrido_ms', coalesce(v_eu.decorrido_ms, 0)
  );
END;
$$;

CREATE OR REPLACE FUNCTION public.obter_duelo_pendente()
RETURNS JSONB
LANGUAGE plpgsql
VOLATILE
SECURITY DEFINER
SET search_path TO 'public', 'pg_temp'
AS $$
DECLARE
  v_uid UUID := auth.uid();
  v_sala public.duelo_salas%ROWTYPE;
  v_eu public.duelo_participante_estado%ROWTYPE;
  v_op public.duelo_participante_estado%ROWTYPE;
  v_op_id UUID;
  v_op_nome TEXT;
BEGIN
  IF v_uid IS NULL THEN RAISE EXCEPTION 'Não autenticado'; END IF;

  PERFORM public.duelo_encerrar_salas_stale(v_uid, NULL);

  SELECT * INTO v_sala
  FROM public.duelo_salas
  WHERE status = 'ativo'
    AND v_uid IN (desafiante_id, desafiado_id)
  ORDER BY created_at DESC
  LIMIT 1;
  IF NOT FOUND THEN
    RETURN NULL;
  END IF;

  v_op_id := CASE
    WHEN v_uid = v_sala.desafiante_id THEN v_sala.desafiado_id
    ELSE v_sala.desafiante_id
  END;

  SELECT * INTO v_eu
  FROM public.duelo_participante_estado
  WHERE sala_id = v_sala.id AND profile_id = v_uid;
  SELECT * INTO v_op
  FROM public.duelo_participante_estado
  WHERE sala_id = v_sala.id AND profile_id = v_op_id;

  SELECT coalesce(nullif(trim(p.display_name), ''), p.username, 'Oponente')
  INTO v_op_nome
  FROM public.profiles p
  WHERE p.id = v_op_id;

  RETURN jsonb_build_object(
    'sala_id', v_sala.id,
    'trilha_slug', v_sala.trilha_slug,
    'desafiante_id', v_sala.desafiante_id,
    'desafiado_id', v_sala.desafiado_id,
    'oponente_id', v_op_id,
    'oponente_nome', coalesce(v_op_nome, 'Oponente'),
    'aposta_pa', coalesce(v_sala.aposta_pa, 0),
    'eu_pronto', CASE
      WHEN v_uid = v_sala.desafiante_id THEN v_sala.desafiante_pronto
      ELSE v_sala.desafiado_pronto
    END,
    'oponente_pronto', CASE
      WHEN v_uid = v_sala.desafiante_id THEN v_sala.desafiado_pronto
      ELSE v_sala.desafiante_pronto
    END,
    'oponente_pausado', v_op.pausada_em IS NOT NULL,
    'proxima_ordem', coalesce(v_eu.proxima_ordem, 1),
    'meus_pontos', CASE
      WHEN v_uid = v_sala.desafiante_id THEN v_sala.pontos_desafiante
      ELSE v_sala.pontos_desafiado
    END
  );
END;
$$;

CREATE OR REPLACE FUNCTION public.retomar_duelo(p_sala_id UUID)
RETURNS JSONB
LANGUAGE plpgsql
VOLATILE
SECURITY DEFINER
SET search_path TO 'public', 'pg_temp'
AS $$
DECLARE
  v_uid UUID := auth.uid();
  v_sala public.duelo_salas%ROWTYPE;
  v_eu public.duelo_participante_estado%ROWTYPE;
  v_op public.duelo_participante_estado%ROWTYPE;
  v_op_id UUID;
  v_op_nome TEXT;
  v_acertos INTEGER;
  v_total INTEGER;
  v_countdown INTERVAL := interval '3200 milliseconds';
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

  v_op_id := CASE
    WHEN v_uid = v_sala.desafiante_id THEN v_sala.desafiado_id
    ELSE v_sala.desafiante_id
  END;

  SELECT * INTO v_eu
  FROM public.duelo_participante_estado
  WHERE sala_id = p_sala_id AND profile_id = v_uid
  FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'Estado do duelo não encontrado'; END IF;

  SELECT * INTO v_op
  FROM public.duelo_participante_estado
  WHERE sala_id = p_sala_id AND profile_id = v_op_id
  FOR UPDATE;

  IF v_eu.proxima_ordem <= 8 THEN
    UPDATE public.duelo_participante_estado
    SET
      pausada_em = NULL,
      questao_iniciada_em = clock_timestamp() + v_countdown,
      updated_at = clock_timestamp()
    WHERE sala_id = p_sala_id AND profile_id = v_uid;
  ELSE
    UPDATE public.duelo_participante_estado
    SET
      pausada_em = NULL,
      updated_at = clock_timestamp()
    WHERE sala_id = p_sala_id AND profile_id = v_uid;
  END IF;

  IF v_op.proxima_ordem <= 8 THEN
    UPDATE public.duelo_participante_estado
    SET
      pausada_em = NULL,
      questao_iniciada_em = clock_timestamp() + v_countdown,
      updated_at = clock_timestamp()
    WHERE sala_id = p_sala_id AND profile_id = v_op_id;
  ELSE
    UPDATE public.duelo_participante_estado
    SET
      pausada_em = NULL,
      updated_at = clock_timestamp()
    WHERE sala_id = p_sala_id AND profile_id = v_op_id;
  END IF;

  SELECT * INTO v_eu
  FROM public.duelo_participante_estado
  WHERE sala_id = p_sala_id AND profile_id = v_uid;

  SELECT count(*) FILTER (WHERE correta), count(*)
  INTO v_acertos, v_total
  FROM public.duelo_respostas
  WHERE sala_id = p_sala_id AND profile_id = v_uid;

  SELECT coalesce(nullif(trim(p.display_name), ''), p.username, 'Oponente')
  INTO v_op_nome
  FROM public.profiles p
  WHERE p.id = v_op_id;

  RETURN jsonb_build_object(
    'sala_id', v_sala.id,
    'status', v_sala.status,
    'trilha_slug', v_sala.trilha_slug,
    'desafiante_id', v_sala.desafiante_id,
    'desafiado_id', v_sala.desafiado_id,
    'oponente_id', v_op_id,
    'oponente_nome', coalesce(v_op_nome, 'Oponente'),
    'aposta_pa', coalesce(v_sala.aposta_pa, 0),
    'questoes', public.duelo_json_questoes(p_sala_id),
    'proxima_ordem', v_eu.proxima_ordem,
    'decorrido_ms', coalesce(v_eu.decorrido_ms, 0),
    'pontos_rodada', CASE
      WHEN v_uid = v_sala.desafiante_id THEN v_sala.pontos_desafiante
      ELSE v_sala.pontos_desafiado
    END,
    'acertos', coalesce(v_acertos, 0),
    'total', coalesce(v_total, 0),
    'eu_pronto', CASE
      WHEN v_uid = v_sala.desafiante_id THEN v_sala.desafiante_pronto
      ELSE v_sala.desafiado_pronto
    END,
    'oponente_pronto', CASE
      WHEN v_uid = v_sala.desafiante_id THEN v_sala.desafiado_pronto
      ELSE v_sala.desafiante_pronto
    END,
    'countdown', v_eu.proxima_ordem <= 8
  );
END;
$$;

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
  v_op public.duelo_participante_estado%ROWTYPE;
  v_op_id UUID;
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

  v_op_id := CASE
    WHEN v_uid = v_sala.desafiante_id THEN v_sala.desafiado_id
    ELSE v_sala.desafiante_id
  END;

  SELECT * INTO v_dq
  FROM public.duelo_questoes
  WHERE sala_id = p_sala_id AND ordem = p_ordem;
  IF NOT FOUND THEN RAISE EXCEPTION 'Questão inválida'; END IF;

  SELECT * INTO v_estado
  FROM public.duelo_participante_estado
  WHERE sala_id = p_sala_id AND profile_id = v_uid
  FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'Estado do duelo não encontrado'; END IF;

  SELECT * INTO v_op
  FROM public.duelo_participante_estado
  WHERE sala_id = p_sala_id AND profile_id = v_op_id
  FOR UPDATE;

  IF v_estado.pausada_em IS NOT NULL THEN
    RAISE EXCEPTION 'Duelo pausado. Reconecte para continuar.';
  END IF;
  IF v_op.pausada_em IS NOT NULL THEN
    RAISE EXCEPTION 'Aguardando oponente reconectar';
  END IF;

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
  v_tempo_servidor := public.duelo_tempo_decorrido_ms(v_estado, v_max_ms + 2000);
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
    decorrido_ms = 0,
    pausada_em = NULL,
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

REVOKE ALL ON FUNCTION public.duelo_json_questoes(UUID) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.pausar_duelo(UUID) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.obter_duelo_conexao(UUID) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.obter_duelo_pendente() FROM PUBLIC;
REVOKE ALL ON FUNCTION public.retomar_duelo(UUID) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.responder_duelo(UUID, INTEGER, UUID, INTEGER, JSONB)
  FROM PUBLIC;

GRANT EXECUTE ON FUNCTION public.pausar_duelo(UUID) TO authenticated;
GRANT EXECUTE ON FUNCTION public.obter_duelo_conexao(UUID) TO authenticated;
GRANT EXECUTE ON FUNCTION public.obter_duelo_pendente() TO authenticated;
GRANT EXECUTE ON FUNCTION public.retomar_duelo(UUID) TO authenticated;
GRANT EXECUTE ON FUNCTION public.responder_duelo(UUID, INTEGER, UUID, INTEGER, JSONB)
  TO authenticated;

-- Congela relógios das salas ativas (quem saiu sem querer não toma timeout).
UPDATE public.duelo_participante_estado e
SET
  pausada_em = coalesce(e.pausada_em, clock_timestamp()),
  decorrido_ms = CASE
    WHEN e.pausada_em IS NOT NULL THEN e.decorrido_ms
    WHEN e.proxima_ordem > 8 THEN e.decorrido_ms
    ELSE 0
  END,
  updated_at = clock_timestamp()
FROM public.duelo_salas s
WHERE e.sala_id = s.id
  AND s.status = 'ativo'
  AND e.pausada_em IS NULL;

-- Salas zumbi com mais de 20 min: cancela sem penalidade (libera novo duelo).
SELECT public.duelo_encerrar_salas_stale();
