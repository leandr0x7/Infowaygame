-- Corrige bloqueio "partida em andamento" por partidas órfãs no banco

-- Encerra partidas competitivas stale (abandonadas no navegador / aba fechada)
CREATE OR REPLACE FUNCTION arena_encerrar_partidas_competitivas_stale(p_uid UUID)
RETURNS INT
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_partida_id UUID;
  v_count INT := 0;
BEGIN
  FOR v_partida_id IN
    SELECT p.id
    FROM arena_partidas p
    WHERE p.profile_id = p_uid
      AND p.finalizada_em IS NULL
      AND p.modo = 'competitivo'
      AND (
        p.iniciada_em < now() - INTERVAL '20 minutes'
        OR (
          p.iniciada_em < now() - INTERVAL '2 minutes'
          AND NOT EXISTS (
            SELECT 1 FROM arena_respostas_partida r WHERE r.partida_id = p.id
          )
        )
      )
  LOOP
    PERFORM abandonar_arena_competitiva(v_partida_id);
    v_count := v_count + 1;
  END LOOP;

  RETURN v_count;
END;
$$;

-- Retorna partida competitiva não finalizada (para UI retomar/encerrar)
CREATE OR REPLACE FUNCTION obter_partida_competitiva_pendente()
RETURNS JSONB
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_uid UUID;
  v_row RECORD;
BEGIN
  v_uid := auth.uid();
  IF v_uid IS NULL THEN RAISE EXCEPTION 'Não autenticado'; END IF;

  PERFORM arena_encerrar_partidas_competitivas_stale(v_uid);

  SELECT
    p.id,
    p.iniciada_em,
    p.questoes_total,
    (SELECT count(*)::int FROM arena_respostas_partida r WHERE r.partida_id = p.id) AS respondidas
  INTO v_row
  FROM arena_partidas p
  WHERE p.profile_id = v_uid
    AND p.finalizada_em IS NULL
    AND p.modo = 'competitivo'
  ORDER BY p.iniciada_em DESC
  LIMIT 1;

  IF NOT FOUND THEN
    RETURN jsonb_build_object('pendente', false);
  END IF;

  RETURN jsonb_build_object(
    'pendente', true,
    'partida_id', v_row.id,
    'iniciada_em', v_row.iniciada_em,
    'questoes_total', v_row.questoes_total,
    'respondidas', v_row.respondidas
  );
END;
$$;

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

  -- Libera partidas órfãs (aba fechada, navegação sem "Sair da rodada")
  PERFORM arena_encerrar_partidas_competitivas_stale(v_uid);

  v_hoje := arena_partidas_hoje_count(v_uid);
  IF v_hoje >= 5 THEN
    RAISE EXCEPTION 'Limite diário de 5 rodadas competitivas atingido';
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

GRANT EXECUTE ON FUNCTION obter_partida_competitiva_pendente() TO authenticated;
GRANT EXECUTE ON FUNCTION arena_encerrar_partidas_competitivas_stale(UUID) TO authenticated;
