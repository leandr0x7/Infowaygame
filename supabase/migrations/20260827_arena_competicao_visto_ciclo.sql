-- Competição: anti-repetição por aluno (ciclo "riscado").
-- Sorteia aleatório só entre questões ainda não vistas naquele pool.
-- Quando o pool acaba, limpa o riscado e recomeça (sem repetir na mesma rodada).

CREATE TABLE IF NOT EXISTS public.arena_competicao_visto (
  profile_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  questao_id uuid NOT NULL REFERENCES public.questoes(id) ON DELETE CASCADE,
  pool text NOT NULL CHECK (pool IN ('mistas', 'redes')),
  visto_em timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (profile_id, questao_id)
);

CREATE INDEX IF NOT EXISTS arena_competicao_visto_profile_pool_idx
  ON public.arena_competicao_visto (profile_id, pool);

COMMENT ON TABLE public.arena_competicao_visto IS
  'Questões já exibidas ao aluno na Competição, por pool (mistas / redes). Ciclo reseta quando o pool esgota.';

ALTER TABLE public.arena_competicao_visto ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS arena_competicao_visto_select_own ON public.arena_competicao_visto;
CREATE POLICY arena_competicao_visto_select_own
  ON public.arena_competicao_visto
  FOR SELECT
  TO authenticated
  USING (profile_id = auth.uid());

-- IDs do pool das 7 mistas (mesmos filtros de arena_questoes(..., false))
CREATE OR REPLACE FUNCTION public.arena_competicao_ids_pool_mistas()
RETURNS SETOF uuid
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path TO 'public'
AS $$
  SELECT q.id
  FROM questoes q
  WHERE q.tipo::text = ANY (arena_tipos_questao())
    AND q.dificuldade IN ('basico', 'intermediario', 'avancado')
    AND coalesce(q.trilha_slug, '') <> 'informatica_avancada'
    AND q.quiz_id <> ALL (arena_quiz_ids_fora_duelo())
    AND NOT (
      coalesce(q.trilha_slug, '') = 'ipd'
      AND arena_enunciado_ipd_avancado(q.enunciado)
    )
    AND EXISTS (SELECT 1 FROM alternativas a WHERE a.questao_id = q.id);
$$;

-- IDs do pool da Q8 redes
CREATE OR REPLACE FUNCTION public.arena_competicao_ids_pool_redes()
RETURNS SETOF uuid
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path TO 'public'
AS $$
  SELECT q.id
  FROM questoes q
  WHERE q.quiz_id = ANY (arena_quiz_ids_redes())
    AND q.tipo::text = ANY (arena_tipos_questao())
    AND q.dificuldade IN ('basico', 'intermediario', 'avancado')
    AND EXISTS (SELECT 1 FROM alternativas a WHERE a.questao_id = q.id);
$$;

GRANT EXECUTE ON FUNCTION public.arena_competicao_ids_pool_mistas() TO authenticated;
GRANT EXECUTE ON FUNCTION public.arena_competicao_ids_pool_redes() TO authenticated;

