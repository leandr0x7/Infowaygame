-- Evita reavaliar helpers SECURITY DEFINER para cada questão candidata.
-- Em ~900 questões, arena_quiz_ids_fora_duelo() por linha gerava mais de
-- 1,2 milhão de buffer hits e ~2,7 s por sorteio.

CREATE OR REPLACE FUNCTION public.arena_competicao_ids_pool_mistas()
RETURNS SETOF UUID
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  WITH constants AS MATERIALIZED (
    SELECT
      public.arena_tipos_questao() AS tipos,
      public.arena_quiz_ids_fora_duelo() AS quizzes_excluidos
  )
  SELECT q.id
  FROM public.questoes q
  CROSS JOIN constants c
  WHERE q.tipo::TEXT = ANY (c.tipos)
    AND q.dificuldade IN ('basico', 'intermediario', 'avancado')
    AND coalesce(q.trilha_slug, '') <> 'informatica_avancada'
    AND q.quiz_id <> ALL (c.quizzes_excluidos)
    AND NOT (
      coalesce(q.trilha_slug, '') = 'ipd'
      AND public.arena_enunciado_ipd_avancado(q.enunciado)
    )
    AND EXISTS (
      SELECT 1 FROM public.alternativas a WHERE a.questao_id = q.id
    );
$$;

CREATE OR REPLACE FUNCTION public.arena_competicao_ids_pool_redes()
RETURNS SETOF UUID
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  WITH constants AS MATERIALIZED (
    SELECT
      public.arena_tipos_questao() AS tipos,
      public.arena_quiz_ids_redes() AS quizzes_redes
  )
  SELECT q.id
  FROM public.questoes q
  CROSS JOIN constants c
  WHERE q.quiz_id = ANY (c.quizzes_redes)
    AND q.tipo::TEXT = ANY (c.tipos)
    AND q.dificuldade IN ('basico', 'intermediario', 'avancado')
    AND EXISTS (
      SELECT 1 FROM public.alternativas a WHERE a.questao_id = q.id
    );
$$;

CREATE OR REPLACE FUNCTION public.arena_questoes_por_trilha(
  p_trilha_slug TEXT,
  p_limit INTEGER DEFAULT 8,
  p_dificuldade TEXT DEFAULT NULL
)
RETURNS TABLE (
  id UUID,
  enunciado TEXT,
  tipo questao_tipo,
  explicacao TEXT,
  ilustracao TEXT,
  dificuldade TEXT,
  imagem_url TEXT,
  imagem_legenda TEXT,
  alternativas JSONB
)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  WITH constants AS MATERIALIZED (
    SELECT
      public.arena_tipos_questao() AS tipos,
      public.arena_quiz_ids_fora_duelo() AS quizzes_excluidos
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
      '[]'::JSONB
    )
  FROM public.questoes q
  CROSS JOIN constants c
  WHERE coalesce(q.trilha_slug, '') = p_trilha_slug
    AND q.tipo::TEXT = ANY (c.tipos)
    AND q.dificuldade IN ('basico', 'intermediario', 'avancado')
    AND (p_dificuldade IS NULL OR q.dificuldade = p_dificuldade)
    AND q.quiz_id <> ALL (c.quizzes_excluidos)
    AND NOT (
      p_trilha_slug = 'ipd'
      AND public.arena_enunciado_ipd_avancado(q.enunciado)
    )
    AND EXISTS (
      SELECT 1 FROM public.alternativas a WHERE a.questao_id = q.id
    )
  ORDER BY random()
  LIMIT greatest(p_limit, 1);
$$;

GRANT EXECUTE ON FUNCTION public.arena_competicao_ids_pool_mistas()
  TO authenticated;
GRANT EXECUTE ON FUNCTION public.arena_competicao_ids_pool_redes()
  TO authenticated;
GRANT EXECUTE ON FUNCTION public.arena_questoes_por_trilha(TEXT, INTEGER, TEXT)
  TO authenticated;
