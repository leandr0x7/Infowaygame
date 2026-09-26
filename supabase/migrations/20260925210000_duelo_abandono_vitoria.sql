-- Sair do duelo = vitória de quem ficou. Quem responde no meio não toma
-- «Erro ao registrar resposta»: a sala encerrada devolve o resultado.

ALTER TABLE public.duelo_salas
  ADD COLUMN IF NOT EXISTS abandonou_id UUID;

CREATE OR REPLACE FUNCTION public.abandonar_duelo(p_sala_id UUID)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public', 'pg_temp'
AS $$
DECLARE
  v_uid UUID := auth.uid();
  v_sala public.duelo_salas%ROWTYPE;
  v_vencedor UUID;
  v_meus_pontos INTEGER;
  v_oponente_pontos INTEGER;
  v_acertos INTEGER;
  v_total INTEGER;
  v_aposta INTEGER := 0;
  v_primeira BOOLEAN := false;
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

  IF v_uid = v_sala.desafiante_id THEN
    v_meus_pontos := v_sala.pontos_desafiante;
    v_oponente_pontos := v_sala.pontos_desafiado;
  ELSE
    v_meus_pontos := v_sala.pontos_desafiado;
    v_oponente_pontos := v_sala.pontos_desafiante;
  END IF;

  SELECT count(*) FILTER (WHERE correta), count(*)
  INTO v_acertos, v_total
  FROM public.duelo_respostas
  WHERE sala_id = p_sala_id AND profile_id = v_uid;

  IF v_sala.status IN ('finalizado', 'cancelado') THEN
    RETURN jsonb_build_object(
      'ja_finalizado', true,
      'abandonou', true,
      'vencedor_id', v_sala.vencedor_id,
      'sou_vencedor', v_sala.vencedor_id = v_uid
    );
  END IF;

  v_vencedor := CASE
    WHEN v_uid = v_sala.desafiante_id THEN v_sala.desafiado_id
    ELSE v_sala.desafiante_id
  END;
  v_aposta := greatest(0, coalesce(v_sala.aposta_pa, 0));

  UPDATE public.duelo_salas
  SET
    status = 'finalizado',
    finalizada_em = clock_timestamp(),
    vencedor_id = v_vencedor,
    abandonou_id = v_uid,
    desafiante_pronto = true,
    desafiado_pronto = true
  WHERE id = p_sala_id;

  IF v_aposta > 0 THEN
    PERFORM public.duelo_liquidar_aposta(p_sala_id, v_vencedor);
  END IF;

  INSERT INTO public.duelo_finalizacoes_participante (sala_id, profile_id)
  VALUES (p_sala_id, v_vencedor)
  ON CONFLICT (sala_id, profile_id) DO NOTHING
  RETURNING true INTO v_primeira;

  IF coalesce(v_primeira, false) THEN
    UPDATE public.duelo_finalizacoes_participante
    SET ofensiva_contou = public.atualizar_streak(v_vencedor)
    WHERE sala_id = p_sala_id AND profile_id = v_vencedor;
  END IF;

  PERFORM public.clan_registrar_vitoria_duelo(p_sala_id);

  RETURN jsonb_build_object(
    'cancelado', false,
    'abandonou', true,
    'vencedor_id', v_vencedor,
    'sou_vencedor', false,
    'meus_pontos', v_meus_pontos,
    'oponente_pontos', v_oponente_pontos,
    'acertos', v_acertos,
    'total', v_total
  );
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
    'encerrado', v_sala.status <> 'ativo',
    'vencedor_id', v_sala.vencedor_id,
    'abandonou_id', v_sala.abandonou_id,
    'oponente_abandonou', v_sala.abandonou_id IS NOT NULL
      AND v_sala.abandonou_id <> v_uid,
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

