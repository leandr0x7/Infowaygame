-- Questões de ordenação (colocar em ordem):
--  1) nunca são "básicas": de intermediário para cima (dados + trava para importações futuras)
--  2) em duelo, sala, dinâmica e campeonato entra no máximo UMA por rodada/partida
-- Rodar DEPOIS de 20261007110000 (a sala usa arena_questoes_multi).

UPDATE public.questoes SET dificuldade = 'intermediario'
WHERE tipo::text = 'ordenacao_blocos' AND dificuldade = 'basico';

CREATE OR REPLACE FUNCTION public.questao_ordenacao_nao_basica()
RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  IF NEW.tipo::text = 'ordenacao_blocos' AND NEW.dificuldade = 'basico' THEN
    NEW.dificuldade := 'intermediario';
  END IF;
  RETURN NEW;
END;
$$;
DROP TRIGGER IF EXISTS trg_questao_ordenacao_nao_basica ON public.questoes;
CREATE TRIGGER trg_questao_ordenacao_nao_basica
  BEFORE INSERT OR UPDATE OF tipo, dificuldade ON public.questoes
  FOR EACH ROW EXECUTE FUNCTION public.questao_ordenacao_nao_basica();

-- Sorteio por trilha: no máximo 1 ordenação no resultado
CREATE OR REPLACE FUNCTION public.arena_questoes_por_trilha(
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
  ),
  base AS (
    SELECT
      q.id AS q_id, q.enunciado AS q_enunciado, q.tipo AS q_tipo, q.explicacao AS q_explicacao,
      q.ilustracao AS q_ilustracao, q.dificuldade AS q_dificuldade,
      q.imagem_url AS q_imagem_url, q.imagem_legenda AS q_imagem_legenda,
      coalesce(
        (
          SELECT jsonb_agg(
            jsonb_build_object('id', a.id, 'texto', a.texto, 'correta', a.correta, 'ordem', a.ordem)
            ORDER BY a.ordem
          )
          FROM public.alternativas a
          WHERE a.questao_id = q.id
        ),
        '[]'::jsonb
      ) AS q_alternativas,
      random() AS r
    FROM public.questoes q
    CROSS JOIN constants c
    WHERE coalesce(q.trilha_slug, '') = p_trilha_slug
      AND q.tipo::text = ANY (c.tipos)
      AND q.dificuldade IN ('basico', 'intermediario', 'avancado')
      AND (p_dificuldade IS NULL OR q.dificuldade = p_dificuldade)
      AND NOT (q.tipo::text = 'ordenacao_blocos' AND q.dificuldade = 'basico')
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
  ),
  ranked AS (
    SELECT b.*, row_number() OVER (
      PARTITION BY (b.q_tipo::text = 'ordenacao_blocos') ORDER BY b.r
    ) AS rn
    FROM base b
  )
  SELECT k.q_id, k.q_enunciado, k.q_tipo, k.q_explicacao, k.q_ilustracao, k.q_dificuldade,
         k.q_imagem_url, k.q_imagem_legenda, k.q_alternativas
  FROM ranked k
  WHERE k.q_tipo::text <> 'ordenacao_blocos' OR k.rn = 1
  ORDER BY k.r
  LIMIT greatest(p_limit, 1);
$$;
GRANT EXECUTE ON FUNCTION public.arena_questoes_por_trilha(text, integer, text, boolean) TO authenticated;

