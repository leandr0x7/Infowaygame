-- Competição: até 500 PA só fácil e médio, para o aluno subir com mais facilidade.

CREATE OR REPLACE FUNCTION public.arena_competicao_avancado_min_pa()
RETURNS integer
LANGUAGE sql
IMMUTABLE
AS $$
  SELECT 500;
$$;

COMMENT ON FUNCTION public.arena_competicao_avancado_min_pa() IS
  'PA mínimos na temporada para a Competição sortear questões avançadas (difícil). Abaixo disso: só básico e intermediário.';

CREATE OR REPLACE FUNCTION public.arena_aluno_liberou_avancado_competicao(p_profile_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path TO 'public'
AS $$
  SELECT public.arena_pa_temporada(p_profile_id) >= public.arena_competicao_avancado_min_pa();
$$;

GRANT EXECUTE ON FUNCTION public.arena_competicao_avancado_min_pa() TO authenticated;
GRANT EXECUTE ON FUNCTION public.arena_aluno_liberou_avancado_competicao(uuid) TO authenticated;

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
  v_avancado_ok boolean;
BEGIN
  IF p_profile_id IS NULL THEN
    RAISE EXCEPTION 'Perfil inválido';
  END IF;
  IF p_pool IS DISTINCT FROM 'mistas' AND p_pool IS DISTINCT FROM 'redes' THEN
    RAISE EXCEPTION 'Pool inválido';
  END IF;

  v_grandes_ok := public.arena_aluno_liberou_enunciado_grande(p_profile_id);
  v_avancado_ok := public.arena_aluno_liberou_avancado_competicao(p_profile_id);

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
        AND (
          v_avancado_ok
          OR q.dificuldade IS DISTINCT FROM 'avancado'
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
          AND (
            v_avancado_ok
            OR q.dificuldade IS DISTINCT FROM 'avancado'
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
