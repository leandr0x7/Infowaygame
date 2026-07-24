-- Inclui role nos payloads de ranking/amigos para o selo de professor verificado.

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
  v_result JSONB;
BEGIN
  v_uid := auth.uid();
  IF v_uid IS NULL THEN RAISE EXCEPTION 'Não autenticado'; END IF;

  SELECT * INTO v_temp FROM arena_temporada_ativa();
  IF NOT FOUND THEN
    RETURN '[]'::jsonb;
  END IF;

  IF p_escopo = 'turma' THEN
    SELECT professor, dia_semana, turno
    INTO v_prof, v_dia, v_turno
    FROM perfil_campos_turma(v_uid);

    IF v_prof IS NULL OR v_dia IS NULL OR v_turno IS NULL THEN
      RETURN '[]'::jsonb;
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

CREATE OR REPLACE FUNCTION public.listar_amigos()
RETURNS JSONB
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_uid UUID;
  v_temp arena_temporadas;
  v_result JSONB;
BEGIN
  v_uid := auth.uid();
  IF v_uid IS NULL THEN RAISE EXCEPTION 'Não autenticado'; END IF;

  SELECT * INTO v_temp FROM arena_temporada_ativa();

  SELECT coalesce(jsonb_agg(row_to_json(t)::jsonb ORDER BY t.display_name), '[]'::jsonb)
  INTO v_result
  FROM (
    SELECT
      p.id,
      coalesce(p.nome_completo, p.display_name) AS display_name,
      p.avatar_url,
      p.username,
      p.codigo_aluno,
      p.role,
      p.last_seen_at,
      (p.last_seen_at IS NOT NULL AND p.last_seen_at > now() - INTERVAL '3 minutes') AS online,
      coalesce(l.nome, 'Pedra') AS liga_nome,
      coalesce(l.slug, 'pedra') AS liga_slug,
      coalesce(ar.pontos_temporada, 0) AS pontos_temporada
    FROM amizades a
    JOIN profiles p ON p.id = CASE
      WHEN a.usuario_envio_id = v_uid THEN a.usuario_recebe_id
      ELSE a.usuario_envio_id
    END
    LEFT JOIN arena_ranking ar ON ar.profile_id = p.id
      AND ar.temporada_id = v_temp.id
    LEFT JOIN ligas l ON l.id = coalesce(ar.liga_id, p.liga_arena_id, arena_liga_pedra_id())
    WHERE a.status = 'aceito'
      AND v_uid IN (a.usuario_envio_id, a.usuario_recebe_id)
  ) t;

  RETURN jsonb_build_object('amigos', v_result);
END;
$$;
