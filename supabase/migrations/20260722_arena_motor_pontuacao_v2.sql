-- Arena motor v2: pontos fixos por dificuldade, bônus +3 gabarito 8/8,
-- abandono −25, decay −15/dia, patentes I/II/III (100 PA cada).

-- ── Pontuação por questão (ignora tempo) ───────────────────────────────────
CREATE OR REPLACE FUNCTION arena_calc_pontos(p_dificuldade TEXT, p_tempo_ms INT, p_correta BOOLEAN)
RETURNS INT
LANGUAGE plpgsql
IMMUTABLE
AS $$
BEGIN
  IF p_correta THEN
    RETURN CASE p_dificuldade
      WHEN 'basico' THEN 2
      WHEN 'intermediario' THEN 3
      WHEN 'avancado' THEN 5
      ELSE 2
    END;
  END IF;

  RETURN CASE p_dificuldade
    WHEN 'basico' THEN -1
    WHEN 'intermediario' THEN -2
    WHEN 'avancado' THEN -3
    ELSE -1
  END;
END;
$$;

-- ── Responder questão competitiva (timeout = erro) ──────────────────────────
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
    v_pontos := arena_calc_pontos(v_qp.dificuldade, v_tempo_validado, false);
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

-- ── Finalizar rodada: soma questões + bônus +3 se 8/8 ─────────────────────
CREATE OR REPLACE FUNCTION finalizar_arena_competitiva(p_partida_id UUID)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_uid UUID;
  v_partida arena_partidas;
  v_pontos_questoes INT;
  v_pontos INT;
  v_bonus INT := 0;
  v_acertos INT;
  v_total INT;
  v_tempo_ms INT;
  v_ranking arena_ranking;
  v_pontos_antes INT;
  v_hoje DATE := current_date;
  v_eh_melhor BOOLEAN := false;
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
  INTO v_pontos_questoes, v_acertos, v_total, v_tempo_ms
  FROM arena_respostas_partida
  WHERE partida_id = p_partida_id;

  IF v_total < v_partida.questoes_total THEN
    RAISE EXCEPTION 'Responda todas as questões antes de finalizar';
  END IF;

  IF v_acertos = v_total AND v_total = 8 THEN
    v_bonus := 3;
  END IF;

  v_pontos := v_pontos_questoes + v_bonus;

  UPDATE arena_partidas SET
    finalizada_em = now(),
    pontos_total = v_pontos,
    acertos = v_acertos,
    tempo_total_ms = v_tempo_ms
  WHERE id = p_partida_id;

  PERFORM touch_last_seen(v_uid);

  v_ranking := arena_garantir_ranking(v_uid);
  v_pontos_antes := v_ranking.pontos_temporada;

  v_eh_melhor :=
    v_ranking.melhor_rodada_data IS NULL
    OR v_ranking.melhor_rodada_data < v_hoje
    OR v_pontos > v_ranking.melhor_rodada_pontos
    OR (
      v_pontos = v_ranking.melhor_rodada_pontos
      AND v_tempo_ms < coalesce(v_ranking.tempo_total_melhor_ms, 999999999)
    );

  UPDATE arena_ranking SET
    pontos_temporada = greatest(0, pontos_temporada + v_pontos),
    melhor_rodada_pontos = CASE WHEN v_eh_melhor THEN v_pontos ELSE melhor_rodada_pontos END,
    melhor_rodada_data = CASE WHEN v_eh_melhor THEN v_hoje ELSE melhor_rodada_data END,
    tempo_total_melhor_ms = CASE WHEN v_eh_melhor THEN v_tempo_ms ELSE tempo_total_melhor_ms END,
    partidas_jogadas = partidas_jogadas + 1
  WHERE profile_id = v_uid AND temporada_id = v_partida.temporada_id
  RETURNING * INTO v_ranking;

  PERFORM arena_atualizar_posicoes_cohorte(v_ranking.cohorte_id);

  SELECT * INTO v_ranking FROM arena_ranking
  WHERE profile_id = v_uid AND temporada_id = v_partida.temporada_id;

  IF v_ranking.pontos_temporada > v_pontos_antes THEN
    PERFORM notificar_amigos_ultrapassagem_arena(v_uid, v_pontos_antes, v_ranking.pontos_temporada);
  END IF;

  RETURN jsonb_build_object(
    'pontos_rodada', v_pontos,
    'pontos_questoes', v_pontos_questoes,
    'bonus_gabarito', v_bonus,
    'acertos', v_acertos,
    'total', v_total,
    'tempo_total_ms', v_tempo_ms,
    'contou_ranking', true,
    'pontos_temporada', v_ranking.pontos_temporada,
    'posicao_cohort', v_ranking.posicao_cohort,
    'liga_id', v_ranking.liga_id
  );
