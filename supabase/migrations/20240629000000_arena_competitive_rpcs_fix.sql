-- RPCs competitivos da Arena (aplicacao parcial anterior deixou funcoes ausentes)
-- â”€â”€ Cohort: atribui ou cria grupo (~30 jogadores) â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
CREATE OR REPLACE FUNCTION arena_obter_ou_criar_cohorte(
  p_temporada_id UUID,
  p_liga_id UUID
)
RETURNS UUID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_cohorte_id UUID;
  v_count INT;
BEGIN
  SELECT c.id INTO v_cohorte_id
  FROM arena_cohortes c
  LEFT JOIN (
    SELECT cohorte_id, count(*) AS n
    FROM arena_ranking
    WHERE temporada_id = p_temporada_id
    GROUP BY cohorte_id
  ) r ON r.cohorte_id = c.id
  WHERE c.temporada_id = p_temporada_id
    AND c.liga_id = p_liga_id
    AND coalesce(r.n, 0) < 30
  ORDER BY c.numero
  LIMIT 1;

  IF v_cohorte_id IS NOT NULL THEN
    RETURN v_cohorte_id;
  END IF;

  SELECT coalesce(max(numero), 0) + 1 INTO v_count
  FROM arena_cohortes
  WHERE temporada_id = p_temporada_id AND liga_id = p_liga_id;

  INSERT INTO arena_cohortes (temporada_id, liga_id, numero)
  VALUES (p_temporada_id, p_liga_id, v_count)
  RETURNING id INTO v_cohorte_id;

  RETURN v_cohorte_id;
END;
$$;

-- â”€â”€ Garante entrada no ranking da temporada â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
CREATE OR REPLACE FUNCTION arena_garantir_ranking(p_profile_id UUID)
RETURNS arena_ranking
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_temp arena_temporadas;
  v_liga_id UUID;
  v_cohorte_id UUID;
  v_row arena_ranking;
BEGIN
  SELECT * INTO v_temp FROM arena_temporada_ativa();
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Nenhuma temporada ativa';
  END IF;

  SELECT * INTO v_row
  FROM arena_ranking
  WHERE profile_id = p_profile_id AND temporada_id = v_temp.id;

  IF FOUND THEN
    RETURN v_row;
  END IF;

  SELECT coalesce(p.liga_arena_id, arena_liga_pedra_id()) INTO v_liga_id
  FROM profiles p WHERE p.id = p_profile_id;

  v_cohorte_id := arena_obter_ou_criar_cohorte(v_temp.id, v_liga_id);

  INSERT INTO arena_ranking (
    profile_id, temporada_id, cohorte_id, liga_id
  ) VALUES (
    p_profile_id, v_temp.id, v_cohorte_id, v_liga_id
  )
  RETURNING * INTO v_row;

  UPDATE profiles SET liga_arena_id = v_liga_id WHERE id = p_profile_id;

  RETURN v_row;
END;
$$;

-- â”€â”€ Contagem de partidas competitivas hoje â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
CREATE OR REPLACE FUNCTION arena_partidas_hoje_count(p_profile_id UUID)
RETURNS INT
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT count(*)::int
  FROM arena_partidas
  WHERE profile_id = p_profile_id
    AND modo = 'competitivo'
    AND iniciada_em >= current_date
    AND iniciada_em < current_date + INTERVAL '1 day';
$$;

-- â”€â”€ RPC: iniciar partida competitiva â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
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
  IF v_uid IS NULL THEN RAISE EXCEPTION 'NÃ£o autenticado'; END IF;

  SELECT * INTO v_temp FROM arena_temporada_ativa();
  IF NOT FOUND THEN RAISE EXCEPTION 'Nenhuma temporada ativa'; END IF;

  v_hoje := arena_partidas_hoje_count(v_uid);
  IF v_hoje >= 5 THEN
    RAISE EXCEPTION 'Limite diÃ¡rio de 5 rodadas competitivas atingido';
  END IF;

  -- Partida em andamento?
  IF EXISTS (
    SELECT 1 FROM arena_partidas
    WHERE profile_id = v_uid AND finalizada_em IS NULL AND modo = 'competitivo'
  ) THEN
    RAISE EXCEPTION 'VocÃª jÃ¡ tem uma partida em andamento';
  END IF;

  v_ranking := arena_garantir_ranking(v_uid);

  INSERT INTO arena_partidas (profile_id, temporada_id, modo, questoes_total)
  VALUES (v_uid, v_temp.id, 'competitivo', 8)
  RETURNING id INTO v_partida_id;

  FOR q IN
    SELECT * FROM arena_questoes(NULL, 8)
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

