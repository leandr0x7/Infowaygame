-- Super Painel do Gestor de Educação
-- Agregados de atividades por turma / professor / módulo (SECURITY DEFINER + allowlist)

CREATE OR REPLACE FUNCTION public.is_gestor_educacao()
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public, auth
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM auth.users u
    WHERE u.id = auth.uid()
      AND lower(u.email) = 'infowaypro@gmail.com'
  )
  OR EXISTS (
    SELECT 1
    FROM profiles p
    WHERE p.id = auth.uid()
      AND p.role = 'admin'
  );
$$;

COMMENT ON FUNCTION public.is_gestor_educacao() IS
  'True se o usuário autenticado é o Gestor de Educação (email allowlist) ou admin.';

CREATE OR REPLACE FUNCTION public.gestor_painel_atividades(
  p_professor TEXT DEFAULT NULL
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_professor_norm TEXT;
  v_total_atividades INT;
  v_result JSONB;
BEGIN
  IF auth.uid() IS NULL OR NOT public.is_gestor_educacao() THEN
    RAISE EXCEPTION 'Acesso negado ao painel do gestor'
      USING ERRCODE = '42501';
  END IF;

  v_professor_norm := NULLIF(lower(trim(coalesce(p_professor, ''))), '');

  SELECT count(*)::INT INTO v_total_atividades
  FROM atividades
  WHERE ativo = true;

  WITH alunos AS (
    SELECT
      p.id AS profile_id,
      p.turma_id,
      coalesce(p.professor_nome, t.professor_nome) AS professor_nome,
      coalesce(p.dia_semana, t.dia_semana) AS dia_semana,
      coalesce(p.turno, t.turno) AS turno,
      coalesce(t.curso, p.curso, t.nome, 'Turma') AS curso,
      t.id AS turma_row_id,
      t.nome AS turma_nome
    FROM profiles p
    LEFT JOIN turmas t ON t.id = p.turma_id
    WHERE p.role = 'student'
      AND (
        p.turma_id IS NOT NULL
        OR p.professor_nome IS NOT NULL
      )
      AND (
        v_professor_norm IS NULL
        OR lower(trim(coalesce(p.professor_nome, t.professor_nome, ''))) = v_professor_norm
      )
  ),
  turma_keys AS (
    SELECT DISTINCT ON (
      lower(trim(coalesce(professor_nome, ''))),
      lower(trim(coalesce(dia_semana, ''))),
      lower(trim(coalesce(turno, '')))
    )
      coalesce(turma_row_id, gen_random_uuid()) AS turma_id,
      professor_nome,
      dia_semana,
      turno,
      curso,
      turma_nome,
      lower(trim(coalesce(professor_nome, '')))
        || '|' || lower(trim(coalesce(dia_semana, '')))
        || '|' || lower(trim(coalesce(turno, ''))) AS turma_key
    FROM alunos
    ORDER BY
      lower(trim(coalesce(professor_nome, ''))),
      lower(trim(coalesce(dia_semana, ''))),
      lower(trim(coalesce(turno, ''))),
      turma_row_id NULLS LAST
  ),
  alunos_por_turma AS (
    SELECT
      lower(trim(coalesce(a.professor_nome, '')))
        || '|' || lower(trim(coalesce(a.dia_semana, '')))
        || '|' || lower(trim(coalesce(a.turno, ''))) AS turma_key,
      count(*)::INT AS total_alunos,
      array_agg(a.profile_id) AS aluno_ids
    FROM alunos a
    GROUP BY 1
  ),
  entregas AS (
    SELECT
      apt.turma_key,
      ar.profile_id,
      ar.atividade_id,
      a.modulo_id
    FROM atividade_respostas ar
    JOIN atividades a ON a.id = ar.atividade_id AND a.ativo = true
    JOIN alunos_por_turma apt ON ar.profile_id = ANY (apt.aluno_ids)
  ),
  turma_stats AS (
    SELECT
      tk.turma_id,
      tk.turma_key,
      tk.professor_nome,
      tk.dia_semana,
      tk.turno,
      tk.curso,
      tk.turma_nome,
      coalesce(apt.total_alunos, 0) AS total_alunos,
      coalesce(
        (
          SELECT count(DISTINCT e.profile_id)::INT
          FROM entregas e
          WHERE e.turma_key = tk.turma_key
        ),
        0
      ) AS alunos_responderam,
      coalesce(
        (
          SELECT count(*)::INT
          FROM entregas e
          WHERE e.turma_key = tk.turma_key
        ),
        0
      ) AS total_entregas,
      coalesce(
        (
          SELECT count(DISTINCT e.atividade_id)::INT
          FROM entregas e
          WHERE e.turma_key = tk.turma_key
        ),
        0
      ) AS atividades_com_entrega
    FROM turma_keys tk
    LEFT JOIN alunos_por_turma apt ON apt.turma_key = tk.turma_key
  ),
  modulos_base AS (
    SELECT
      m.id AS modulo_id,
      m.titulo AS modulo_titulo,
      m.ordem AS modulo_ordem,
      count(a.id)::INT AS atividades_total
    FROM modulos m
    JOIN atividades a ON a.modulo_id = m.id AND a.ativo = true
    GROUP BY m.id, m.titulo, m.ordem
  ),
  modulo_turma AS (
    SELECT
      ts.turma_key,
      mb.modulo_id,
      mb.modulo_titulo,
      mb.modulo_ordem,
      mb.atividades_total,
      coalesce(
        (
          SELECT count(DISTINCT e.atividade_id)::INT
          FROM entregas e
          WHERE e.turma_key = ts.turma_key
            AND e.modulo_id = mb.modulo_id
        ),
        0
      ) AS atividades_com_entrega,
      coalesce(
        (
          SELECT count(DISTINCT e.profile_id)::INT
          FROM entregas e
          WHERE e.turma_key = ts.turma_key
            AND e.modulo_id = mb.modulo_id
        ),
        0
      ) AS alunos_responderam
    FROM turma_stats ts
    CROSS JOIN modulos_base mb
  ),
  professores AS (
    SELECT DISTINCT trim(professor_nome) AS nome
    FROM turmas
    WHERE professor_nome IS NOT NULL
      AND trim(professor_nome) <> ''
    UNION
    SELECT DISTINCT trim(professor_nome)
    FROM profiles
    WHERE role = 'student'
      AND professor_nome IS NOT NULL
      AND trim(professor_nome) <> ''
  )
  SELECT jsonb_build_object(
    'resumo',
    jsonb_build_object(
      'total_turmas', (SELECT count(*)::INT FROM turma_stats),
      'turmas_com_entrega', (
        SELECT count(*)::INT FROM turma_stats WHERE total_entregas > 0
      ),
      'turmas_sem_entrega', (
        SELECT count(*)::INT FROM turma_stats WHERE total_entregas = 0
      ),
      'total_alunos', (SELECT coalesce(sum(total_alunos), 0)::INT FROM turma_stats),
      'alunos_que_responderam', (
        SELECT coalesce(sum(alunos_responderam), 0)::INT FROM turma_stats
      ),
      'total_atividades', v_total_atividades,
      'total_entregas', (
        SELECT coalesce(sum(total_entregas), 0)::INT FROM turma_stats
      )
    ),
    'professores',
    coalesce(
      (
        SELECT jsonb_agg(nome ORDER BY nome)
        FROM professores
        WHERE nome IS NOT NULL
      ),
      '[]'::jsonb
    ),
    'turmas',
    coalesce(
      (
        SELECT jsonb_agg(
          jsonb_build_object(
            'turma_id', ts.turma_id,
            'turma_key', ts.turma_key,
            'label',
              trim(
                both ' · '
                FROM concat_ws(
                  ' · ',
                  NULLIF(ts.curso, ''),
                  NULLIF(ts.dia_semana, ''),
                  NULLIF(ts.turno, ''),
                  CASE
                    WHEN ts.professor_nome IS NOT NULL AND trim(ts.professor_nome) <> ''
                    THEN 'Professor ' || ts.professor_nome
                    ELSE NULL
                  END
                )
              ),
            'professor_nome', ts.professor_nome,
            'dia_semana', ts.dia_semana,
            'turno', ts.turno,
            'curso', ts.curso,
            'total_alunos', ts.total_alunos,
            'alunos_responderam', ts.alunos_responderam,
            'total_entregas', ts.total_entregas,
            'atividades_com_entrega', ts.atividades_com_entrega,
            'total_atividades', v_total_atividades,
            'pct_alunos',
              CASE
                WHEN ts.total_alunos > 0
                THEN round(
                  (ts.alunos_responderam::NUMERIC / ts.total_alunos) * 100,
                  1
                )
                ELSE 0
              END,
            'pct_atividades',
              CASE
                WHEN v_total_atividades > 0
                THEN round(
                  (ts.atividades_com_entrega::NUMERIC / v_total_atividades) * 100,
                  1
                )
                ELSE 0
              END,
            'status_entrega',
              CASE
                WHEN ts.total_entregas > 0 THEN 'entregando'
                ELSE 'sem_entrega'
              END,
            'modulos',
              coalesce(
                (
                  SELECT jsonb_agg(
                    jsonb_build_object(
                      'modulo_id', mt.modulo_id,
                      'titulo', mt.modulo_titulo,
                      'atividades_total', mt.atividades_total,
                      'atividades_com_entrega', mt.atividades_com_entrega,
                      'pct_enviadas',
                        CASE
                          WHEN mt.atividades_total > 0
                          THEN round(
                            (mt.atividades_com_entrega::NUMERIC / mt.atividades_total) * 100,
                            1
                          )
                          ELSE 0
                        END,
                      'alunos_responderam', mt.alunos_responderam,
                      'total_alunos', ts.total_alunos
                    )
                    ORDER BY mt.modulo_ordem, mt.modulo_titulo
                  )
                  FROM modulo_turma mt
                  WHERE mt.turma_key = ts.turma_key
                ),
                '[]'::jsonb
              )
          )
          ORDER BY ts.professor_nome NULLS LAST, ts.dia_semana, ts.turno
        )
        FROM turma_stats ts
      ),
      '[]'::jsonb
    )
  )
  INTO v_result;

  RETURN coalesce(v_result, '{}'::jsonb);
END;
$$;

COMMENT ON FUNCTION public.gestor_painel_atividades(TEXT) IS
  'Agregados de entregas de atividades por turma/professor/módulo para o Gestor de Educação.';

GRANT EXECUTE ON FUNCTION public.is_gestor_educacao() TO authenticated;
GRANT EXECUTE ON FUNCTION public.gestor_painel_atividades(TEXT) TO authenticated;