CREATE OR REPLACE FUNCTION public.finalizar_duelo(p_sala_id UUID)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public', 'pg_temp'
AS $$
DECLARE
  v_uid UUID := auth.uid();
  v_sala public.duelo_salas%ROWTYPE;
  v_meus_pontos INTEGER;
  v_oponente_pontos INTEGER;
  v_acertos INTEGER;
  v_total INTEGER;
  v_total_questoes INTEGER;
  v_vencedor UUID;
  v_ofensiva_contou BOOLEAN := false;
  v_primeira_finalizacao BOOLEAN := false;
  v_clan JSONB;
  v_aposta INT := 0;
  v_aposta_delta INT := 0;
  v_op_abandonou BOOLEAN := false;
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

  v_aposta := greatest(0, coalesce(v_sala.aposta_pa, 0));
  v_op_abandonou := v_sala.abandonou_id IS NOT NULL AND v_sala.abandonou_id <> v_uid;

  SELECT count(*) INTO v_total_questoes
  FROM public.duelo_questoes
  WHERE sala_id = p_sala_id;

  SELECT count(*) FILTER (WHERE correta), count(*)
  INTO v_acertos, v_total
  FROM public.duelo_respostas
  WHERE sala_id = p_sala_id AND profile_id = v_uid;

  IF v_uid = v_sala.desafiante_id THEN
    v_meus_pontos := v_sala.pontos_desafiante;
    v_oponente_pontos := v_sala.pontos_desafiado;
  ELSE
    v_meus_pontos := v_sala.pontos_desafiado;
    v_oponente_pontos := v_sala.pontos_desafiante;
  END IF;

  IF v_sala.status = 'cancelado' THEN
    RETURN jsonb_build_object(
      'cancelado', true,
      'aguardando', false,
      'vencedor_id', v_sala.vencedor_id,
      'empate', v_sala.vencedor_id IS NULL,
      'meus_pontos', v_meus_pontos,
      'oponente_pontos', v_oponente_pontos,
      'acertos', v_acertos,
      'total', coalesce(nullif(v_total, 0), v_total_questoes),
      'sou_vencedor', v_sala.vencedor_id = v_uid,
      'oponente_abandonou', v_op_abandonou,
      'ofensiva_contou', false,
      'aposta_pa', v_aposta,
      'aposta_delta', 0
    );
  END IF;

  IF v_sala.status = 'finalizado' THEN
    SELECT ofensiva_contou INTO v_ofensiva_contou
    FROM public.duelo_finalizacoes_participante
    WHERE sala_id = p_sala_id AND profile_id = v_uid;

    IF v_aposta > 0 AND coalesce(v_sala.aposta_liquidada, false)
       AND v_sala.vencedor_id IS NOT NULL THEN
      v_aposta_delta := CASE
        WHEN v_sala.vencedor_id = v_uid THEN v_aposta
        ELSE -v_aposta
      END;
    END IF;

    RETURN jsonb_build_object(
      'ja_finalizado', true,
      'aguardando', false,
      'vencedor_id', v_sala.vencedor_id,
      'empate', v_sala.vencedor_id IS NULL,
      'meus_pontos', v_meus_pontos,
      'oponente_pontos', v_oponente_pontos,
      'acertos', v_acertos,
      'total', coalesce(nullif(v_total, 0), v_total_questoes),
      'sou_vencedor', v_sala.vencedor_id = v_uid,
      'oponente_abandonou', v_op_abandonou,
      'ofensiva_contou', coalesce(v_ofensiva_contou, false),
      'aposta_pa', v_aposta,
      'aposta_delta', v_aposta_delta
    );
  END IF;

  IF v_sala.status <> 'ativo' THEN
    RAISE EXCEPTION 'Duelo não está ativo';
  END IF;
  IF v_total_questoes = 0 OR v_total < v_total_questoes THEN
    RAISE EXCEPTION 'Responda todas as questões antes de finalizar';
  END IF;

  INSERT INTO public.duelo_finalizacoes_participante (sala_id, profile_id)
  VALUES (p_sala_id, v_uid)
  ON CONFLICT (sala_id, profile_id) DO NOTHING
  RETURNING true INTO v_primeira_finalizacao;

  IF coalesce(v_primeira_finalizacao, false) THEN
    v_ofensiva_contou := public.atualizar_streak(v_uid);
    UPDATE public.duelo_finalizacoes_participante
    SET ofensiva_contou = v_ofensiva_contou
    WHERE sala_id = p_sala_id AND profile_id = v_uid;
  ELSE
    SELECT ofensiva_contou INTO v_ofensiva_contou
    FROM public.duelo_finalizacoes_participante
    WHERE sala_id = p_sala_id AND profile_id = v_uid;
  END IF;

  IF v_uid = v_sala.desafiante_id THEN
    UPDATE public.duelo_salas
    SET desafiante_pronto = true
    WHERE id = p_sala_id;
  ELSE
    UPDATE public.duelo_salas
    SET desafiado_pronto = true
    WHERE id = p_sala_id;
  END IF;

  SELECT * INTO v_sala
  FROM public.duelo_salas
  WHERE id = p_sala_id;

  IF NOT (v_sala.desafiante_pronto AND v_sala.desafiado_pronto) THEN
    RETURN jsonb_build_object(
      'aguardando', true,
      'meus_pontos', v_meus_pontos,
      'oponente_pontos', v_oponente_pontos,
      'acertos', v_acertos,
      'total', v_total_questoes,
      'ofensiva_contou', coalesce(v_ofensiva_contou, false),
      'oponente_abandonou', false,
      'aposta_pa', v_aposta,
      'aposta_delta', 0
    );
  END IF;

  v_vencedor := CASE
    WHEN v_sala.pontos_desafiante > v_sala.pontos_desafiado
      THEN v_sala.desafiante_id
    WHEN v_sala.pontos_desafiado > v_sala.pontos_desafiante
      THEN v_sala.desafiado_id
    ELSE NULL
  END;

  UPDATE public.duelo_salas
  SET
    status = 'finalizado',
    finalizada_em = clock_timestamp(),
    vencedor_id = v_vencedor
  WHERE id = p_sala_id AND status = 'ativo';

  IF v_vencedor IS NOT NULL AND v_aposta > 0 THEN
    PERFORM public.duelo_liquidar_aposta(p_sala_id, v_vencedor);
    v_aposta_delta := CASE
      WHEN v_vencedor = v_uid THEN v_aposta
      ELSE -v_aposta
    END;
  END IF;

  v_clan := public.clan_registrar_vitoria_duelo(p_sala_id);

  RETURN jsonb_build_object(
    'aguardando', false,
    'vencedor_id', v_vencedor,
    'empate', v_vencedor IS NULL,
    'meus_pontos', v_meus_pontos,
    'oponente_pontos', v_oponente_pontos,
    'acertos', v_acertos,
    'total', v_total_questoes,
    'sou_vencedor', v_vencedor = v_uid,
    'oponente_abandonou', false,
    'ofensiva_contou', coalesce(v_ofensiva_contou, false),
    'clan_pontos', v_clan,
    'aposta_pa', v_aposta,
    'aposta_delta', v_aposta_delta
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
SET search_path TO 'public', 'pg_temp'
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
    RETURN jsonb_build_object(
      'encerrado', true,
      'status', v_sala.status,
      'vencedor_id', v_sala.vencedor_id,
      'sou_vencedor', v_sala.vencedor_id = v_uid,
      'oponente_abandonou', v_sala.abandonou_id IS NOT NULL
        AND v_sala.abandonou_id <> v_uid
    );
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

REVOKE ALL ON FUNCTION public.abandonar_duelo(UUID) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.obter_duelo_conexao(UUID) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.finalizar_duelo(UUID) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.responder_duelo(UUID, INTEGER, UUID, INTEGER, JSONB)
  FROM PUBLIC;

GRANT EXECUTE ON FUNCTION public.abandonar_duelo(UUID) TO authenticated;
GRANT EXECUTE ON FUNCTION public.obter_duelo_conexao(UUID) TO authenticated;
GRANT EXECUTE ON FUNCTION public.finalizar_duelo(UUID) TO authenticated;
GRANT EXECUTE ON FUNCTION public.responder_duelo(UUID, INTEGER, UUID, INTEGER, JSONB)
  TO authenticated;
