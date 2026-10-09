-- Patente LENDÁRIO: o 1º do ranking global (aluno ou professor) com 10.000+ PA na temporada.
-- Quando existe um Lendário, ele sai da disputa do Desafiante: o Desafiante continua com 3 vagas
-- e passa a ser do 2º ao 4º lugar (2.100+ PA). Sem Lendário, segue 1º ao 3º.

-- Há Lendário na temporada ativa? (1º colocado global com 10.000+ PA)
CREATE OR REPLACE FUNCTION public.arena_lendario_ativo()
RETURNS boolean
LANGUAGE sql
STABLE SECURITY DEFINER
SET search_path TO 'public'
AS $$
  SELECT coalesce((
    SELECT max(greatest(0, coalesce(ar.pontos_temporada, 0))) >= 10000
    FROM arena_ranking ar
    JOIN arena_temporadas t ON t.id = ar.temporada_id AND t.ativa = true
    JOIN profiles p ON p.id = ar.profile_id
    WHERE p.role IN ('student', 'teacher', 'admin')
  ), false);
$$;
GRANT EXECUTE ON FUNCTION public.arena_lendario_ativo() TO authenticated;

DROP FUNCTION IF EXISTS public.arena_patente_slug(integer, integer);
-- Slug da patente: p_posicao = posição GLOBAL; p_lendario_ativo = existe Lendário na temporada
CREATE OR REPLACE FUNCTION public.arena_patente_slug(p_pontos integer, p_posicao integer, p_lendario_ativo boolean DEFAULT false)
RETURNS text
LANGUAGE sql
IMMUTABLE
AS $$
  SELECT CASE
    WHEN p_pontos >= 10000 AND p_posicao = 1 THEN 'lendario'
    WHEN p_pontos >= 2100 AND p_posicao <= CASE WHEN p_lendario_ativo THEN 4 ELSE 3 END THEN 'desafiante'
    WHEN p_pontos >= 2000 THEN 'elite_iii'
    ELSE (
      ARRAY[
        'bronze_i', 'bronze_ii', 'bronze_iii',
        'prata_i', 'prata_ii', 'prata_iii',
        'ouro_i', 'ouro_ii', 'ouro_iii',
        'platina_i', 'platina_ii', 'platina_iii',
        'diamante_i', 'diamante_ii', 'diamante_iii',
        'mestre_i', 'mestre_ii', 'mestre_iii',
        'elite_i', 'elite_ii', 'elite_iii'
      ]
    )[least(20, greatest(0, p_pontos / 100)) + 1]
  END;
$$;
GRANT EXECUTE ON FUNCTION public.arena_patente_slug(integer, integer, boolean) TO authenticated;

DO $$
DECLARE d TEXT; antes TEXT;
BEGIN
  -- Ranking do usuário + top 5: usa a posição global e informa se há Lendário
  d := pg_get_functiondef('public.obter_ranking_arena()'::regprocedure);
  IF position('v_lend' IN d) = 0 THEN
  antes := d;
  d := replace(d, E'  v_inscrito BOOLEAN := true;\nBEGIN', E'  v_inscrito BOOLEAN := true;\n  v_lend BOOLEAN := public.arena_lendario_ativo();\nBEGIN');
  IF d = antes THEN RAISE EXCEPTION 'obter_ranking_arena (declare) mudou'; END IF;
  antes := d;
  d := replace(d, E')::int\n      ) AS patente_slug,', E')::int,\n        v_lend\n      ) AS patente_slug,');
  IF d = antes THEN RAISE EXCEPTION 'obter_ranking_arena (slug) mudou'; END IF;
  antes := d;
  d := replace(d, E'    ''posicao'', v_posicao,', E'    ''posicao'', v_posicao,\n    ''lendario_ativo'', v_lend,');
  IF d = antes THEN RAISE EXCEPTION 'obter_ranking_arena (payload) mudou'; END IF;
  EXECUTE d;

  -- Lista do ranking (global/alunos/turma): patente pela posição GLOBAL, não pela posição na lista
  END IF;

  d := pg_get_functiondef('public.listar_ranking_arena(text)'::regprocedure);
  IF position('v_lend' IN d) = 0 THEN
  antes := d;
  d := replace(d, E'  v_aluno_ids UUID[];\nBEGIN', E'  v_aluno_ids UUID[];\n  v_lend BOOLEAN := public.arena_lendario_ativo();\nBEGIN');
  IF d = antes THEN RAISE EXCEPTION 'listar_ranking_arena (declare) mudou'; END IF;
  antes := d;
  d := replace(d, E'    LEFT JOIN turmas tp ON tp.id = p.turma_id\n',
    E'    LEFT JOIN turmas tp ON tp.id = p.turma_id\n    LEFT JOIN (\n      SELECT g.id AS pid, row_number() OVER (\n        ORDER BY greatest(0, coalesce(gar.pontos_temporada, 0)) DESC,\n          coalesce(gar.tempo_total_melhor_ms, 999999999) ASC,\n          coalesce(gar.melhor_rodada_pontos, 0) DESC,\n          g.display_name ASC\n      )::int AS gpos\n      FROM profiles g\n      LEFT JOIN arena_ranking gar ON gar.profile_id = g.id AND gar.temporada_id = v_temp.id\n      WHERE g.role IN (''student'', ''teacher'', ''admin'')\n    ) gl ON gl.pid = p.id\n');
  IF d = antes THEN RAISE EXCEPTION 'listar_ranking_arena (join) mudou'; END IF;
  antes := d;
  d := replace(d, E'      arena_patente_slug(\n        greatest(0, coalesce(ar.pontos_temporada, 0)),\n        row_number() OVER (\n          ORDER BY greatest(0, coalesce(ar.pontos_temporada, 0)) DESC,\n            coalesce(ar.tempo_total_melhor_ms, 999999999) ASC,\n            coalesce(ar.melhor_rodada_pontos, 0) DESC,\n            p.display_name ASC\n        )::int\n      ) AS patente_slug,',
    E'      gl.gpos AS posicao_global,\n      arena_patente_slug(\n        greatest(0, coalesce(ar.pontos_temporada, 0)),\n        coalesce(gl.gpos, 9999),\n        v_lend\n      ) AS patente_slug,');
  IF d = antes THEN RAISE EXCEPTION 'listar_ranking_arena (slug) mudou'; END IF;
  EXECUTE d;
  END IF;
END $$;
