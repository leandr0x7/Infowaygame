-- Competição: refresh / troca de aba pausa o cronômetro.
-- Clique em Sair/Cancelar continua em abandonar_arena_competitiva (−25 PA).

ALTER TABLE public.arena_partida_estado
  ADD COLUMN IF NOT EXISTS pausada_em TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS decorrido_ms INTEGER NOT NULL DEFAULT 0;

CREATE OR REPLACE FUNCTION public.pausar_arena_competitiva(p_partida_id UUID)
RETURNS JSONB
LANGUAGE plpgsql
VOLATILE
SECURITY DEFINER
SET search_path TO 'public', 'pg_temp'
AS $$
DECLARE
  v_uid UUID := auth.uid();
  v_estado public.arena_partida_estado%ROWTYPE;
  v_max_ms INTEGER;
  v_decorrido INTEGER;
BEGIN
  IF v_uid IS NULL THEN RAISE EXCEPTION 'Não autenticado'; END IF;

  IF NOT EXISTS (
    SELECT 1 FROM public.arena_partidas
    WHERE id = p_partida_id
      AND profile_id = v_uid
      AND finalizada_em IS NULL
      AND modo = 'competitivo'
  ) THEN
    RAISE EXCEPTION 'Partida não encontrada';
  END IF;

  SELECT * INTO v_estado
  FROM public.arena_partida_estado
  WHERE partida_id = p_partida_id
  FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'Estado da partida não encontrado'; END IF;

  SELECT coalesce(aq.tempo_max_seg, 35) * 1000
  INTO v_max_ms
  FROM public.arena_questoes_partida aq
  WHERE aq.partida_id = p_partida_id
    AND aq.ordem = v_estado.proxima_ordem;
  IF v_max_ms IS NULL THEN
    v_max_ms := 35000;
  END IF;

  IF v_estado.pausada_em IS NOT NULL THEN
    RETURN jsonb_build_object(
      'ok', true,
      'ja_pausada', true,
      'decorrido_ms', least(coalesce(v_estado.decorrido_ms, 0), v_max_ms)
    );
  END IF;

  v_decorrido := greatest(
    0,
    floor(extract(epoch FROM (
      clock_timestamp() - v_estado.questao_iniciada_em
    )) * 1000)::INTEGER
  );
  v_decorrido := least(v_decorrido, v_max_ms);

  UPDATE public.arena_partida_estado
  SET
    pausada_em = clock_timestamp(),
    decorrido_ms = v_decorrido,
    updated_at = clock_timestamp()
  WHERE partida_id = p_partida_id;

  RETURN jsonb_build_object(
    'ok', true,
    'ja_pausada', false,
    'decorrido_ms', v_decorrido
  );
END;
$$;

CREATE OR REPLACE FUNCTION public.retomar_relogio_arena_competitiva(p_partida_id UUID)
RETURNS JSONB
LANGUAGE plpgsql
VOLATILE
SECURITY DEFINER
SET search_path TO 'public', 'pg_temp'
AS $$
DECLARE
  v_uid UUID := auth.uid();
  v_estado public.arena_partida_estado%ROWTYPE;
  v_max_ms INTEGER;
  v_decorrido INTEGER;
BEGIN
  IF v_uid IS NULL THEN RAISE EXCEPTION 'Não autenticado'; END IF;

  IF NOT EXISTS (
    SELECT 1 FROM public.arena_partidas
    WHERE id = p_partida_id
      AND profile_id = v_uid
      AND finalizada_em IS NULL
      AND modo = 'competitivo'
  ) THEN
    RAISE EXCEPTION 'Partida não encontrada';
  END IF;

  SELECT * INTO v_estado
  FROM public.arena_partida_estado
  WHERE partida_id = p_partida_id
  FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'Estado da partida não encontrado'; END IF;

  SELECT coalesce(aq.tempo_max_seg, 35) * 1000
  INTO v_max_ms
  FROM public.arena_questoes_partida aq
  WHERE aq.partida_id = p_partida_id
    AND aq.ordem = v_estado.proxima_ordem;
  IF v_max_ms IS NULL THEN
    v_max_ms := 35000;
  END IF;

  IF v_estado.pausada_em IS NOT NULL THEN
    v_decorrido := least(greatest(0, coalesce(v_estado.decorrido_ms, 0)), v_max_ms);
    UPDATE public.arena_partida_estado
    SET
      questao_iniciada_em = clock_timestamp() - (v_decorrido * interval '1 millisecond'),
      pausada_em = NULL,
      decorrido_ms = v_decorrido,
      updated_at = clock_timestamp()
    WHERE partida_id = p_partida_id;
  ELSE
    v_decorrido := greatest(
      0,
      floor(extract(epoch FROM (
        clock_timestamp() - v_estado.questao_iniciada_em
      )) * 1000)::INTEGER
    );
    v_decorrido := least(v_decorrido, v_max_ms);
  END IF;

  RETURN jsonb_build_object(
    'decorrido_ms', v_decorrido,
    'restante_seg', greatest(0, ceil((v_max_ms - v_decorrido) / 1000.0)::INTEGER),
    'tempo_max_seg', (v_max_ms / 1000)
  );
END;
$$;

CREATE OR REPLACE FUNCTION public.retomar_arena_competitiva(p_partida_id UUID)
RETURNS JSONB
LANGUAGE plpgsql
VOLATILE
SECURITY DEFINER
SET search_path TO 'public', 'pg_temp'
AS $$
DECLARE
  v_uid UUID := auth.uid();
  v_partida public.arena_partidas%ROWTYPE;
  v_estado public.arena_partida_estado%ROWTYPE;
  v_questoes JSONB;
  v_pontos INTEGER;
  v_acertos INTEGER;
  v_restantes INT;
  v_max_ms INTEGER;
  v_decorrido INTEGER;