-- â”€â”€ RPC: responder questÃ£o competitiva â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
CREATE OR REPLACE FUNCTION responder_arena_competitiva(
  p_partida_id UUID,
  p_ordem INT,
  p_alternativa_id UUID,
  p_tempo_ms INT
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
BEGIN
  v_uid := auth.uid();
  IF v_uid IS NULL THEN RAISE EXCEPTION 'NÃ£o autenticado'; END IF;

  SELECT * INTO v_partida FROM arena_partidas
  WHERE id = p_partida_id AND profile_id = v_uid FOR UPDATE;

  IF NOT FOUND THEN RAISE EXCEPTION 'Partida nÃ£o encontrada'; END IF;
  IF v_partida.finalizada_em IS NOT NULL THEN RAISE EXCEPTION 'Partida jÃ¡ finalizada'; END IF;
  IF v_partida.modo <> 'competitivo' THEN RAISE EXCEPTION 'Partida nÃ£o Ã© competitiva'; END IF;

  IF EXISTS (
    SELECT 1 FROM arena_respostas_partida
    WHERE partida_id = p_partida_id AND ordem = p_ordem
  ) THEN
    RAISE EXCEPTION 'QuestÃ£o jÃ¡ respondida';
  END IF;

  SELECT * INTO v_qp FROM arena_questoes_partida
  WHERE partida_id = p_partida_id AND ordem = p_ordem;

  IF NOT FOUND THEN RAISE EXCEPTION 'QuestÃ£o invÃ¡lida'; END IF;

  v_max_ms := v_qp.tempo_max_seg * 1000;
  v_tempo_validado := least(greatest(coalesce(p_tempo_ms, 0), 0), v_max_ms + 2000);

  SELECT coalesce(a.correta, false) INTO v_correta
  FROM alternativas a
  WHERE a.id = p_alternativa_id AND a.questao_id = v_qp.questao_id;

  v_pontos := arena_calc_pontos(v_qp.dificuldade, v_tempo_validado, v_correta);

  INSERT INTO arena_respostas_partida (
    partida_id, questao_id, ordem, alternativa_id, correta, tempo_ms, pontos
  ) VALUES (
    p_partida_id, v_qp.questao_id, p_ordem, p_alternativa_id, v_correta, v_tempo_validado, v_pontos
  );

  RETURN jsonb_build_object(
    'correta', v_correta,
    'pontos', v_pontos,
    'tempo_ms', v_tempo_validado,
    'explicacao', (SELECT explicacao FROM questoes WHERE id = v_qp.questao_id)
  );
END;
$$;

-- â”€â”€ Recalcula posiÃ§Ãµes do cohort â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
CREATE OR REPLACE FUNCTION arena_atualizar_posicoes_cohorte(p_cohorte_id UUID)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  WITH ranked AS (
    SELECT profile_id,
      row_number() OVER (
        ORDER BY pontos_temporada DESC,
          coalesce(tempo_total_melhor_ms, 999999999) ASC,
          melhor_rodada_pontos DESC
      ) AS pos
    FROM arena_ranking
    WHERE cohorte_id = p_cohorte_id
  )
  UPDATE arena_ranking ar
  SET posicao_cohort = r.pos
  FROM ranked r
  WHERE ar.profile_id = r.profile_id
    AND ar.cohorte_id = p_cohorte_id;
END;
$$;

-- â”€â”€ RPC: finalizar partida competitiva â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
CREATE OR REPLACE FUNCTION finalizar_arena_competitiva(p_partida_id UUID)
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
  IF v_uid IS NULL THEN RAISE EXCEPTION 'NÃ£o autenticado'; END IF;

  SELECT * INTO v_partida FROM arena_partidas
  WHERE id = p_partida_id AND profile_id = v_uid FOR UPDATE;

  IF NOT FOUND THEN RAISE EXCEPTION 'Partida nÃ£o encontrada'; END IF;
  IF v_partida.finalizada_em IS NOT NULL THEN
    RETURN jsonb_build_object('already_finished', true, 'pontos_total', v_partida.pontos_total);
  END IF;

  SELECT coalesce(sum(pontos), 0), count(*) FILTER (WHERE correta), count(*), coalesce(sum(tempo_ms), 0)
  INTO v_pontos, v_acertos, v_total, v_tempo_ms
  FROM arena_respostas_partida
  WHERE partida_id = p_partida_id;

  IF v_total < v_partida.questoes_total THEN
    RAISE EXCEPTION 'Responda todas as questÃµes antes de finalizar';
  END IF;

  UPDATE arena_partidas SET
    finalizada_em = now(),
    pontos_total = v_pontos,
    acertos = v_acertos,
    tempo_total_ms = v_tempo_ms
  WHERE id = p_partida_id;

  v_ranking := arena_garantir_ranking(v_uid);

  -- SÃ³ a melhor rodada do dia soma ao ranking da temporada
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
    'total', v_total,
    'tempo_total_ms', v_tempo_ms,
    'contou_ranking', v_atualizou,
    'pontos_temporada', v_ranking.pontos_temporada,
    'posicao_cohort', v_ranking.posicao_cohort,
    'liga_id', v_ranking.liga_id
  );