END;
$$;

-- ── Abandono: −25 PA fixo ─────────────────────────────────────────────────
CREATE OR REPLACE FUNCTION arena_penalidade_abandono()
RETURNS INT
LANGUAGE sql
IMMUTABLE
AS $$
  SELECT -25;
$$;

CREATE OR REPLACE FUNCTION abandonar_arena_competitiva(p_partida_id UUID)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_uid UUID;
  v_partida arena_partidas;
  v_acertos INT;
  v_tempo_ms INT;
  v_ranking arena_ranking;
  v_penalidade INT := arena_penalidade_abandono();
  v_pontos_rodada INT;
  v_pontos_temporada INT;
BEGIN
  v_uid := auth.uid();
  IF v_uid IS NULL THEN RAISE EXCEPTION 'Não autenticado'; END IF;

  SELECT * INTO v_partida FROM arena_partidas
  WHERE id = p_partida_id AND profile_id = v_uid FOR UPDATE;

  IF NOT FOUND THEN RAISE EXCEPTION 'Partida não encontrada'; END IF;

  IF v_partida.finalizada_em IS NOT NULL THEN
    RETURN jsonb_build_object(
      'already_finished', true,
      'pontos_rodada', 0,
      'abandonou', true,
      'contou_ranking', false,
      'partidas_hoje', arena_partidas_hoje_count(v_uid),
      'partidas_restantes_hoje', greatest(0, 3 - arena_partidas_hoje_count(v_uid))
    );
  END IF;

  SELECT count(*) FILTER (WHERE correta), coalesce(sum(tempo_ms), 0)
  INTO v_acertos, v_tempo_ms
  FROM arena_respostas_partida
  WHERE partida_id = p_partida_id;

  v_pontos_rodada := v_penalidade;

  UPDATE arena_partidas SET
    finalizada_em = now(),
    pontos_total = v_pontos_rodada,
    acertos = v_acertos,
    tempo_total_ms = v_tempo_ms
  WHERE id = p_partida_id;

  v_ranking := arena_garantir_ranking(v_uid);

  UPDATE arena_ranking SET
    pontos_temporada = greatest(0, pontos_temporada + v_penalidade),
    partidas_jogadas = partidas_jogadas + 1
  WHERE profile_id = v_uid AND temporada_id = v_partida.temporada_id
  RETURNING * INTO v_ranking;

  v_pontos_temporada := v_ranking.pontos_temporada;

  PERFORM arena_atualizar_posicoes_cohorte(v_ranking.cohorte_id);

  SELECT pontos_temporada, posicao_cohort, liga_id
  INTO v_pontos_temporada, v_ranking.posicao_cohort, v_ranking.liga_id
  FROM arena_ranking
  WHERE profile_id = v_uid AND temporada_id = v_partida.temporada_id;

  RETURN jsonb_build_object(
    'pontos_rodada', v_pontos_rodada,
    'acertos', v_acertos,
    'total', v_partida.questoes_total,
    'tempo_total_ms', v_tempo_ms,
    'contou_ranking', true,
    'pontos_temporada', v_pontos_temporada,
    'posicao_cohort', v_ranking.posicao_cohort,
    'liga_id', v_ranking.liga_id,
    'abandonou', true,
    'penalidade_abandono', abs(v_penalidade),
    'partidas_hoje', arena_partidas_hoje_count(v_uid),
    'partidas_restantes_hoje', greatest(0, 3 - arena_partidas_hoje_count(v_uid))
  );
END;
$$;

