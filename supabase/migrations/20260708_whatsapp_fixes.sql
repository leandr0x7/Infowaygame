-- Arena: timeout explícito, abandono de rodada, notificações de desafio

ALTER TYPE tipo_notificacao ADD VALUE IF NOT EXISTS 'desafio_duelo';

-- Notificação persistente ao enviar desafio (complementa broadcast realtime)
CREATE OR REPLACE FUNCTION notificar_desafio_duelo(
  p_para_id UUID,
  p_de_nome TEXT,
  p_trilha_nome TEXT,
  p_convite_id TEXT
)
RETURNS UUID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF auth.uid() IS NULL THEN
    RAISE EXCEPTION 'Não autenticado';
  END IF;

  DELETE FROM notificacoes
  WHERE profile_id = p_para_id
    AND tipo = 'desafio_duelo'
    AND lida = false
    AND data->>'de_id' = auth.uid()::text;

  RETURN criar_notificacao(
    p_para_id,
    'desafio_duelo',
    p_de_nome || ' te desafiou!',
    'Aceite o duelo na Arena em ' || p_trilha_nome || '.',
    '⚔️',
    jsonb_build_object(
      'convite_id', p_convite_id,
      'de_id', auth.uid(),
      'de_nome', p_de_nome,
      'trilha_nome', p_trilha_nome
    )
  );
END;
$$;

CREATE OR REPLACE FUNCTION resolver_notificacao_desafio(p_convite_id TEXT)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  DELETE FROM notificacoes
  WHERE profile_id = auth.uid()
    AND tipo = 'desafio_duelo'
    AND data->>'convite_id' = p_convite_id;
END;
$$;

-- Remove notificação de pedido de amizade ao responder
CREATE OR REPLACE FUNCTION responder_amizade(p_amizade_id UUID, p_aceitar BOOLEAN)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_amizade amizades%ROWTYPE;
BEGIN
  IF auth.uid() IS NULL THEN RAISE EXCEPTION 'Não autenticado'; END IF;

  SELECT * INTO v_amizade FROM amizades
  WHERE id = p_amizade_id AND usuario_recebe_id = auth.uid()
  FOR UPDATE;

  IF NOT FOUND THEN
    RETURN jsonb_build_object('success', false, 'error', 'Solicitação não encontrada');
  END IF;

  IF v_amizade.status <> 'pendente' THEN
    RETURN jsonb_build_object('success', false, 'error', 'Solicitação já respondida');
  END IF;

  UPDATE amizades
  SET status = CASE WHEN p_aceitar THEN 'aceito' ELSE 'recusado' END
  WHERE id = p_amizade_id;

  DELETE FROM notificacoes
  WHERE profile_id = auth.uid()
    AND tipo = 'pedido_amizade'
    AND data->>'amizade_id' = p_amizade_id::text;

  RETURN jsonb_build_object(
    'success', true,
    'status', CASE WHEN p_aceitar THEN 'aceito' ELSE 'recusado' END
  );
END;
$$;

