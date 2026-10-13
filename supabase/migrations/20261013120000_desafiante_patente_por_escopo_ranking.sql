-- Desafiante no ranking GLOBAL usa posição global (2–4 se há Lendário; 1–3 senão).
-- No ranking de ALUNOS (e turma) continua pela posição entre alunos.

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
    ) al ON al.pid = p.id
    LEFT JOIN arena_ranking ar
      ON ar.profile_id = p.id AND ar.temporada_id = v_temp.id
    WHERE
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
    ORDER BY greatest(0, coalesce(ar.pontos_temporada, 0)) DESC, p.display_name ASC
    LIMIT 500
  ) ranked;

  RETURN v_result;
END;
$function$;
