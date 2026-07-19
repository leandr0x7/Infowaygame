-- Redes (IPD M4) fora de Aprender/Treino/Duelo; só na Competição como última questão.
-- Também expõe resposta_correta nos responders para revisão rápida pós-partida.

CREATE OR REPLACE FUNCTION public.arena_quiz_ids_redes()
RETURNS uuid[]
LANGUAGE sql
IMMUTABLE
AS $$
  SELECT ARRAY[
    'a4a4a4a4-0000-4000-8000-000000000212'::uuid,
    'a4a4a4a4-0000-4000-8000-000000000213'::uuid,
    'a4a4a4a4-0000-4000-8000-000000000214'::uuid,
    'a4a4a4a4-0000-4000-8000-000000000215'::uuid,
    'a4a4a4a4-0000-4000-8000-000000000216'::uuid
  ];
$$;

CREATE OR REPLACE FUNCTION public.arena_texto_resposta_correta(p_questao_id uuid)
RETURNS text
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path TO 'public'
AS $$
  SELECT nullif(
    string_agg(a.texto, ' · ' ORDER BY a.ordem),
    ''
  )
  FROM alternativas a
  WHERE a.questao_id = p_questao_id AND a.correta = true;
$$;

CREATE OR REPLACE FUNCTION public.arena_questoes(
  p_dificuldade TEXT DEFAULT NULL,
  p_limit INT DEFAULT 10,
  p_incluir_avancada BOOLEAN DEFAULT false
)
RETURNS TABLE (
  id UUID,
  enunciado TEXT,
  tipo questao_tipo,
  explicacao TEXT,
  ilustracao TEXT,
  dificuldade TEXT,
  alternativas JSONB
)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT q.id, q.enunciado, q.tipo, q.explicacao, q.ilustracao, q.dificuldade,
    coalesce(
      (SELECT jsonb_agg(jsonb_build_object(
          'id', a.id, 'texto', a.texto, 'correta', a.correta, 'ordem', a.ordem
        ) ORDER BY a.ordem)
       FROM alternativas a WHERE a.questao_id = q.id),
      '[]'::jsonb
    ) AS alternativas
  FROM questoes q
  WHERE q.tipo::text = ANY(arena_tipos_questao())
    AND (p_dificuldade IS NULL OR q.dificuldade = p_dificuldade)
    AND q.dificuldade IN ('basico', 'intermediario', 'avancado')
    AND (
      p_incluir_avancada
      OR coalesce(q.trilha_slug, '') <> 'informatica_avancada'
    )
    AND q.quiz_id <> ALL (arena_quiz_ids_redes())
    AND EXISTS (SELECT 1 FROM alternativas a WHERE a.questao_id = q.id)
  ORDER BY random()
  LIMIT greatest(p_limit, 1);
$$;

CREATE OR REPLACE FUNCTION public.arena_questoes_por_trilha(
  p_trilha_slug TEXT,
  p_limit INT DEFAULT 8
)
RETURNS TABLE (
  id UUID,
  enunciado TEXT,
  tipo questao_tipo,
  explicacao TEXT,
  ilustracao TEXT,
  dificuldade TEXT,
  alternativas JSONB
)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT q.id, q.enunciado, q.tipo, q.explicacao, q.ilustracao, q.dificuldade,
    coalesce(
      (SELECT jsonb_agg(jsonb_build_object(
          'id', a.id, 'texto', a.texto, 'correta', a.correta, 'ordem', a.ordem
        ) ORDER BY a.ordem)
       FROM alternativas a WHERE a.questao_id = q.id),
      '[]'::jsonb
    ) AS alternativas
  FROM questoes q
  WHERE coalesce(q.trilha_slug, '') = p_trilha_slug
    AND q.tipo::text = ANY(arena_tipos_questao())
    AND q.dificuldade IN ('basico', 'intermediario', 'avancado')
    AND q.quiz_id <> ALL (arena_quiz_ids_redes())
    AND EXISTS (SELECT 1 FROM alternativas a WHERE a.questao_id = q.id)
  ORDER BY random()
  LIMIT greatest(p_limit, 1);
$$;

