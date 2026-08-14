-- Remove contas demo (demo_aluno* / @demo.infoway.local / UUIDs c1000000-…)
-- Mantém contas reais. Remove turmas demo vazias. Desativa seed_infoway_demo_alunos.

CREATE OR REPLACE FUNCTION public.purge_infoway_demo_accounts()
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, auth
AS $$
DECLARE
  v_ids uuid[];
  v_deleted_auth int := 0;
  v_deleted_turmas int := 0;
  v_id uuid;
BEGIN
  SELECT coalesce(array_agg(DISTINCT p.id), ARRAY[]::uuid[])
  INTO v_ids
  FROM profiles p
  LEFT JOIN auth.users u ON u.id = p.id
  WHERE p.username ~ '^demo_aluno[0-9]+$'
     OR coalesce(u.email, '') ILIKE '%@demo.infoway.local'
     OR p.id::text LIKE 'c1000000-0000-4000-8000-%';

  -- Também auth órfãos demo sem profile
  SELECT coalesce(array_agg(DISTINCT x), ARRAY[]::uuid[])
  INTO v_ids
  FROM (
    SELECT unnest(v_ids) AS x
    UNION
    SELECT u.id
    FROM auth.users u
    WHERE u.email ILIKE '%@demo.infoway.local'
       OR u.id::text LIKE 'c1000000-0000-4000-8000-%'
  ) s;

  IF coalesce(array_length(v_ids, 1), 0) > 0 THEN
    FOREACH v_id IN ARRAY v_ids LOOP
      DELETE FROM auth.users WHERE id = v_id;
      IF FOUND THEN
        v_deleted_auth := v_deleted_auth + 1;
      END IF;
      -- Se profile sobrou sem auth (FK invertida rara), limpa
      DELETE FROM profiles WHERE id = v_id;
    END LOOP;
  END IF;

  DELETE FROM turmas t
  WHERE t.id::text LIKE 'b1000000-0000-4000-8000-%'
    AND NOT EXISTS (SELECT 1 FROM profiles p WHERE p.turma_id = t.id);
  GET DIAGNOSTICS v_deleted_turmas = ROW_COUNT;

  DROP FUNCTION IF EXISTS public.seed_infoway_demo_alunos();

  RETURN jsonb_build_object(
    'deleted_auth_users', v_deleted_auth,
    'deleted_demo_turmas', v_deleted_turmas,
    'candidate_ids', to_jsonb(coalesce(v_ids, ARRAY[]::uuid[]))
  );
END;
$$;

SELECT public.purge_infoway_demo_accounts();

-- Ranking escopo "turma": professor/admin vê os próprios alunos (meus alunos)
CREATE OR REPLACE FUNCTION public.listar_ranking_arena(p_escopo text DEFAULT 'global'::text)
RETURNS jsonb
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
DECLARE
  v_uid UUID;
  v_temp arena_temporadas;
  v_prof TEXT;
  v_dia TEXT;
  v_turno TEXT;
  v_role TEXT;
  v_result JSONB;
  v_aluno_ids UUID[];
BEGIN
  v_uid := auth.uid();
  IF v_uid IS NULL THEN RAISE EXCEPTION 'Não autenticado'; END IF;

  SELECT * INTO v_temp FROM arena_temporada_ativa();
  IF NOT FOUND THEN
    RETURN '[]'::jsonb;
  END IF;

  SELECT role INTO v_role FROM profiles WHERE id = v_uid;

  IF p_escopo = 'turma' THEN
    IF v_role IN ('teacher', 'admin') THEN
      SELECT coalesce(array_agg((x)::uuid), ARRAY[]::uuid[])
      INTO v_aluno_ids
      FROM jsonb_array_elements_text(listar_alunos_do_professor()) AS t(x);
    ELSE
      SELECT professor, dia_semana, turno
      INTO v_prof, v_dia, v_turno
      FROM perfil_campos_turma(v_uid);

      IF v_prof IS NULL OR v_dia IS NULL OR v_turno IS NULL THEN
        RETURN '[]'::jsonb;
      END IF;
    END IF;
  ELSIF p_escopo IS DISTINCT FROM 'global' THEN
    RAISE EXCEPTION 'Escopo inválido: use global ou turma';
  END IF;

  SELECT coalesce(jsonb_agg(row_to_json(ranked) ORDER BY ranked.posicao), '[]'::jsonb)
  INTO v_result
  FROM (
    SELECT
      row_number() OVER (
        ORDER BY coalesce(ar.pontos_temporada, 0) DESC,
          coalesce(ar.tempo_total_melhor_ms, 999999999) ASC,
          coalesce(ar.melhor_rodada_pontos, 0) DESC,
          p.display_name ASC
      )::int AS posicao,
      p.id AS profile_id,
      p.username,
      p.display_name,
      p.avatar_url,
      p.role,
      coalesce(ar.pontos_temporada, 0) AS pontos_temporada,
      arena_patente_slug(
        coalesce(ar.pontos_temporada, 0),
        row_number() OVER (
          ORDER BY coalesce(ar.pontos_temporada, 0) DESC,
            coalesce(ar.tempo_total_melhor_ms, 999999999) ASC,
            coalesce(ar.melhor_rodada_pontos, 0) DESC,
            p.display_name ASC
        )::int
      ) AS patente_slug,
      (p.id = v_uid) AS eu
    FROM profiles p
    LEFT JOIN turmas tp ON tp.id = p.turma_id
    LEFT JOIN arena_ranking ar
      ON ar.profile_id = p.id AND ar.temporada_id = v_temp.id
    WHERE (
        p.role = 'student'
        OR p.id = v_uid
        OR coalesce(ar.pontos_temporada, 0) > 0
      )
      AND (
        p_escopo = 'global'
        OR (
          p_escopo = 'turma'
          AND v_role IN ('teacher', 'admin')
          AND (p.id = ANY (v_aluno_ids) OR p.id = v_uid)
        )
        OR (
          p_escopo = 'turma'
          AND coalesce(v_role, 'student') NOT IN ('teacher', 'admin')
          AND coalesce(p.professor_nome, tp.professor_nome) IS NOT NULL
          AND coalesce(p.dia_semana, tp.dia_semana) IS NOT NULL
          AND coalesce(p.turno, tp.turno) IS NOT NULL
          AND normalize_turma_field(coalesce(p.professor_nome, tp.professor_nome))
            = normalize_turma_field(v_prof)
          AND normalize_turma_field(coalesce(p.dia_semana, tp.dia_semana))
            = normalize_turma_field(v_dia)
          AND normalize_turma_field(coalesce(p.turno, tp.turno))
            = normalize_turma_field(v_turno)
        )
      )
    ORDER BY coalesce(ar.pontos_temporada, 0) DESC, p.display_name ASC
    LIMIT 500
  ) ranked;

  RETURN v_result;
END;
$function$;
