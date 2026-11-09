-- Ocultar perfil do ranking da Arena (controle no painel).
-- O perfil oculto continua jogando e acumulando PA, mas não aparece em nenhuma lista do ranking
-- e não ocupa posição: não conta para Top N, Desafiante, Lendário, Rei da Arena nem conquistas de posição.

ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS ranking_oculto boolean NOT NULL DEFAULT false;

COMMENT ON COLUMN public.profiles.ranking_oculto IS
  'true = não aparece nem ocupa posição no ranking da Arena (PA continua acumulando). Liga/desliga no painel.';

-- Andressa Lauane: oculta nesta temporada até liberar no painel
UPDATE public.profiles SET ranking_oculto = true
WHERE id = '1ad58b83-ab21-4ac9-bf2b-8504b00966e2';

CREATE OR REPLACE FUNCTION public.listar_ranking_arena(p_escopo text DEFAULT 'global'::text)
RETURNS jsonb
LANGUAGE plpgsql
STABLE SECURITY DEFINER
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
  v_lend BOOLEAN := public.arena_lendario_ativo();
  v_lend_aluno BOOLEAN := public.arena_lendario_eh_aluno();
BEGIN
  v_uid := auth.uid();
  IF v_uid IS NULL THEN RAISE EXCEPTION 'Não autenticado'; END IF;

  SELECT * INTO v_temp FROM arena_temporada_ativa();
  IF NOT FOUND THEN
    RETURN '[]'::jsonb;
  END IF;

  SELECT role::text INTO v_role FROM profiles WHERE id = v_uid;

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
  ELSIF p_escopo IS DISTINCT FROM 'global'
     AND p_escopo IS DISTINCT FROM 'alunos' THEN
    RAISE EXCEPTION 'Escopo inválido: use global, alunos ou turma';
  END IF;

  SELECT coalesce(jsonb_agg(row_to_json(ranked) ORDER BY ranked.posicao), '[]'::jsonb)
  INTO v_result
  FROM (
    SELECT
      row_number() OVER (
        ORDER BY greatest(0, coalesce(ar.pontos_temporada, 0)) DESC,
          coalesce(ar.tempo_total_melhor_ms, 999999999) ASC,
          coalesce(ar.melhor_rodada_pontos, 0) DESC,
          p.display_name ASC
      )::int AS posicao,
      p.id AS profile_id,
      p.username,
      p.display_name,
      p.avatar_url,
      p.role,
      (SELECT li.payload->>'classe' FROM loja_itens li WHERE li.id = p.efeito_nome_equipado_id) AS efeito_nome,
      (SELECT li.payload FROM loja_itens li WHERE li.id = p.medalha_equipada_id) AS medalha,
      (SELECT li.payload->>'estilo' FROM loja_itens li WHERE li.id = p.banner_equipado_id) AS banner,
      p.turma_id,
      coalesce(p.dia_semana, tp.dia_semana) AS dia_semana,
      coalesce(p.turno, tp.turno) AS turno,
      greatest(0, coalesce(ar.pontos_temporada, 0)) AS pontos_temporada,
      gl.gpos AS posicao_global,
      al.apos AS posicao_aluno,
      arena_patente_slug(
        greatest(0, coalesce(ar.pontos_temporada, 0)),
        coalesce(gl.gpos, 9999),
        v_lend,
        CASE WHEN p_escopo = 'global' THEN gl.gpos ELSE al.apos END,
        p.role::text,
        CASE WHEN p_escopo = 'global' THEN v_lend ELSE v_lend_aluno END
      ) AS patente_slug,
      (p.last_seen_at IS NOT NULL AND p.last_seen_at > now() - INTERVAL '3 minutes') AS online,
      (p.id = v_uid) AS eu
    FROM profiles p
    LEFT JOIN turmas tp ON tp.id = p.turma_id
    LEFT JOIN (
      SELECT g.id AS pid, row_number() OVER (
        ORDER BY greatest(0, coalesce(gar.pontos_temporada, 0)) DESC,
          coalesce(gar.tempo_total_melhor_ms, 999999999) ASC,
          coalesce(gar.melhor_rodada_pontos, 0) DESC,
          g.display_name ASC
      )::int AS gpos
      FROM profiles g
      LEFT JOIN arena_ranking gar ON gar.profile_id = g.id AND gar.temporada_id = v_temp.id
      WHERE g.role IN ('student', 'teacher', 'admin')
        AND NOT g.ranking_oculto
    ) gl ON gl.pid = p.id
    LEFT JOIN (
      SELECT g.id AS pid, row_number() OVER (
        ORDER BY greatest(0, coalesce(gar.pontos_temporada, 0)) DESC,
          coalesce(gar.tempo_total_melhor_ms, 999999999) ASC,
          coalesce(gar.melhor_rodada_pontos, 0) DESC,
          g.display_name ASC
      )::int AS apos
      FROM profiles g
      LEFT JOIN arena_ranking gar ON gar.profile_id = g.id AND gar.temporada_id = v_temp.id
      WHERE g.role = 'student'
        AND NOT g.ranking_oculto
    ) al ON al.pid = p.id
    LEFT JOIN arena_ranking ar
      ON ar.profile_id = p.id AND ar.temporada_id = v_temp.id
    WHERE NOT p.ranking_oculto AND (
      (
        p_escopo = 'global'
        AND p.role IN ('student', 'teacher', 'admin')
      )
      OR (
        p_escopo = 'alunos'
        AND p.role = 'student'
      )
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
    ORDER BY greatest(0, coalesce(ar.pontos_temporada, 0)) DESC, p.display_name ASC
    LIMIT 500
  ) ranked;

  RETURN v_result;
END;
$function$;

CREATE OR REPLACE FUNCTION public.obter_ranking_arena()
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
DECLARE
  v_uid UUID;
  v_temp arena_temporadas;
  v_ranking arena_ranking;
  v_liga ligas;
  v_dias INT;
  v_hoje INT;
  v_cota INT;
  v_leaderboard JSONB;
  v_posicao INT;
  v_pos_aluno INT;
  v_role TEXT;
  v_inscrito BOOLEAN := true;
  v_lend BOOLEAN := public.arena_lendario_ativo();
  v_lend_aluno BOOLEAN := public.arena_lendario_eh_aluno();
BEGIN
  v_uid := auth.uid();
  IF v_uid IS NULL THEN RAISE EXCEPTION 'Não autenticado'; END IF;

  PERFORM arena_encerrar_partidas_competitivas_stale(v_uid);

  SELECT * INTO v_temp FROM arena_temporada_ativa();
  IF NOT FOUND THEN
    RETURN jsonb_build_object('ativa', false);
  END IF;

  BEGIN
    v_ranking := arena_garantir_ranking(v_uid);
  EXCEPTION WHEN OTHERS THEN
    v_inscrito := false;
    v_ranking := NULL;
  END;

  v_hoje := arena_partidas_hoje_count(v_uid);
  v_cota := public.arena_competicao_cota_hoje(v_uid);

  IF v_ranking IS NOT NULL THEN
    SELECT * INTO v_liga FROM ligas WHERE id = v_ranking.liga_id;
  END IF;

  v_dias := greatest(0, (v_temp.fim - public.app_hoje()));
  v_posicao := public.obter_posicao_ranking_arena(v_uid);
  SELECT role::text INTO v_role FROM profiles WHERE id = v_uid;

  SELECT x.apos INTO v_pos_aluno
  FROM (
    SELECT g.id AS pid, row_number() OVER (
      ORDER BY greatest(0, coalesce(gar.pontos_temporada, 0)) DESC,
        coalesce(gar.tempo_total_melhor_ms, 999999999) ASC,
        coalesce(gar.melhor_rodada_pontos, 0) DESC,
        g.display_name ASC
    )::int AS apos
    FROM profiles g
    LEFT JOIN arena_ranking gar ON gar.profile_id = g.id AND gar.temporada_id = v_temp.id
    WHERE g.role = 'student' AND NOT g.ranking_oculto
  ) x
  WHERE x.pid = v_uid;

  SELECT coalesce(jsonb_agg(row_to_json(top) ORDER BY top.posicao), '[]'::jsonb)
  INTO v_leaderboard
  FROM (
    SELECT
      row_number() OVER (
        ORDER BY greatest(0, coalesce(ar.pontos_temporada, 0)) DESC,
          coalesce(ar.tempo_total_melhor_ms, 999999999) ASC,
          coalesce(ar.melhor_rodada_pontos, 0) DESC,
          p.display_name ASC
      )::int AS posicao,
      p.id AS profile_id,
      p.username,
      p.display_name,
      p.avatar_url,
      p.role,
      greatest(0, coalesce(ar.pontos_temporada, 0)) AS pontos_temporada,
      al.apos AS posicao_aluno,
      arena_patente_slug(
        greatest(0, coalesce(ar.pontos_temporada, 0)),
        row_number() OVER (
          ORDER BY greatest(0, coalesce(ar.pontos_temporada, 0)) DESC,
            coalesce(ar.tempo_total_melhor_ms, 999999999) ASC,
            coalesce(ar.melhor_rodada_pontos, 0) DESC,
            p.display_name ASC
        )::int,
        v_lend,
        al.apos,
        p.role::text,
        v_lend_aluno
      ) AS patente_slug,
      (p.id = v_uid) AS eu
    FROM profiles p
    LEFT JOIN arena_ranking ar
      ON ar.profile_id = p.id AND ar.temporada_id = v_temp.id
    LEFT JOIN (
      SELECT g.id AS pid, row_number() OVER (
        ORDER BY greatest(0, coalesce(gar.pontos_temporada, 0)) DESC,
          coalesce(gar.tempo_total_melhor_ms, 999999999) ASC,
          coalesce(gar.melhor_rodada_pontos, 0) DESC,
          g.display_name ASC
      )::int AS apos
      FROM profiles g
      LEFT JOIN arena_ranking gar ON gar.profile_id = g.id AND gar.temporada_id = v_temp.id
      WHERE g.role = 'student' AND NOT g.ranking_oculto
    ) al ON al.pid = p.id
    WHERE p.role IN ('student', 'teacher', 'admin')
      AND NOT p.ranking_oculto
    ORDER BY greatest(0, coalesce(ar.pontos_temporada, 0)) DESC,
      coalesce(ar.tempo_total_melhor_ms, 999999999) ASC,
      coalesce(ar.melhor_rodada_pontos, 0) DESC,
      p.display_name ASC
    LIMIT 5
  ) top;

  RETURN jsonb_build_object(
    'ativa', true,
    'inscrito', v_inscrito,
    'temporada', jsonb_build_object(
      'slug', v_temp.slug,
      'inicio', v_temp.inicio,
      'fim', v_temp.fim,
      'dias_restantes', v_dias
    ),
    'liga', CASE WHEN v_liga.id IS NOT NULL THEN
      jsonb_build_object('slug', v_liga.slug, 'nome', v_liga.nome, 'ordem', v_liga.ordem)
    ELSE NULL END,
    'posicao', v_posicao,
    'posicao_aluno', v_pos_aluno,
    'lendario_ativo', v_lend,
    'lendario_eh_aluno', v_lend_aluno,
    'pontos_temporada', greatest(0, coalesce(v_ranking.pontos_temporada, 0)),
    'partidas_hoje', v_hoje,
    'partidas_cota_hoje', v_cota,
    'partidas_restantes_hoje', greatest(0, v_cota - v_hoje),
    'leaderboard', v_leaderboard
  );
END;
$function$;

CREATE OR REPLACE FUNCTION public.obter_posicao_ranking_arena(p_profile_id uuid)
RETURNS integer
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  v_temp arena_temporadas;
  v_pos INT;
BEGIN
  IF p_profile_id IS NULL THEN
    RETURN NULL;
  END IF;

  SELECT * INTO v_temp FROM arena_temporada_ativa();
  IF NOT FOUND THEN
    RETURN NULL;
  END IF;

  SELECT posicao INTO v_pos
  FROM (
    SELECT
      p.id AS profile_id,
      row_number() OVER (
        ORDER BY greatest(0, coalesce(ar.pontos_temporada, 0)) DESC,
          coalesce(ar.tempo_total_melhor_ms, 999999999) ASC,
          coalesce(ar.melhor_rodada_pontos, 0) DESC,
          p.display_name ASC
      )::int AS posicao
    FROM profiles p
    LEFT JOIN arena_ranking ar
      ON ar.profile_id = p.id AND ar.temporada_id = v_temp.id
    WHERE p.role IN ('student', 'teacher', 'admin')
      AND NOT p.ranking_oculto
  ) ranked
  WHERE profile_id = p_profile_id;

  RETURN v_pos;
END;
$$;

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
      AND NOT p.ranking_oculto
  ), false);
