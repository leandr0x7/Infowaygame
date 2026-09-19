-- Enunciados grandes (>3 linhas) saem do fácil e só entram na Arena após 1000 PA.
-- Sem marca de nível: intermediário (não vaza no modo Básico).

COMMENT ON FUNCTION public.arena_competicao_redes_min_pa() IS
  'PA mínimos na temporada para Q8 de redes na Competição e para enunciados grandes (Competição, Treino, Duelo, Sala).';

CREATE OR REPLACE FUNCTION public.arena_pa_temporada(p_profile_id uuid)
RETURNS integer
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path TO 'public'
AS $$
  SELECT coalesce((
    SELECT r.pontos_temporada
    FROM public.arena_ranking r
    WHERE r.profile_id = p_profile_id
      AND r.temporada_id = (SELECT t.id FROM public.arena_temporada_ativa() t)
    LIMIT 1
  ), 0);
$$;

CREATE OR REPLACE FUNCTION public.arena_aluno_liberou_enunciado_grande(p_profile_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path TO 'public'
AS $$
  SELECT public.arena_pa_temporada(p_profile_id) >= public.arena_competicao_redes_min_pa();
$$;

COMMENT ON FUNCTION public.arena_aluno_liberou_enunciado_grande(uuid) IS
  'True se o aluno tem ≥ 1000 PA na temporada ativa e pode receber enunciados grandes na Arena.';

GRANT EXECUTE ON FUNCTION public.arena_pa_temporada(uuid) TO authenticated;
GRANT EXECUTE ON FUNCTION public.arena_aluno_liberou_enunciado_grande(uuid) TO authenticated;

-- Textão marcado como básico → médio (Treino/Duelo fácil deixam de puxar).
UPDATE public.questoes
SET dificuldade = 'intermediario'
WHERE dificuldade = 'basico'
  AND tipo IS DISTINCT FROM 'pratica_windows'
  AND public.arena_enunciado_e_grande(enunciado);

-- Sem nível: médio (não entra no filtro = basico).
UPDATE public.questoes
SET dificuldade = 'intermediario'
WHERE dificuldade IS NULL
  AND tipo IS DISTINCT FROM 'pratica_windows';

-- ---------------------------------------------------------------------------
-- Treino
-- ---------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.arena_questoes(
  p_dificuldade text DEFAULT NULL,
  p_limit integer DEFAULT 10,
  p_incluir_avancada boolean DEFAULT false
)
RETURNS TABLE (
  id uuid,
  enunciado text,
  tipo questao_tipo,
  explicacao text,
  ilustracao text,
  dificuldade text,
  imagem_url text,
  imagem_legenda text,
  alternativas jsonb
)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path TO 'public'
AS $$
  WITH constants AS MATERIALIZED (
    SELECT
      public.arena_tipos_questao() AS tipos,
      public.arena_quiz_ids_fora_duelo() AS quizzes_excluidos,
      public.arena_aluno_liberou_enunciado_grande(auth.uid()) AS grandes_ok
  )
  SELECT
    q.id,
    q.enunciado,
    q.tipo,
    q.explicacao,
    q.ilustracao,
    q.dificuldade,
    q.imagem_url,
    q.imagem_legenda,
    coalesce(
      (
        SELECT jsonb_agg(jsonb_build_object(
            'id', a.id, 'texto', a.texto, 'correta', a.correta, 'ordem', a.ordem
          ) ORDER BY a.ordem)
        FROM public.alternativas a
        WHERE a.questao_id = q.id
      ),
      '[]'::jsonb
    ) AS alternativas
  FROM public.questoes q
  CROSS JOIN constants c
  WHERE q.tipo::text = ANY (c.tipos)
    AND q.dificuldade IN ('basico', 'intermediario', 'avancado')
    AND (p_dificuldade IS NULL OR q.dificuldade = p_dificuldade)
    AND (
      p_incluir_avancada
      OR coalesce(q.trilha_slug, '') <> 'informatica_avancada'
    )
    AND q.quiz_id <> ALL (c.quizzes_excluidos)
    AND NOT (
      coalesce(q.trilha_slug, '') = 'ipd'
      AND public.arena_enunciado_ipd_avancado(q.enunciado)
    )
    AND (
      NOT public.arena_enunciado_e_grande(q.enunciado)
      OR (
        c.grandes_ok
        AND p_dificuldade IS DISTINCT FROM 'basico'
      )
    )
    AND EXISTS (SELECT 1 FROM public.alternativas a WHERE a.questao_id = q.id)
  ORDER BY random()
  LIMIT greatest(p_limit, 1);
$$;

GRANT EXECUTE ON FUNCTION public.arena_questoes(text, integer, boolean) TO authenticated;

-- ---------------------------------------------------------------------------
-- Duelo / Sala (4º arg: NULL = usa PA de quem chama)
-- ---------------------------------------------------------------------------
DROP FUNCTION IF EXISTS public.arena_questoes_por_trilha(text, integer, text);

CREATE FUNCTION public.arena_questoes_por_trilha(
  p_trilha_slug text,
  p_limit integer DEFAULT 8,
  p_dificuldade text DEFAULT NULL,
  p_excluir_grandes boolean DEFAULT NULL
)
RETURNS TABLE (
  id uuid,
  enunciado text,
  tipo questao_tipo,
  explicacao text,
  ilustracao text,
  dificuldade text,
  imagem_url text,
  imagem_legenda text,
  alternativas jsonb
)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path TO 'public'
AS $$
  WITH constants AS MATERIALIZED (
    SELECT
      public.arena_tipos_questao() AS tipos,
      public.arena_quiz_ids_fora_duelo() AS quizzes_excluidos,
      coalesce(
        p_excluir_grandes,
        NOT public.arena_aluno_liberou_enunciado_grande(auth.uid())
      ) AS excluir_grandes
  )
  SELECT
    q.id,
    q.enunciado,
    q.tipo,
    q.explicacao,
    q.ilustracao,
    q.dificuldade,
    q.imagem_url,
    q.imagem_legenda,
    coalesce(
      (
        SELECT jsonb_agg(
          jsonb_build_object(
            'id', a.id,
            'texto', a.texto,
            'correta', a.correta,
            'ordem', a.ordem
          )
          ORDER BY a.ordem
        )
        FROM public.alternativas a
        WHERE a.questao_id = q.id
      ),
      '[]'::jsonb
    )
  FROM public.questoes q
  CROSS JOIN constants c
  WHERE coalesce(q.trilha_slug, '') = p_trilha_slug
    AND q.tipo::text = ANY (c.tipos)
    AND q.dificuldade IN ('basico', 'intermediario', 'avancado')
    AND (p_dificuldade IS NULL OR q.dificuldade = p_dificuldade)
    AND q.quiz_id <> ALL (c.quizzes_excluidos)
    AND NOT (
      p_trilha_slug = 'ipd'
      AND public.arena_enunciado_ipd_avancado(q.enunciado)
    )
    AND (
      NOT public.arena_enunciado_e_grande(q.enunciado)
      OR (
        NOT c.excluir_grandes
        AND p_dificuldade IS DISTINCT FROM 'basico'
      )
    )
    AND EXISTS (
      SELECT 1 FROM public.alternativas a WHERE a.questao_id = q.id
    )
  ORDER BY random()
  LIMIT greatest(p_limit, 1);
$$;

GRANT EXECUTE ON FUNCTION public.arena_questoes_por_trilha(text, integer, text, boolean)
  TO authenticated;

-- ---------------------------------------------------------------------------
-- Competição: pool misto sem textão até 1000 PA
-- ---------------------------------------------------------------------------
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
  v_grandes_ok boolean;
BEGIN
  IF p_profile_id IS NULL THEN
    RAISE EXCEPTION 'Perfil inválido';
  END IF;
  IF p_pool IS DISTINCT FROM 'mistas' AND p_pool IS DISTINCT FROM 'redes' THEN
    RAISE EXCEPTION 'Pool inválido';
  END IF;

  v_grandes_ok := public.arena_aluno_liberou_enunciado_grande(p_profile_id);

  IF p_pool = 'mistas' THEN
    FOR v_id IN
      SELECT p.id
      FROM public.arena_competicao_ids_pool_mistas() AS p(id)
      JOIN public.questoes q ON q.id = p.id
      WHERE NOT EXISTS (
        SELECT 1
        FROM public.arena_competicao_visto v
        WHERE v.profile_id = p_profile_id
          AND v.questao_id = p.id
          AND v.pool = 'mistas'
      )
        AND (
          v_grandes_ok
          OR NOT public.arena_enunciado_e_grande(q.enunciado)
        )
      ORDER BY random()
      LIMIT v_need
    LOOP
      v_picked := array_append(v_picked, v_id);
    END LOOP;
  ELSE
    FOR v_id IN
      SELECT p.id
      FROM public.arena_competicao_ids_pool_redes() AS p(id)
      WHERE NOT EXISTS (
        SELECT 1
        FROM public.arena_competicao_visto v
        WHERE v.profile_id = p_profile_id
          AND v.questao_id = p.id
          AND v.pool = 'redes'
      )
      ORDER BY random()
      LIMIT v_need
    LOOP
      v_picked := array_append(v_picked, v_id);
    END LOOP;
  END IF;

  IF coalesce(cardinality(v_picked), 0) < v_need THEN
    DELETE FROM public.arena_competicao_visto
    WHERE profile_id = p_profile_id
      AND pool = p_pool;

    v_faltam := v_need - coalesce(cardinality(v_picked), 0);

    IF p_pool = 'mistas' THEN
      FOR v_id IN
        SELECT p.id
        FROM public.arena_competicao_ids_pool_mistas() AS p(id)
        JOIN public.questoes q ON q.id = p.id
        WHERE NOT (p.id = ANY (v_picked))
          AND (
            v_grandes_ok
            OR NOT public.arena_enunciado_e_grande(q.enunciado)
          )
        ORDER BY random()
        LIMIT v_faltam
      LOOP
        v_picked := array_append(v_picked, v_id);
      END LOOP;
    ELSE
      FOR v_id IN
        SELECT p.id
        FROM public.arena_competicao_ids_pool_redes() AS p(id)
        WHERE NOT (p.id = ANY (v_picked))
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

  INSERT INTO public.arena_competicao_visto (profile_id, questao_id, pool, visto_em)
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
  JOIN public.questoes q ON q.id = x.qid
  ORDER BY x.ord;
END;
$$;

GRANT EXECUTE ON FUNCTION public.arena_competicao_sortear(uuid, text, integer) TO authenticated;

-- ---------------------------------------------------------------------------
-- Duelo 1x1: textão só se os dois tiverem ≥ 1000 PA
-- ---------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.criar_duelo(
  p_desafiante_id uuid,
  p_trilha_slug text,
  p_dificuldade text DEFAULT NULL,
  p_convite_id uuid DEFAULT NULL
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public', 'pg_temp'
AS $$
DECLARE
  v_uid UUID := auth.uid();
  v_sala_id UUID;
  v_count INTEGER;
  q RECORD;
  v_ordem INTEGER := 0;
  v_questoes JSONB := '[]'::JSONB;
  v_tempo INTEGER;
  v_dificuldade TEXT;
  v_excluir_grandes BOOLEAN;
  v_convite public.duelo_convites%ROWTYPE;
BEGIN
  IF v_uid IS NULL THEN RAISE EXCEPTION 'Não autenticado'; END IF;
  IF p_convite_id IS NULL THEN RAISE EXCEPTION 'Convite obrigatório'; END IF;

  SELECT * INTO v_convite
  FROM public.duelo_convites
  WHERE id = p_convite_id
  FOR UPDATE;

  IF NOT FOUND
    OR v_convite.para_id <> v_uid
    OR v_convite.de_id <> p_desafiante_id
  THEN
    RAISE EXCEPTION 'Convite inválido';
  END IF;

  IF v_convite.status = 'aceito' AND v_convite.sala_id IS NOT NULL THEN
    RETURN jsonb_build_object(
      'sala_id', v_convite.sala_id,
      'trilha_slug', v_convite.trilha_slug,
      'dificuldade', v_convite.dificuldade,
      'desafiante_id', v_convite.de_id,
      'desafiado_id', v_uid,
      'ja_criado', true
    );
  END IF;

  IF v_convite.status <> 'pendente' THEN
    RAISE EXCEPTION 'Convite não está mais disponível';
  END IF;
  IF v_convite.expira_em < clock_timestamp() THEN
    UPDATE public.duelo_convites
    SET status = 'expirado'
    WHERE id = p_convite_id;
    RAISE EXCEPTION 'Convite expirado';
  END IF;

  p_desafiante_id := v_convite.de_id;
  p_trilha_slug := v_convite.trilha_slug;
  p_dificuldade := v_convite.dificuldade;

  IF NOT public.amizade_aceita_entre(v_uid, p_desafiante_id) THEN
    RAISE EXCEPTION 'Vocês precisam ser amigos para duelar';
  END IF;
  IF NOT EXISTS (
    SELECT 1 FROM public.trilhas
    WHERE slug = p_trilha_slug AND ativo = true
  ) THEN
    RAISE EXCEPTION 'Assunto inválido';
  END IF;
  IF p_trilha_slug = 'informatica_avancada'
    AND (
      NOT public.aluno_concluiu_fase1(v_uid)
      OR NOT public.aluno_concluiu_fase1(p_desafiante_id)
    )
  THEN
    RAISE EXCEPTION 'Informática avançada ainda está bloqueada';
  END IF;

  IF p_dificuldade IS NULL
    OR btrim(p_dificuldade) = ''
    OR lower(p_dificuldade) = 'aleatorio'
  THEN
    v_dificuldade := NULL;
  ELSIF p_dificuldade IN ('basico', 'intermediario', 'avancado') THEN
    v_dificuldade := p_dificuldade;
  ELSE
    RAISE EXCEPTION 'Nível inválido';
  END IF;

  v_excluir_grandes := NOT (
    public.arena_aluno_liberou_enunciado_grande(v_uid)
    AND public.arena_aluno_liberou_enunciado_grande(p_desafiante_id)
  );

  PERFORM pg_advisory_xact_lock(
    hashtextextended(least(v_uid::TEXT, p_desafiante_id::TEXT), 0)
  );
  PERFORM pg_advisory_xact_lock(
    hashtextextended(greatest(v_uid::TEXT, p_desafiante_id::TEXT), 0)
  );

  IF EXISTS (
    SELECT 1
    FROM public.duelo_salas s
    WHERE s.status IN ('aguardando', 'ativo')
      AND (
        v_uid IN (s.desafiante_id, s.desafiado_id)
        OR p_desafiante_id IN (s.desafiante_id, s.desafiado_id)
      )
  ) THEN
    RAISE EXCEPTION 'Um dos jogadores já está em outro duelo';
  END IF;

  SELECT count(*) INTO v_count
  FROM public.arena_questoes_por_trilha(
    p_trilha_slug,
    8,
    v_dificuldade,
    v_excluir_grandes
  );
  IF v_count < 8 THEN
    RAISE EXCEPTION 'Não há perguntas suficientes para este assunto e nível';
  END IF;

  INSERT INTO public.duelo_salas (
    desafiante_id,
    desafiado_id,
    trilha_slug,
    status
  )
  VALUES (p_desafiante_id, v_uid, p_trilha_slug, 'ativo')
  RETURNING id INTO v_sala_id;

  FOR q IN
    SELECT *
    FROM public.arena_questoes_por_trilha(
      p_trilha_slug,
      8,
      v_dificuldade,
      v_excluir_grandes
    )
  LOOP
    v_ordem := v_ordem + 1;
    v_tempo := public.arena_tempo_max_seg(
      q.dificuldade::TEXT,
      q.tipo::TEXT,
      q.enunciado,
      coalesce(nullif(trim(q.imagem_url), ''), '') <> ''
    );

    INSERT INTO public.duelo_questoes (
      sala_id,
      questao_id,
      ordem,
      dificuldade,
      tempo_max_seg
    )
    VALUES (v_sala_id, q.id, v_ordem, q.dificuldade, v_tempo);

    v_questoes := v_questoes || jsonb_build_array(jsonb_build_object(
      'ordem', v_ordem,
      'id', q.id,
      'enunciado', q.enunciado,
      'tipo', q.tipo,
      'explicacao', q.explicacao,
      'ilustracao', q.ilustracao,
      'imagem_url', q.imagem_url,
      'imagem_legenda', q.imagem_legenda,
      'dificuldade', q.dificuldade,
      'tempo_max_seg', v_tempo,
      'alternativas', (
        SELECT coalesce(jsonb_agg(jsonb_build_object(
          'id', a.id,
          'texto', a.texto,
          'ordem', a.ordem
        ) ORDER BY a.ordem), '[]'::JSONB)
        FROM public.alternativas a
        WHERE a.questao_id = q.id
      )
    ));
  END LOOP;

  UPDATE public.duelo_convites
  SET status = 'aceito', sala_id = v_sala_id
  WHERE id = p_convite_id AND status = 'pendente';

  RETURN jsonb_build_object(
    'sala_id', v_sala_id,
    'trilha_slug', p_trilha_slug,
    'dificuldade', v_dificuldade,
    'questoes', v_questoes,
    'desafiante_id', p_desafiante_id,
    'desafiado_id', v_uid
  );
END;
$$;
