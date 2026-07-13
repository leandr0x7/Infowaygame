-- Tempos da Arena Competição (e Duelo, mesma função compartilhada):
-- fácil/médio = 25s, difícil = 30s, ordenacao_blocos = 32s.

DROP FUNCTION IF EXISTS public.arena_tempo_max_seg(text);

CREATE OR REPLACE FUNCTION public.arena_tempo_max_seg(
  p_dificuldade text,
  p_tipo text DEFAULT NULL
)
RETURNS integer
LANGUAGE sql
IMMUTABLE
AS $$
  SELECT CASE
    WHEN p_tipo = 'ordenacao_blocos' THEN 32
    WHEN p_dificuldade = 'avancado' THEN 30
    ELSE 25
  END;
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
    v_tempo := arena_tempo_max_seg(q.dificuldade, q.tipo);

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

  UPDATE arena_partidas SET questoes_total = v_ordem WHERE id = v_partida_id;

  RETURN jsonb_build_object(
    'partida_id', v_partida_id,
    'temporada_slug', v_temp.slug,
    'questoes', v_questoes
  );
END;
$$;

-- Mesma regra de tempo no Duelo (função compartilhada; ordenacao também precisa de 32s).
CREATE OR REPLACE FUNCTION public.criar_duelo(p_desafiante_id uuid, p_trilha_slug text)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  v_uid UUID;
  v_sala_id UUID;
  v_count INT;
  q RECORD;
  v_ordem INT := 0;
  v_questoes JSONB := '[]'::jsonb;
  v_tempo INT;
BEGIN
  v_uid := auth.uid();
  IF v_uid IS NULL THEN RAISE EXCEPTION 'Não autenticado'; END IF;

  IF p_desafiante_id = v_uid THEN
    RAISE EXCEPTION 'Oponente inválido';
  END IF;

  IF NOT amizade_aceita_entre(v_uid, p_desafiante_id) THEN
    RAISE EXCEPTION 'Vocês precisam ser amigos para duelar';
  END IF;

  IF NOT EXISTS (SELECT 1 FROM trilhas WHERE slug = p_trilha_slug AND ativo = true) THEN
    RAISE EXCEPTION 'Assunto inválido';
  END IF;

  SELECT count(*) INTO v_count
  FROM arena_questoes_por_trilha(p_trilha_slug, 8);

  IF v_count < 8 THEN
    RAISE EXCEPTION 'Não há perguntas suficientes para este assunto';
  END IF;

  INSERT INTO duelo_salas (desafiante_id, desafiado_id, trilha_slug, status)
  VALUES (p_desafiante_id, v_uid, p_trilha_slug, 'ativo')
  RETURNING id INTO v_sala_id;

  FOR q IN SELECT * FROM arena_questoes_por_trilha(p_trilha_slug, 8) LOOP
    v_ordem := v_ordem + 1;
    v_tempo := arena_tempo_max_seg(q.dificuldade, q.tipo);

    INSERT INTO duelo_questoes (sala_id, questao_id, ordem, dificuldade, tempo_max_seg)
    VALUES (v_sala_id, q.id, v_ordem, q.dificuldade, v_tempo);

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

  RETURN jsonb_build_object(
    'sala_id', v_sala_id,
    'trilha_slug', p_trilha_slug,
    'questoes', v_questoes,
    'desafiante_id', p_desafiante_id,
    'desafiado_id', v_uid
  );
END;
$$;
