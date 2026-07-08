-- Arena competição: limite 3/dia, abandono = 0 pts, timeout com penalidade, decay 50/dia após 5 dias

-- Timeout sem resposta: pular questão e aplicar penalidade significativa (não só 0)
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
    -- Penalidade justa: ~metade da base da dificuldade
    v_pontos := CASE v_qp.dificuldade
      WHEN 'basico' THEN -40
      WHEN 'intermediario' THEN -50
      WHEN 'avancado' THEN -60
      ELSE -45
    END;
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

-- Sair no meio: conta a partida no limite diário, 0 pontos no ranking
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
  v_total INT;
  v_ranking arena_ranking;
BEGIN
  v_uid := auth.uid();
  IF v_uid IS NULL THEN RAISE EXCEPTION 'Não autenticado'; END IF;

  SELECT * INTO v_partida FROM arena_partidas
  WHERE id = p_partida_id AND profile_id = v_uid FOR UPDATE;

  IF NOT FOUND THEN RAISE EXCEPTION 'Partida não encontrada'; END IF;

  IF v_partida.finalizada_em IS NOT NULL THEN
    RETURN jsonb_build_object(
      'already_finished', true,
      'pontos_total', 0,
      'pontos_rodada', 0,
      'abandonou', true,
      'contou_ranking', false
    );
  END IF;

  SELECT count(*) FILTER (WHERE correta), count(*)
  INTO v_acertos, v_total
  FROM arena_respostas_partida
  WHERE partida_id = p_partida_id;

  UPDATE arena_partidas SET
    finalizada_em = now(),
    pontos_total = 0,
    acertos = v_acertos,
    tempo_total_ms = coalesce((
      SELECT sum(tempo_ms) FROM arena_respostas_partida WHERE partida_id = p_partida_id
    ), 0)
  WHERE id = p_partida_id;

  -- Consome a cota do dia (partidas_jogadas), sem somar pontos
  v_ranking := arena_garantir_ranking(v_uid);
  UPDATE arena_ranking SET
    partidas_jogadas = partidas_jogadas + 1
  WHERE profile_id = v_uid AND temporada_id = v_partida.temporada_id
  RETURNING * INTO v_ranking;

  RETURN jsonb_build_object(
    'pontos_rodada', 0,
    'acertos', v_acertos,
    'total', v_partida.questoes_total,
    'tempo_total_ms', coalesce(v_partida.tempo_total_ms, 0),
    'contou_ranking', false,
    'pontos_temporada', v_ranking.pontos_temporada,
    'posicao_cohort', v_ranking.posicao_cohort,
    'liga_id', v_ranking.liga_id,
    'abandonou', true
  );
END;
$$;

-- Limite diário: 3 rodadas competitivas
CREATE OR REPLACE FUNCTION iniciar_arena_competitiva()
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_uid UUID;
  v_temp arena_temporadas;
  v_ranking arena_ranking;
  v_partida_id UUID;
  v_hoje INT;
  q RECORD;
  v_ordem INT := 0;
  v_questoes JSONB := '[]'::jsonb;
BEGIN
  v_uid := auth.uid();
  IF v_uid IS NULL THEN RAISE EXCEPTION 'Não autenticado'; END IF;

  SELECT * INTO v_temp FROM arena_temporada_ativa();
  IF NOT FOUND THEN RAISE EXCEPTION 'Nenhuma temporada ativa'; END IF;

  PERFORM arena_encerrar_partidas_competitivas_stale(v_uid);

  v_hoje := arena_partidas_hoje_count(v_uid);
  IF v_hoje >= 3 THEN
    RAISE EXCEPTION 'Limite diário de 3 rodadas competitivas atingido';
  END IF;

  IF EXISTS (
    SELECT 1 FROM arena_partidas
    WHERE profile_id = v_uid AND finalizada_em IS NULL AND modo = 'competitivo'
  ) THEN
    RAISE EXCEPTION 'Você já tem uma partida em andamento';
  END IF;

  v_ranking := arena_garantir_ranking(v_uid);

  INSERT INTO arena_partidas (profile_id, temporada_id, modo, questoes_total)
  VALUES (v_uid, v_temp.id, 'competitivo', 8)
  RETURNING id INTO v_partida_id;

  FOR q IN
    SELECT * FROM arena_questoes(NULL, 8, false)
  LOOP
    v_ordem := v_ordem + 1;
    INSERT INTO arena_questoes_partida (partida_id, questao_id, ordem, dificuldade, tempo_max_seg)
    VALUES (v_partida_id, q.id, v_ordem, q.dificuldade, arena_tempo_max_seg(q.dificuldade));

    v_questoes := v_questoes || jsonb_build_array(jsonb_build_object(
      'ordem', v_ordem,
      'id', q.id,
      'enunciado', q.enunciado,
      'tipo', q.tipo,
      'explicacao', q.explicacao,
      'ilustracao', q.ilustracao,
      'dificuldade', q.dificuldade,
      'tempo_max_seg', arena_tempo_max_seg(q.dificuldade),
      'alternativas', (
        SELECT coalesce(jsonb_agg(jsonb_build_object(
          'id', a.id, 'texto', a.texto, 'ordem', a.ordem
        ) ORDER BY a.ordem), '[]'::jsonb)
        FROM alternativas a WHERE a.questao_id = q.id
      )
    ));
  END LOOP;

  UPDATE arena_partidas SET questoes_total = v_ordem WHERE id = v_partida_id;

  RETURN jsonb_build_object(
    'partida_id', v_partida_id,
    'temporada_slug', v_temp.slug,
    'questoes', v_questoes
  );
