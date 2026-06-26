-- Ranking Arena: incluir quem já pontuou na temporada (ex.: professores que jogam Arena)

CREATE OR REPLACE FUNCTION listar_ranking_arena(p_escopo TEXT DEFAULT 'global')
RETURNS JSONB
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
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
$$;