END;
$$;

-- â”€â”€ RPC: ranking da arena (liga + cohort) â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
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
BEGIN
  v_uid := auth.uid();
  IF v_uid IS NULL THEN RAISE EXCEPTION 'NÃ£o autenticado'; END IF;

  SELECT * INTO v_temp FROM arena_temporada_ativa();
  IF NOT FOUND THEN
    RETURN jsonb_build_object('ativa', false);
  END IF;

  BEGIN
    v_ranking := arena_garantir_ranking(v_uid);
  EXCEPTION WHEN OTHERS THEN
    RETURN jsonb_build_object('ativa', true, 'temporada', row_to_json(v_temp), 'inscrito', false);
  END;

  SELECT * INTO v_liga FROM ligas WHERE id = v_ranking.liga_id;
  v_dias := greatest(0, (v_temp.fim - current_date));

  v_hoje := arena_partidas_hoje_count(v_uid);

  SELECT coalesce(jsonb_agg(row_to_json(t) ORDER BY t.posicao), '[]'::jsonb)
  INTO v_leaderboard
  FROM (
    SELECT
      ar.posicao_cohort AS posicao,
      ar.pontos_temporada,
      ar.profile_id,
      p.username,
      p.display_name,
      p.avatar_url,
      (ar.profile_id = v_uid) AS eu
    FROM arena_ranking ar
    JOIN profiles p ON p.id = ar.profile_id
    WHERE ar.cohorte_id = v_ranking.cohorte_id
    ORDER BY ar.posicao_cohort NULLS LAST, ar.pontos_temporada DESC
    LIMIT 30
  ) t;

  RETURN jsonb_build_object(
    'ativa', true,
    'temporada', jsonb_build_object(
      'slug', v_temp.slug,
      'inicio', v_temp.inicio,
      'fim', v_temp.fim,
      'dias_restantes', v_dias
    ),
    'liga', jsonb_build_object('slug', v_liga.slug, 'nome', v_liga.nome, 'ordem', v_liga.ordem),
    'posicao', v_ranking.posicao_cohort,
    'pontos_temporada', v_ranking.pontos_temporada,
    'partidas_hoje', v_hoje,
    'partidas_restantes_hoje', greatest(0, 5 - v_hoje),
    'leaderboard', v_leaderboard
  );
END;
$$;
GRANT EXECUTE ON FUNCTION arena_obter_ou_criar_cohorte(UUID, UUID) TO authenticated;
GRANT EXECUTE ON FUNCTION arena_garantir_ranking(UUID) TO authenticated;
GRANT EXECUTE ON FUNCTION arena_partidas_hoje_count(UUID) TO authenticated;
GRANT EXECUTE ON FUNCTION iniciar_arena_competitiva() TO authenticated;
GRANT EXECUTE ON FUNCTION responder_arena_competitiva(UUID, INT, UUID, INT) TO authenticated;
GRANT EXECUTE ON FUNCTION arena_atualizar_posicoes_cohorte(UUID) TO authenticated;
GRANT EXECUTE ON FUNCTION finalizar_arena_competitiva(UUID) TO authenticated;
GRANT EXECUTE ON FUNCTION obter_ranking_arena() TO authenticated;