$$;

CREATE OR REPLACE FUNCTION public.arena_lendario_eh_aluno()
RETURNS boolean
LANGUAGE sql
STABLE SECURITY DEFINER
SET search_path TO 'public'
AS $$
  SELECT coalesce((
    SELECT p.role = 'student'
      AND greatest(0, coalesce(ar.pontos_temporada, 0)) >= 10000
    FROM profiles p
    JOIN arena_ranking ar ON ar.profile_id = p.id
    JOIN arena_temporadas t ON t.id = ar.temporada_id AND t.ativa = true
    WHERE p.role IN ('student', 'teacher', 'admin')
      AND NOT p.ranking_oculto
    ORDER BY greatest(0, coalesce(ar.pontos_temporada, 0)) DESC,
      coalesce(ar.tempo_total_melhor_ms, 999999999) ASC,
      coalesce(ar.melhor_rodada_pontos, 0) DESC,
      p.display_name ASC
    LIMIT 1
  ), false);
$$;

CREATE OR REPLACE FUNCTION public.arena_top1_atual()
RETURNS uuid LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT ar.profile_id
  FROM arena_ranking ar
  JOIN arena_temporadas t ON t.id = ar.temporada_id AND t.ativa = true
  JOIN profiles p ON p.id = ar.profile_id AND p.role IN ('student', 'teacher', 'admin')
  WHERE ar.pontos_temporada > 0
    AND NOT p.ranking_oculto
  ORDER BY ar.pontos_temporada DESC,
    coalesce(ar.tempo_total_melhor_ms, 999999999) ASC,
    coalesce(ar.melhor_rodada_pontos, 0) DESC,
    p.display_name ASC
  LIMIT 1;