END;
$$;

-- Contador restante na UI (3/dia)
CREATE OR REPLACE FUNCTION obter_ranking_arena()
RETURNS JSONB
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_uid UUID;
  v_temp arena_temporadas;
  v_ranking arena_ranking;
  v_liga ligas;
  v_dias INT;
  v_hoje INT;
  v_leaderboard JSONB;
  v_posicao INT;
  v_inscrito BOOLEAN := true;
BEGIN
  v_uid := auth.uid();
  IF v_uid IS NULL THEN RAISE EXCEPTION 'Não autenticado'; END IF;

  SELECT * INTO v_temp FROM arena_temporada_ativa();
  IF NOT FOUND THEN
    RETURN jsonb_build_object('ativa', false);
  END IF;

  BEGIN
    v_ranking := arena_garantir_ranking(v_uid);
  EXCEPTION WHEN OTHERS THEN
    v_inscrito := false;
    v_ranking := NULL;
  END;

  IF v_ranking IS NOT NULL THEN
    SELECT * INTO v_liga FROM ligas WHERE id = v_ranking.liga_id;
    v_hoje := arena_partidas_hoje_count(v_uid);
  ELSE
    v_hoje := 0;
  END IF;

  v_dias := greatest(0, (v_temp.fim - current_date));

  SELECT posicao INTO v_posicao
  FROM (
    SELECT
      p.id AS profile_id,
      row_number() OVER (
        ORDER BY coalesce(ar.pontos_temporada, 0) DESC,
          coalesce(ar.tempo_total_melhor_ms, 999999999) ASC,
          coalesce(ar.melhor_rodada_pontos, 0) DESC,
          p.display_name ASC
      )::int AS posicao
    FROM profiles p
    LEFT JOIN arena_ranking ar
      ON ar.profile_id = p.id AND ar.temporada_id = v_temp.id
    WHERE p.role = 'student' OR p.id = v_uid
  ) ranked
  WHERE profile_id = v_uid;

  v_leaderboard := listar_ranking_arena('global');
  IF jsonb_array_length(v_leaderboard) > 5 THEN
    v_leaderboard := (
      SELECT coalesce(jsonb_agg(elem ORDER BY (elem->>'posicao')::int), '[]'::jsonb)
      FROM (
        SELECT elem
        FROM jsonb_array_elements(v_leaderboard) AS elem
        ORDER BY (elem->>'posicao')::int
        LIMIT 5
      ) top5
    );
  END IF;

  RETURN jsonb_build_object(
    'ativa', true,
    'inscrito', v_inscrito,
    'temporada', jsonb_build_object(
      'slug', v_temp.slug,
      'inicio', v_temp.inicio,
      'fim', v_temp.fim,
      'dias_restantes', v_dias
    ),
    'liga', CASE WHEN v_liga.id IS NOT NULL THEN
      jsonb_build_object('slug', v_liga.slug, 'nome', v_liga.nome, 'ordem', v_liga.ordem)
    ELSE NULL END,
    'posicao', v_posicao,
    'pontos_temporada', coalesce(v_ranking.pontos_temporada, 0),
    'partidas_hoje', v_hoje,
    'partidas_restantes_hoje', greatest(0, 3 - v_hoje),
    'leaderboard', v_leaderboard
  );
END;
$$;

-- Decay acumulativo: a partir de 5 dias sem competição, −50 PA por dia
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
  v_penalty INT := 50;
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