-- Várias matérias: junta e mantém 1 ordenação no total
CREATE OR REPLACE FUNCTION public.arena_questoes_multi(
  p_trilhas text[],
  p_limit integer,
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
  WITH juntas AS (
    SELECT x.*, random() AS r
    FROM unnest(p_trilhas) s
    CROSS JOIN LATERAL public.arena_questoes_por_trilha(s, p_limit, p_dificuldade, p_excluir_grandes) x
  ),
  ranked AS (
    SELECT j.*, row_number() OVER (
      PARTITION BY (j.tipo::text = 'ordenacao_blocos') ORDER BY j.r
    ) AS rn
    FROM juntas j
  )
  SELECT k.id, k.enunciado, k.tipo, k.explicacao, k.ilustracao, k.dificuldade,
         k.imagem_url, k.imagem_legenda, k.alternativas
  FROM ranked k
  WHERE k.tipo::text <> 'ordenacao_blocos' OR k.rn = 1
  ORDER BY k.r
  LIMIT greatest(p_limit, 1);
$$;
GRANT EXECUTE ON FUNCTION public.arena_questoes_multi(text[], integer, text, boolean) TO authenticated;

-- Dinâmica, campeonato e sala passam a sortear pelo helper
DO $$
DECLARE d TEXT; antes TEXT;
BEGIN
  d := pg_get_functiondef('public.criar_dinamica(text[],text,integer,text,integer,text,integer)'::regprocedure);
  antes := d;
  d := replace(d, $x$SELECT x.* FROM unnest(p_trilhas) s
    CROSS JOIN LATERAL arena_questoes_por_trilha(s, p_total, v_dif, false) x
    ORDER BY random() LIMIT p_total$x$,
    $x$SELECT x.* FROM arena_questoes_multi(p_trilhas, p_total, v_dif, false) x$x$);
  IF d = antes THEN RAISE EXCEPTION 'criar_dinamica (sorteio) mudou'; END IF;
  EXECUTE d;

  d := pg_get_functiondef('public.campeonato_nova_rodada(uuid,text,jsonb)'::regprocedure);
  antes := d;
  d := replace(d, $x$SELECT q.* FROM unnest(v_c.trilhas) s
        CROSS JOIN LATERAL arena_questoes_por_trilha(s, v_c.questoes_por_confronto, v_c.dificuldade, false) q
        ORDER BY random() LIMIT v_c.questoes_por_confronto$x$,
    $x$SELECT q.* FROM arena_questoes_multi(v_c.trilhas, v_c.questoes_por_confronto, v_c.dificuldade, false) q$x$);
  IF d = antes THEN RAISE EXCEPTION 'campeonato_nova_rodada (sorteio) mudou'; END IF;
  EXECUTE d;

  d := pg_get_functiondef('public.iniciar_sala_custom(uuid)'::regprocedure);
  antes := d;
  d := replace(d, $x$SELECT x.* FROM unnest(coalesce(v_sala.trilhas, ARRAY[v_sala.trilha_slug])) s
    CROSS JOIN LATERAL arena_questoes_por_trilha(s, v_sala.total_questoes, v_sala.dificuldade) x
    ORDER BY random() LIMIT v_sala.total_questoes$x$,
    $x$SELECT x.* FROM arena_questoes_multi(coalesce(v_sala.trilhas, ARRAY[v_sala.trilha_slug]), v_sala.total_questoes, v_sala.dificuldade) x$x$);
  IF d = antes THEN RAISE EXCEPTION 'iniciar_sala_custom (sorteio) mudou'; END IF;
  EXECUTE d;
END $$;

-- Dinâmica: a tela do criador é vista pelos jogadores, então não vaza padrão de votos
-- durante a pergunta (estatísticas só no resultado) e não mostra quem acertou/errou.
DO $$
DECLARE d TEXT; antes TEXT;
BEGIN
  d := pg_get_functiondef('public.dinamica_payload(uuid)'::regprocedure);
  antes := d;
  d := replace(d, 'IF v_revela OR v_prof THEN', 'IF v_revela THEN');
  IF d = antes THEN RAISE EXCEPTION 'dinamica_payload (stats) mudou'; END IF;
  antes := d;
  d := replace(d, E'    IF v_prof THEN\n      SELECT coalesce(jsonb_agg(jsonb_build_object(\n        ''profile_id'', r.profile_id,',
                  E'    IF false THEN\n      SELECT coalesce(jsonb_agg(jsonb_build_object(\n        ''profile_id'', r.profile_id,');
  IF d = antes THEN RAISE EXCEPTION 'dinamica_payload (alunos) mudou'; END IF;
  EXECUTE d;
END $$;