$$;

-- Posição do "#N" no resultado da partida: oculto fica sem posição
CREATE OR REPLACE FUNCTION public.arena_atualizar_posicoes_cohorte(p_cohorte_id UUID)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  WITH ranked AS (
    SELECT ar.profile_id,
      row_number() OVER (
        ORDER BY ar.pontos_temporada DESC,
          coalesce(ar.tempo_total_melhor_ms, 999999999) ASC,
          ar.melhor_rodada_pontos DESC
      ) AS pos
    FROM arena_ranking ar
    JOIN profiles p ON p.id = ar.profile_id
    WHERE ar.cohorte_id = p_cohorte_id
      AND NOT p.ranking_oculto
  )
  UPDATE arena_ranking ar
  SET posicao_cohort = r.pos
  FROM ranked r
  WHERE ar.profile_id = r.profile_id
    AND ar.cohorte_id = p_cohorte_id;

  UPDATE arena_ranking ar
  SET posicao_cohort = NULL
  FROM profiles p
  WHERE p.id = ar.profile_id
    AND p.ranking_oculto
    AND ar.cohorte_id = p_cohorte_id
    AND ar.posicao_cohort IS NOT NULL;
END;
$$;

-- Conquistas "Top N": a posição ignora perfis ocultos (e o oculto não ganha conquista de posição).
-- Ajuste aplicado sobre a definição que está no banco; aborta se o trecho não for encontrado.
DO $do$
DECLARE
  v_def text := pg_get_functiondef('public.conceder_badges(uuid)'::regprocedure);
  v_novo text;