-- Timeout = resposta errada, 0 pontos
CREATE OR REPLACE FUNCTION responder_arena_competitiva(
  p_partida_id UUID,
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
  v_partida arena_partidas;
  v_qp arena_questoes_partida;
  v_correta BOOLEAN;
  v_pontos INT;
  v_max_ms INT;
  v_tempo_validado INT;
  v_timeout BOOLEAN;
BEGIN
  v_uid := auth.uid();
  IF v_uid IS NULL THEN RAISE EXCEPTION 'Não autenticado'; END IF;

  SELECT * INTO v_partida FROM arena_partidas
  WHERE id = p_partida_id AND profile_id = v_uid FOR UPDATE;

  IF NOT FOUND THEN RAISE EXCEPTION 'Partida não encontrada'; END IF;
  IF v_partida.finalizada_em IS NOT NULL THEN RAISE EXCEPTION 'Partida já finalizada'; END IF;
  IF v_partida.modo <> 'competitivo' THEN RAISE EXCEPTION 'Partida não é competitiva'; END IF;

  IF EXISTS (
    SELECT 1 FROM arena_respostas_partida
    WHERE partida_id = p_partida_id AND ordem = p_ordem
  ) THEN
    RAISE EXCEPTION 'Questão já respondida';
  END IF;

  SELECT * INTO v_qp FROM arena_questoes_partida
  WHERE partida_id = p_partida_id AND ordem = p_ordem;

  IF NOT FOUND THEN RAISE EXCEPTION 'Questão inválida'; END IF;

  v_max_ms := v_qp.tempo_max_seg * 1000;
  v_timeout := coalesce(p_resposta_json->>'timeout', 'false') = 'true';
  v_tempo_validado := least(greatest(coalesce(p_tempo_ms, 0), 0), v_max_ms + 2000);

  IF v_timeout THEN
    v_correta := false;
    v_pontos := 0;
  ELSE
    v_correta := questao_resposta_correta(v_qp.questao_id, p_alternativa_id, p_resposta_json);
    v_pontos := arena_calc_pontos(v_qp.dificuldade, v_tempo_validado, v_correta);
  END IF;

  INSERT INTO arena_respostas_partida (
    partida_id, questao_id, ordem, alternativa_id, correta, tempo_ms, pontos
  ) VALUES (
    p_partida_id, v_qp.questao_id, p_ordem, p_alternativa_id, v_correta, v_tempo_validado, v_pontos
  );

  RETURN jsonb_build_object(
    'correta', v_correta,
    'pontos', v_pontos,
    'tempo_ms', v_tempo_validado,
    'timeout', v_timeout,
    'explicacao', (SELECT explicacao FROM questoes WHERE id = v_qp.questao_id)
  );
END;
$$;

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
    sala_id, profile_id, questao_id, ordem, alternativa_id, correta, tempo_ms, pontos
  ) VALUES (
    p_sala_id, v_uid, v_dq.questao_id, p_ordem, p_alternativa_id, v_correta, v_tempo_validado, v_pontos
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

-- Abandonar rodada competitiva: conta pontos parciais, sem penalidade extra
CREATE OR REPLACE FUNCTION abandonar_arena_competitiva(p_partida_id UUID)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_uid UUID;
  v_partida arena_partidas;
  v_pontos INT;
  v_acertos INT;
  v_total INT;
  v_tempo_ms INT;
  v_ranking arena_ranking;
  v_atualizou BOOLEAN := false;
  v_hoje DATE := current_date;
BEGIN
  v_uid := auth.uid();
  IF v_uid IS NULL THEN RAISE EXCEPTION 'Não autenticado'; END IF;

  SELECT * INTO v_partida FROM arena_partidas
  WHERE id = p_partida_id AND profile_id = v_uid FOR UPDATE;

  IF NOT FOUND THEN RAISE EXCEPTION 'Partida não encontrada'; END IF;

  IF v_partida.finalizada_em IS NOT NULL THEN
    RETURN jsonb_build_object('already_finished', true, 'pontos_total', v_partida.pontos_total);
  END IF;

  SELECT coalesce(sum(pontos), 0), count(*) FILTER (WHERE correta), count(*), coalesce(sum(tempo_ms), 0)
  INTO v_pontos, v_acertos, v_total, v_tempo_ms
  FROM arena_respostas_partida
  WHERE partida_id = p_partida_id;

  UPDATE arena_partidas SET
    finalizada_em = now(),
    pontos_total = v_pontos,
    acertos = v_acertos,
    tempo_total_ms = v_tempo_ms
  WHERE id = p_partida_id;

  IF v_total = 0 THEN
    RETURN jsonb_build_object(
      'pontos_rodada', 0,
      'acertos', 0,
      'total', v_partida.questoes_total,
      'contou_ranking', false,
      'abandonou', true,
      'pontos_temporada', (SELECT pontos_temporada FROM arena_ranking ar
        JOIN arena_temporadas t ON t.id = ar.temporada_id AND t.ativa = true
        WHERE ar.profile_id = v_uid LIMIT 1)
    );
  END IF;

  v_ranking := arena_garantir_ranking(v_uid);

  IF v_ranking.melhor_rodada_data IS NULL
     OR v_ranking.melhor_rodada_data < v_hoje
     OR v_pontos > v_ranking.melhor_rodada_pontos
     OR (v_pontos = v_ranking.melhor_rodada_pontos
         AND v_tempo_ms < coalesce(v_ranking.tempo_total_melhor_ms, 999999999)) THEN

    UPDATE arena_ranking SET
      pontos_temporada = pontos_temporada
        - CASE WHEN melhor_rodada_data = v_hoje THEN coalesce(melhor_rodada_pontos, 0) ELSE 0 END
        + v_pontos,
      melhor_rodada_pontos = v_pontos,
      melhor_rodada_data = v_hoje,
      tempo_total_melhor_ms = v_tempo_ms,
      partidas_jogadas = partidas_jogadas + 1
    WHERE profile_id = v_uid AND temporada_id = v_partida.temporada_id
    RETURNING * INTO v_ranking;

    v_atualizou := true;
  ELSE
    UPDATE arena_ranking SET partidas_jogadas = partidas_jogadas + 1
    WHERE profile_id = v_uid AND temporada_id = v_partida.temporada_id
    RETURNING * INTO v_ranking;
  END IF;

  PERFORM arena_atualizar_posicoes_cohorte(v_ranking.cohorte_id);

  SELECT * INTO v_ranking FROM arena_ranking
  WHERE profile_id = v_uid AND temporada_id = v_partida.temporada_id;

  RETURN jsonb_build_object(
    'pontos_rodada', v_pontos,
    'acertos', v_acertos,
    'total', v_partida.questoes_total,
    'tempo_total_ms', v_tempo_ms,
    'contou_ranking', v_atualizou,
    'pontos_temporada', v_ranking.pontos_temporada,
    'posicao_cohort', v_ranking.posicao_cohort,
    'liga_id', v_ranking.liga_id,
    'abandonou', true
  );
END;
$$;

-- Abandonar duelo: cancela partida, pontos já registrados permanecem
CREATE OR REPLACE FUNCTION abandonar_duelo(p_sala_id UUID)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_uid UUID;
  v_sala duelo_salas%ROWTYPE;
  v_meus_pontos INT;
  v_oponente_pontos INT;
  v_acertos INT;
  v_total INT;
BEGIN
  v_uid := auth.uid();
  IF v_uid IS NULL THEN RAISE EXCEPTION 'Não autenticado'; END IF;

  SELECT * INTO v_sala FROM duelo_salas
  WHERE id = p_sala_id FOR UPDATE;

  IF NOT FOUND THEN RAISE EXCEPTION 'Duelo não encontrado'; END IF;
  IF v_uid NOT IN (v_sala.desafiante_id, v_sala.desafiado_id) THEN
    RAISE EXCEPTION 'Acesso negado';
  END IF;

  IF v_sala.status IN ('finalizado', 'cancelado') THEN
    RETURN jsonb_build_object('ja_finalizado', true);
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
  FROM duelo_respostas
  WHERE sala_id = p_sala_id AND profile_id = v_uid;

  UPDATE duelo_salas SET status = 'cancelado' WHERE id = p_sala_id;

  RETURN jsonb_build_object(
    'cancelado', true,
    'meus_pontos', v_meus_pontos,
    'oponente_pontos', v_oponente_pontos,
    'acertos', v_acertos,
    'total', v_total,
    'abandonou', true
  );
END;
$$;

GRANT EXECUTE ON FUNCTION notificar_desafio_duelo(UUID, TEXT, TEXT, TEXT) TO authenticated;
GRANT EXECUTE ON FUNCTION resolver_notificacao_desafio(TEXT) TO authenticated;
GRANT EXECUTE ON FUNCTION abandonar_arena_competitiva(UUID) TO authenticated;
GRANT EXECUTE ON FUNCTION abandonar_duelo(UUID) TO authenticated;