CREATE OR REPLACE FUNCTION public.iniciar_arena_competitiva()
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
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
  v_tempo INT;
  v_redes_count INT;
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

  SELECT count(*) INTO v_redes_count
  FROM questoes q
  WHERE q.quiz_id = ANY (arena_quiz_ids_redes())
    AND q.tipo::text = ANY (arena_tipos_questao())
    AND q.dificuldade IN ('basico', 'intermediario', 'avancado')
    AND EXISTS (SELECT 1 FROM alternativas a WHERE a.questao_id = q.id);

  IF v_redes_count < 1 THEN
    RAISE EXCEPTION 'Não há perguntas de redes disponíveis para a competição';
  END IF;

  v_ranking := arena_garantir_ranking(v_uid);

  INSERT INTO arena_partidas (profile_id, temporada_id, modo, questoes_total)
  VALUES (v_uid, v_temp.id, 'competitivo', 8)
  RETURNING id INTO v_partida_id;

  -- 7 questões gerais (sem redes / sem avançada)
  FOR q IN
    SELECT * FROM arena_questoes(NULL, 7, false)
  LOOP
    v_ordem := v_ordem + 1;
    v_tempo := arena_tempo_max_seg(q.dificuldade::text, q.tipo::text);

    INSERT INTO arena_questoes_partida (partida_id, questao_id, ordem, dificuldade, tempo_max_seg)
    VALUES (v_partida_id, q.id, v_ordem, q.dificuldade, v_tempo);

    v_questoes := v_questoes || jsonb_build_array(jsonb_build_object(
      'ordem', v_ordem,
      'id', q.id,
      'enunciado', q.enunciado,
      'tipo', q.tipo,
      'explicacao', q.explicacao,
      'ilustracao', q.ilustracao,
      'dificuldade', q.dificuldade,
      'tempo_max_seg', v_tempo,
      'alternativas', (
        SELECT coalesce(jsonb_agg(jsonb_build_object(
          'id', a.id, 'texto', a.texto, 'ordem', a.ordem
        ) ORDER BY a.ordem), '[]'::jsonb)
        FROM alternativas a WHERE a.questao_id = q.id
      )
    ));
  END LOOP;

  IF v_ordem < 7 THEN
    RAISE EXCEPTION 'Não há perguntas suficientes para competir';
  END IF;

  -- 1 questão de redes como última
  FOR q IN
    SELECT
      q.id,
      q.enunciado,
      q.tipo,
      q.explicacao,
      q.ilustracao,
      q.dificuldade
    FROM questoes q
    WHERE q.quiz_id = ANY (arena_quiz_ids_redes())
      AND q.tipo::text = ANY (arena_tipos_questao())
      AND q.dificuldade IN ('basico', 'intermediario', 'avancado')
      AND EXISTS (SELECT 1 FROM alternativas a WHERE a.questao_id = q.id)
    ORDER BY random()
    LIMIT 1
  LOOP
    v_ordem := v_ordem + 1;
    v_tempo := arena_tempo_max_seg(q.dificuldade::text, q.tipo::text);

    INSERT INTO arena_questoes_partida (partida_id, questao_id, ordem, dificuldade, tempo_max_seg)
    VALUES (v_partida_id, q.id, v_ordem, q.dificuldade, v_tempo);

    v_questoes := v_questoes || jsonb_build_array(jsonb_build_object(
      'ordem', v_ordem,
      'id', q.id,
      'enunciado', q.enunciado,
      'tipo', q.tipo,
      'explicacao', q.explicacao,
      'ilustracao', q.ilustracao,
      'dificuldade', q.dificuldade,
      'tempo_max_seg', v_tempo,
      'alternativas', (
        SELECT coalesce(jsonb_agg(jsonb_build_object(
          'id', a.id, 'texto', a.texto, 'ordem', a.ordem
        ) ORDER BY a.ordem), '[]'::jsonb)
        FROM alternativas a WHERE a.questao_id = q.id
      )
    ));
  END LOOP;

  IF v_ordem <> 8 THEN
    RAISE EXCEPTION 'Não foi possível montar a rodada competitiva';
  END IF;

  UPDATE arena_partidas SET questoes_total = v_ordem WHERE id = v_partida_id;

  RETURN jsonb_build_object(
    'partida_id', v_partida_id,
    'temporada_slug', v_temp.slug,
    'questoes', v_questoes
  );
END;
$$;

CREATE OR REPLACE FUNCTION public.responder_arena_competitiva(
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
    'explicacao', (SELECT explicacao FROM questoes WHERE id = v_qp.questao_id),
    'resposta_correta', arena_texto_resposta_correta(v_qp.questao_id)
  );
END;
$$;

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
    'explicacao', (SELECT explicacao FROM questoes WHERE id = v_dq.questao_id),
    'resposta_correta', arena_texto_resposta_correta(v_dq.questao_id)
  );
END;
$$;
