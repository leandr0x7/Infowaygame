-- Competição: pergunta de redes (Q8) só após 1000 PA na temporada.
-- Abaixo disso: 8 questões mistas (sem redes).

CREATE OR REPLACE FUNCTION public.arena_competicao_redes_min_pa()
RETURNS integer
LANGUAGE sql
IMMUTABLE
AS $$
  SELECT 1000;
$$;

COMMENT ON FUNCTION public.arena_competicao_redes_min_pa() IS
  'PA mínimos na temporada para liberar a Q8 de redes na Competição.';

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
  v_q RECORD;
  v_ordem INT := 0;
  v_questoes JSONB := '[]'::jsonb;
  v_tempo INT;
  v_redes_count INT;
  v_pa INT := 0;
  v_incluir_redes BOOLEAN := false;
  v_mistas_n INT := 8;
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
  v_pa := coalesce(v_ranking.pontos_temporada, 0);
  v_incluir_redes := v_pa >= public.arena_competicao_redes_min_pa();
  v_mistas_n := CASE WHEN v_incluir_redes THEN 7 ELSE 8 END;

  IF v_incluir_redes THEN
    SELECT count(*) INTO v_redes_count
    FROM arena_competicao_ids_pool_redes();

    IF v_redes_count < 1 THEN
      RAISE EXCEPTION 'Não há perguntas de redes disponíveis para a competição';
    END IF;
  END IF;

  INSERT INTO arena_partidas (profile_id, temporada_id, modo, questoes_total)
  VALUES (v_uid, v_temp.id, 'competitivo', 8)
  RETURNING id INTO v_partida_id;

  FOR v_q IN
    SELECT * FROM arena_competicao_sortear(v_uid, 'mistas', v_mistas_n)
  LOOP
    v_ordem := v_ordem + 1;
    v_tempo := arena_tempo_max_seg(
      v_q.dificuldade::text,
      v_q.tipo::text,
      v_q.enunciado,
      coalesce(nullif(trim(v_q.imagem_url), ''), '') <> ''
    );

    INSERT INTO arena_questoes_partida (partida_id, questao_id, ordem, dificuldade, tempo_max_seg)
    VALUES (v_partida_id, v_q.id, v_ordem, v_q.dificuldade, v_tempo);

    v_questoes := v_questoes || jsonb_build_array(jsonb_build_object(
      'ordem', v_ordem,
      'id', v_q.id,
      'enunciado', v_q.enunciado,
      'tipo', v_q.tipo,
      'explicacao', v_q.explicacao,
      'ilustracao', v_q.ilustracao,
      'imagem_url', v_q.imagem_url,
      'imagem_legenda', v_q.imagem_legenda,
      'dificuldade', v_q.dificuldade,
      'tempo_max_seg', v_tempo,
      'alternativas', (
        SELECT coalesce(jsonb_agg(jsonb_build_object(
          'id', a.id, 'texto', a.texto, 'ordem', a.ordem
        ) ORDER BY a.ordem), '[]'::jsonb)
        FROM alternativas a WHERE a.questao_id = v_q.id
      )
    ));
  END LOOP;

  IF v_ordem < v_mistas_n THEN
    RAISE EXCEPTION 'Não há perguntas suficientes para competir';
  END IF;

  IF v_incluir_redes THEN
    FOR v_q IN
      SELECT * FROM arena_competicao_sortear(v_uid, 'redes', 1)
    LOOP
      v_ordem := v_ordem + 1;
      v_tempo := arena_tempo_max_seg(
        v_q.dificuldade::text,
        v_q.tipo::text,
        v_q.enunciado,
        coalesce(nullif(trim(v_q.imagem_url), ''), '') <> ''
      );

      INSERT INTO arena_questoes_partida (partida_id, questao_id, ordem, dificuldade, tempo_max_seg)
      VALUES (v_partida_id, v_q.id, v_ordem, v_q.dificuldade, v_tempo);

      v_questoes := v_questoes || jsonb_build_array(jsonb_build_object(
        'ordem', v_ordem,
        'id', v_q.id,
        'enunciado', v_q.enunciado,
        'tipo', v_q.tipo,
        'explicacao', v_q.explicacao,
        'ilustracao', v_q.ilustracao,
        'imagem_url', v_q.imagem_url,
        'imagem_legenda', v_q.imagem_legenda,
        'dificuldade', v_q.dificuldade,
        'tempo_max_seg', v_tempo,
        'alternativas', (
          SELECT coalesce(jsonb_agg(jsonb_build_object(
            'id', a.id, 'texto', a.texto, 'ordem', a.ordem
          ) ORDER BY a.ordem), '[]'::jsonb)
          FROM alternativas a WHERE a.questao_id = v_q.id
        )
      ));
    END LOOP;
  END IF;

  IF v_ordem <> 8 THEN
    RAISE EXCEPTION 'Não foi possível montar a rodada competitiva';
  END IF;

  UPDATE arena_partidas SET questoes_total = v_ordem WHERE id = v_partida_id;

  RETURN jsonb_build_object(
    'partida_id', v_partida_id,
    'temporada_slug', v_temp.slug,
    'questoes', v_questoes,
    'inclui_redes', v_incluir_redes,
    'redes_min_pa', public.arena_competicao_redes_min_pa(),
    'pontos_temporada', v_pa
  );
END;
$$;

GRANT EXECUTE ON FUNCTION public.iniciar_arena_competitiva() TO authenticated;
GRANT EXECUTE ON FUNCTION public.arena_competicao_redes_min_pa() TO authenticated;