BEGIN
  IF v_uid IS NULL THEN RAISE EXCEPTION 'Não autenticado'; END IF;

  SELECT * INTO v_partida
  FROM public.arena_partidas
  WHERE id = p_partida_id
    AND profile_id = v_uid
    AND finalizada_em IS NULL
    AND modo = 'competitivo';
  IF NOT FOUND THEN RAISE EXCEPTION 'Partida não encontrada'; END IF;

  SELECT
    coalesce(sum(r.pontos), 0)::INTEGER,
    count(*) FILTER (WHERE r.correta)::INTEGER
  INTO v_pontos, v_acertos
  FROM public.arena_respostas_partida r
  WHERE r.partida_id = p_partida_id;

  SELECT count(*)::int INTO v_restantes
  FROM public.arena_questoes_partida aq
  WHERE aq.partida_id = p_partida_id
    AND NOT EXISTS (
      SELECT 1 FROM public.arena_respostas_partida r
      WHERE r.partida_id = aq.partida_id AND r.ordem = aq.ordem
    );

  IF v_restantes = 0 THEN
    RETURN public.finalizar_arena_competitiva(p_partida_id);
  END IF;

  SELECT * INTO v_estado
  FROM public.arena_partida_estado
  WHERE partida_id = p_partida_id
  FOR UPDATE;

  SELECT coalesce(aq.tempo_max_seg, 35) * 1000
  INTO v_max_ms
  FROM public.arena_questoes_partida aq
  WHERE aq.partida_id = p_partida_id
    AND aq.ordem = coalesce(v_estado.proxima_ordem, 1);
  IF v_max_ms IS NULL THEN
    v_max_ms := 35000;
  END IF;

  -- Sem registro de pausa (refresh sem pagehide): o tempo fora da tela
  -- não conta. Relógio recomeça aqui para o app antigo não ficar
  -- congelado (responder usaria decorrido 0 e nunca daria timeout).
  IF v_estado.pausada_em IS NOT NULL THEN
    v_decorrido := least(greatest(0, coalesce(v_estado.decorrido_ms, 0)), v_max_ms);
  ELSE
    v_decorrido := 0;
  END IF;

  IF v_estado.partida_id IS NOT NULL THEN
    UPDATE public.arena_partida_estado
    SET
      questao_iniciada_em = clock_timestamp() - (v_decorrido * interval '1 millisecond'),
      pausada_em = NULL,
      decorrido_ms = v_decorrido,
      updated_at = clock_timestamp()
    WHERE partida_id = p_partida_id;
  END IF;

  SELECT coalesce(jsonb_agg(jsonb_build_object(
    'ordem', aq.ordem,
    'id', q.id,
    'enunciado', q.enunciado,
    'tipo', q.tipo,
    'explicacao', q.explicacao,
    'ilustracao', q.ilustracao,
    'imagem_url', q.imagem_url,
    'imagem_legenda', q.imagem_legenda,
    'dificuldade', aq.dificuldade,
    'tempo_max_seg', aq.tempo_max_seg,
    'alternativas', (
      SELECT coalesce(jsonb_agg(jsonb_build_object(
        'id', a.id,
        'texto', a.texto,
        'ordem', a.ordem
      ) ORDER BY a.ordem), '[]'::JSONB)
      FROM public.alternativas a
      WHERE a.questao_id = q.id
    )
  ) ORDER BY aq.ordem), '[]'::JSONB)
  INTO v_questoes
  FROM public.arena_questoes_partida aq
  JOIN public.questoes q ON q.id = aq.questao_id
  WHERE aq.partida_id = p_partida_id
    AND NOT EXISTS (
      SELECT 1
      FROM public.arena_respostas_partida r
      WHERE r.partida_id = aq.partida_id
        AND r.ordem = aq.ordem
    );

  RETURN jsonb_build_object(
    'partida_id', v_partida.id,
    'questoes', v_questoes,
    'pontos_rodada', coalesce(v_pontos, 0),
    'acertos', coalesce(v_acertos, 0),
    'retomada', true,
    'decorrido_ms', v_decorrido,
    'restante_seg', greatest(0, ceil((v_max_ms - v_decorrido) / 1000.0)::INTEGER)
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

  IF v_estado.pausada_em IS NOT NULL THEN
    v_tempo_servidor := least(
      greatest(0, coalesce(v_estado.decorrido_ms, 0)),
      v_max_ms + 2000
    );
  ELSE
    v_tempo_servidor := greatest(
      0,
      floor(extract(epoch FROM (
        clock_timestamp() - v_estado.questao_iniciada_em
      )) * 1000)::INTEGER
    );
    v_tempo_servidor := least(v_tempo_servidor, v_max_ms + 2000);
  END IF;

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
    pausada_em = NULL,
    decorrido_ms = 0,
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

REVOKE ALL ON FUNCTION public.pausar_arena_competitiva(UUID) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.retomar_relogio_arena_competitiva(UUID) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.pausar_arena_competitiva(UUID) TO authenticated;
GRANT EXECUTE ON FUNCTION public.retomar_relogio_arena_competitiva(UUID) TO authenticated;
GRANT EXECUTE ON FUNCTION public.retomar_arena_competitiva(UUID) TO authenticated;
GRANT EXECUTE ON FUNCTION public.responder_arena_competitiva(UUID, INTEGER, UUID, INTEGER, JSONB) TO authenticated;