-- Sorteia N questões do pool, sem repetir até esgotar; depois reseta o ciclo.
CREATE OR REPLACE FUNCTION public.arena_competicao_sortear(
  p_profile_id uuid,
  p_pool text,
  p_limit integer
)
RETURNS TABLE (
  id uuid,
  enunciado text,
  tipo questao_tipo,
  explicacao text,
  ilustracao text,
  dificuldade text,
  imagem_url text,
  imagem_legenda text
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  v_need int := greatest(coalesce(p_limit, 1), 1);
  v_picked uuid[] := '{}'::uuid[];
  v_id uuid;
  v_faltam int;
BEGIN
  IF p_profile_id IS NULL THEN
    RAISE EXCEPTION 'Perfil inválido';
  END IF;
  IF p_pool IS DISTINCT FROM 'mistas' AND p_pool IS DISTINCT FROM 'redes' THEN
    RAISE EXCEPTION 'Pool inválido';
  END IF;

  -- Fase 1: só não riscadas
  IF p_pool = 'mistas' THEN
    FOR v_id IN
      SELECT pid
      FROM arena_competicao_ids_pool_mistas() AS pid
      WHERE NOT EXISTS (
        SELECT 1
        FROM arena_competicao_visto v
        WHERE v.profile_id = p_profile_id
          AND v.questao_id = pid
          AND v.pool = 'mistas'
      )
      ORDER BY random()
      LIMIT v_need
    LOOP
      v_picked := array_append(v_picked, v_id);
    END LOOP;
  ELSE
    FOR v_id IN
      SELECT pid
      FROM arena_competicao_ids_pool_redes() AS pid
      WHERE NOT EXISTS (
        SELECT 1
        FROM arena_competicao_visto v
        WHERE v.profile_id = p_profile_id
          AND v.questao_id = pid
          AND v.pool = 'redes'
      )
      ORDER BY random()
      LIMIT v_need
    LOOP
      v_picked := array_append(v_picked, v_id);
    END LOOP;
  END IF;

  -- Fase 2: pool esgotado (ou quase) → limpa riscado e completa sem repetir na rodada
  IF coalesce(cardinality(v_picked), 0) < v_need THEN
    DELETE FROM arena_competicao_visto
    WHERE profile_id = p_profile_id
      AND pool = p_pool;

    v_faltam := v_need - coalesce(cardinality(v_picked), 0);

    IF p_pool = 'mistas' THEN
      FOR v_id IN
        SELECT pid
        FROM arena_competicao_ids_pool_mistas() AS pid
        WHERE NOT (pid = ANY (v_picked))
        ORDER BY random()
        LIMIT v_faltam
      LOOP
        v_picked := array_append(v_picked, v_id);
      END LOOP;
    ELSE
      FOR v_id IN
        SELECT pid
        FROM arena_competicao_ids_pool_redes() AS pid
        WHERE NOT (pid = ANY (v_picked))
        ORDER BY random()
        LIMIT v_faltam
      LOOP
        v_picked := array_append(v_picked, v_id);
      END LOOP;
    END IF;
  END IF;

  IF coalesce(cardinality(v_picked), 0) < v_need THEN
    RAISE EXCEPTION 'Não há perguntas suficientes no pool %', p_pool;
  END IF;

  INSERT INTO arena_competicao_visto (profile_id, questao_id, pool, visto_em)
  SELECT p_profile_id, x.qid, p_pool, now()
  FROM unnest(v_picked) AS x(qid)
  ON CONFLICT (profile_id, questao_id) DO UPDATE
    SET pool = EXCLUDED.pool,
        visto_em = EXCLUDED.visto_em;

  RETURN QUERY
  SELECT
    q.id,
    q.enunciado,
    q.tipo,
    q.explicacao,
    q.ilustracao,
    q.dificuldade,
    q.imagem_url,
    q.imagem_legenda
  FROM unnest(v_picked) WITH ORDINALITY AS x(qid, ord)
  JOIN questoes q ON q.id = x.qid
  ORDER BY x.ord;
END;
$$;

GRANT EXECUTE ON FUNCTION public.arena_competicao_sortear(uuid, text, integer) TO authenticated;

-- Backfill: questões já usadas em partidas competitivas entram riscadas
INSERT INTO public.arena_competicao_visto (profile_id, questao_id, pool, visto_em)
SELECT DISTINCT ON (p.profile_id, qp.questao_id)
  p.profile_id,
  qp.questao_id,
  CASE
    WHEN q.quiz_id = ANY (arena_quiz_ids_redes()) THEN 'redes'
    ELSE 'mistas'
  END AS pool,
  coalesce(p.finalizada_em, p.iniciada_em, now()) AS visto_em
FROM arena_partidas p
JOIN arena_questoes_partida qp ON qp.partida_id = p.id
JOIN questoes q ON q.id = qp.questao_id
WHERE p.modo = 'competitivo'
ORDER BY p.profile_id, qp.questao_id, coalesce(p.finalizada_em, p.iniciada_em, now()) DESC
ON CONFLICT (profile_id, questao_id) DO NOTHING;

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
  FROM arena_competicao_ids_pool_redes();

  IF v_redes_count < 1 THEN
    RAISE EXCEPTION 'Não há perguntas de redes disponíveis para a competição';
  END IF;

  v_ranking := arena_garantir_ranking(v_uid);

  INSERT INTO arena_partidas (profile_id, temporada_id, modo, questoes_total)
  VALUES (v_uid, v_temp.id, 'competitivo', 8)
  RETURNING id INTO v_partida_id;

  FOR v_q IN
    SELECT * FROM arena_competicao_sortear(v_uid, 'mistas', 7)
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

  IF v_ordem < 7 THEN
    RAISE EXCEPTION 'Não há perguntas suficientes para competir';
  END IF;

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

GRANT EXECUTE ON FUNCTION public.iniciar_arena_competitiva() TO authenticated;
