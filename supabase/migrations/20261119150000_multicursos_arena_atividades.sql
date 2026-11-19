-- Multi-cursos — Fase 3 (infra): Arena, patentes e atividades por curso.
-- Questão/atividade sem trilha de outro curso continua sendo de Informática (todo o conteúdo atual).

-- Slugs de trilha que NÃO são do curso de quem joga (calculado 1x por sorteio).
-- Fora de Informática, questão sem trilha ('') também fica de fora.
CREATE OR REPLACE FUNCTION public.trilhas_fora_do_meu_curso()
RETURNS text[]
LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO 'public'
AS $$
  SELECT coalesce(array_agg(t.slug), '{}'::text[])
    || CASE WHEN public.meu_curso() = 'informatica' THEN '{}'::text[] ELSE ARRAY[''] END
  FROM trilhas t
  WHERE t.curso_slug <> public.meu_curso();
$$;

CREATE OR REPLACE FUNCTION public.modulo_do_meu_curso(p_modulo_id uuid)
RETURNS boolean
LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO 'public'
AS $$
  SELECT CASE WHEN public.meu_curso() = 'informatica'
    THEN NOT EXISTS (SELECT 1 FROM modulos m JOIN trilhas t ON t.id = m.trilha_id
                     WHERE m.id = p_modulo_id AND t.curso_slug <> 'informatica')
    ELSE EXISTS (SELECT 1 FROM modulos m JOIN trilhas t ON t.id = m.trilha_id
                 WHERE m.id = p_modulo_id AND t.curso_slug = public.meu_curso())
  END;
$$;
GRANT EXECUTE ON FUNCTION public.trilhas_fora_do_meu_curso(), public.modulo_do_meu_curso(uuid) TO authenticated;

-- Sorteio de questões (Treino, Duelo, Ranqueada, Sala): só do curso de quem joga.
DO $do$
DECLARE
  f text;
  v_def text;
  v_novo text;
BEGIN
  FOREACH f IN ARRAY ARRAY[
    'public.arena_questoes(text, integer, boolean)',
    'public.arena_questoes_por_trilha(text, integer, text, boolean)',
    'public.arena_competicao_ids_pool_mistas()',
    'public.arena_competicao_ids_pool_redes()'
  ] LOOP
    v_def := pg_get_functiondef(f::regprocedure);
    v_novo := regexp_replace(v_def, 'WITH constants AS MATERIALIZED \(\s+SELECT',
      E'WITH constants AS MATERIALIZED (\n    SELECT public.trilhas_fora_do_meu_curso() AS fora_curso,');
    v_novo := regexp_replace(v_novo, 'CROSS JOIN constants c(\s+)WHERE ',
      'CROSS JOIN constants c\1WHERE coalesce(q.trilha_slug, '''') <> ALL (c.fora_curso) AND ');
    IF v_novo = v_def OR v_novo !~ 'fora_curso,' OR v_novo !~ 'ALL \(c\.fora_curso\)' THEN
      RAISE EXCEPTION '%: trecho não encontrado', f;
    END IF;
    EXECUTE v_novo;
  END LOOP;

  -- Desafiante: posição entre os alunos do mesmo curso.
  v_def := pg_get_functiondef('public.arena_eh_desafiante(uuid)'::regprocedure);
  v_novo := replace(v_def, '(NOT g.ranking_oculto OR g.id = p_profile_id)',
    '(NOT g.ranking_oculto OR g.id = p_profile_id) AND g.curso_slug = (SELECT x.curso_slug FROM profiles x WHERE x.id = p_profile_id)');
  IF v_novo = v_def THEN RAISE EXCEPTION 'arena_eh_desafiante: trecho não encontrado'; END IF;
  EXECUTE v_novo;

  -- Lendário (10k PA): avaliado dentro do curso de quem está vendo.
  FOREACH f IN ARRAY ARRAY['public.arena_lendario_ativo()', 'public.arena_lendario_eh_aluno()'] LOOP
    v_def := pg_get_functiondef(f::regprocedure);
    v_novo := replace(v_def, 'AND NOT p.ranking_oculto', 'AND NOT p.ranking_oculto AND p.curso_slug = public.meu_curso()');
    IF v_novo = v_def THEN RAISE EXCEPTION '%: trecho não encontrado', f; END IF;
    EXECUTE v_novo;
  END LOOP;
END
$do$;

-- Atividades: aluno só vê as do próprio curso (professor/admin continuam vendo tudo).
DROP POLICY IF EXISTS atividades_select_authenticated ON public.atividades;
CREATE POLICY atividades_select_authenticated ON public.atividades FOR SELECT
  USING (ativo = true AND public.modulo_do_meu_curso(modulo_id));