BEGIN
  v_novo := regexp_replace(
    v_def,
    'FROM arena_ranking(\s+)WHERE temporada_id = v_temp_id(\s+)\) r',
    'FROM arena_ranking\1WHERE temporada_id = v_temp_id\1  AND NOT EXISTS (SELECT 1 FROM profiles h WHERE h.id = arena_ranking.profile_id AND h.ranking_oculto)\2) r'
  );
  IF v_novo = v_def THEN
    RAISE EXCEPTION 'conceder_badges: trecho do ranking não encontrado';
  END IF;
  EXECUTE v_novo;
END
$do$;

CREATE OR REPLACE FUNCTION public.painel_listar_ranking_arena(
  p_busca TEXT DEFAULT NULL,
  p_limit INT DEFAULT 50
)
RETURNS JSONB
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  v_temp arena_temporadas;
  v_uid UUID := auth.uid();
BEGIN
  IF NOT public.is_painel_dev() THEN
    RAISE EXCEPTION 'Acesso negado';
  END IF;

  SELECT * INTO v_temp FROM arena_temporada_ativa();
  IF NOT FOUND THEN
    RETURN jsonb_build_object(
      'temporada', NULL,
      'itens', '[]'::jsonb
    );
  END IF;

  RETURN jsonb_build_object(
    'temporada', jsonb_build_object(
      'id', v_temp.id,
      'slug', v_temp.slug,
      'inicio', v_temp.inicio,
      'fim', v_temp.fim,
      'ativa', v_temp.ativa
    ),
    'itens', coalesce((
      SELECT jsonb_agg(row_to_json(x)::jsonb ORDER BY x.eu DESC, x.posicao)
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
          p.turma_id,
          p.professor_nome,
          p.dia_semana,
          p.turno,
          coalesce(ar.pontos_temporada, 0)::int AS pontos_temporada,
          coalesce(ar.partidas_jogadas, 0)::int AS partidas_jogadas,
          coalesce(ar.melhor_rodada_pontos, 0)::int AS melhor_rodada_pontos,
          (ar.profile_id IS NOT NULL) AS tem_ranking,
          p.ranking_oculto,
          (p.id = v_uid) AS eu
        FROM profiles p
        LEFT JOIN arena_ranking ar
          ON ar.profile_id = p.id AND ar.temporada_id = v_temp.id
        WHERE p.role IN ('student', 'teacher', 'admin')
          AND (
            p_busca IS NULL OR length(trim(p_busca)) = 0
            OR p.display_name ILIKE '%' || trim(p_busca) || '%'
            OR p.username ILIKE '%' || trim(p_busca) || '%'
            OR p.nome_completo ILIKE '%' || trim(p_busca) || '%'
            OR p.id::text ILIKE '%' || trim(p_busca) || '%'
          )
        ORDER BY (p.id = v_uid) DESC,
          coalesce(ar.pontos_temporada, 0) DESC,
          p.display_name ASC
        LIMIT greatest(1, least(coalesce(p_limit, 50), 300))
      ) x
    ), '[]'::jsonb)
  );
END;
$$;

CREATE OR REPLACE FUNCTION public.painel_set_ranking_oculto(p_profile_id uuid, p_oculto boolean)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  v_username text;
BEGIN
  IF NOT public.is_painel_dev() THEN
    RAISE EXCEPTION 'Acesso negado';
  END IF;

  UPDATE profiles SET ranking_oculto = coalesce(p_oculto, false)
  WHERE id = p_profile_id
  RETURNING username INTO v_username;

  IF v_username IS NULL THEN
    RAISE EXCEPTION 'Perfil não encontrado';
  END IF;

  PERFORM painel_audit(
    'set_ranking_oculto',
    'profiles',
    p_profile_id::text,
    jsonb_build_object('username', v_username, 'oculto', coalesce(p_oculto, false))
  );

  RETURN jsonb_build_object('profile_id', p_profile_id, 'username', v_username, 'ranking_oculto', coalesce(p_oculto, false));
END;
$$;

REVOKE ALL ON FUNCTION public.painel_set_ranking_oculto(uuid, boolean) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.painel_set_ranking_oculto(uuid, boolean) TO authenticated;

-- Conferência: quem ficou oculto
SELECT id, username, display_name, ranking_oculto
FROM public.profiles
WHERE ranking_oculto;