-- ── Decay inatividade: −15/dia após 5 dias ────────────────────────────────
CREATE OR REPLACE FUNCTION aplicar_decay_arena_inatividade()
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_temp UUID;
  r RECORD;
  v_last DATE;
  v_idle INT;
  v_penalty INT := 15;
  v_aplicados INT := 0;
BEGIN
  SELECT id INTO v_temp FROM arena_temporadas WHERE ativa = true ORDER BY inicio DESC LIMIT 1;
  IF v_temp IS NULL THEN
    RETURN jsonb_build_object('aplicados', 0);
  END IF;

  FOR r IN
    SELECT ar.profile_id, ar.pontos_temporada, ar.ultimo_decay_inatividade
    FROM arena_ranking ar
    WHERE ar.temporada_id = v_temp AND ar.pontos_temporada > 0
  LOOP
    SELECT max(finalizada_em::date) INTO v_last
    FROM arena_partidas
    WHERE profile_id = r.profile_id
      AND modo = 'competitivo'
      AND finalizada_em IS NOT NULL;

    v_idle := current_date - coalesce(v_last, current_date - 999);
    IF v_idle < 5 THEN CONTINUE; END IF;
    IF r.ultimo_decay_inatividade = current_date THEN CONTINUE; END IF;

    UPDATE arena_ranking SET
      pontos_temporada = greatest(0, pontos_temporada - v_penalty),
      ultimo_decay_inatividade = current_date
    WHERE profile_id = r.profile_id AND temporada_id = v_temp;

    PERFORM criar_notificacao(
      r.profile_id, 'inatividade',
      'Pontos da Arena em queda 📉',
      'Você ficou ' || v_idle || ' dias sem jogar a Competição e perdeu ' || v_penalty || ' PA. Volte a competir!',
      '📉',
      jsonb_build_object('penalty', v_penalty, 'dias_idle', v_idle)
    );

    v_aplicados := v_aplicados + 1;
  END LOOP;

  RETURN jsonb_build_object('aplicados', v_aplicados, 'penalty_por_dia', v_penalty);
END;
$$;

-- ── Duelo: timeout usa penalidade de erro ───────────────────────────────────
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
    v_pontos := arena_calc_pontos(v_dq.dificuldade, v_tempo_validado, false);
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

-- ── Patentes I/II/III (100 PA cada) + Desafiante Top 3 ────────────────────
CREATE OR REPLACE FUNCTION arena_patente_slug(p_pontos INT, p_posicao INT)
RETURNS TEXT
LANGUAGE sql
IMMUTABLE
AS $$
  SELECT CASE
    WHEN p_pontos >= 2100 AND p_posicao <= 3 THEN 'desafiante'
    WHEN p_pontos >= 2000 THEN 'elite_iii'
    ELSE (
      ARRAY[
        'bronze_i', 'bronze_ii', 'bronze_iii',
        'prata_i', 'prata_ii', 'prata_iii',
        'ouro_i', 'ouro_ii', 'ouro_iii',
        'platina_i', 'platina_ii', 'platina_iii',
        'diamante_i', 'diamante_ii', 'diamante_iii',
        'mestre_i', 'mestre_ii', 'mestre_iii',
        'elite_i', 'elite_ii', 'elite_iii'
      ]
    )[least(20, greatest(0, p_pontos / 100)) + 1]
  END;
$$;

GRANT EXECUTE ON FUNCTION finalizar_arena_competitiva(UUID) TO authenticated;
GRANT EXECUTE ON FUNCTION abandonar_arena_competitiva(UUID) TO authenticated;
GRANT EXECUTE ON FUNCTION responder_arena_competitiva(UUID, INT, UUID, INT, JSONB) TO authenticated;
GRANT EXECUTE ON FUNCTION responder_duelo(UUID, INT, UUID, INT, JSONB) TO authenticated;
GRANT EXECUTE ON FUNCTION arena_penalidade_abandono() TO authenticated;
GRANT EXECUTE ON FUNCTION aplicar_decay_arena_inatividade() TO authenticated;
GRANT EXECUTE ON FUNCTION arena_patente_slug(INT, INT) TO authenticated;
