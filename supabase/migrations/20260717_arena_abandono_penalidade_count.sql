-- Abandono competitivo: penalidade de PA, contagem diária confiável e ranking atualizado

-- Penalidade fixa ao abandonar uma rodada (além de não somar pontos parciais)
CREATE OR REPLACE FUNCTION arena_penalidade_abandono()
RETURNS INT
LANGUAGE sql
IMMUTABLE
AS $$
  SELECT -75;
$$;

-- Abandonar: finaliza partida, aplica penalidade no ranking e consome cota diária
CREATE OR REPLACE FUNCTION abandonar_arena_competitiva(p_partida_id UUID)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_uid UUID;
  v_partida arena_partidas;
  v_acertos INT;
  v_tempo_ms INT;
  v_ranking arena_ranking;
  v_penalidade INT := arena_penalidade_abandono();
  v_pontos_rodada INT;
  v_pontos_temporada INT;
BEGIN
  v_uid := auth.uid();
  IF v_uid IS NULL THEN RAISE EXCEPTION 'Não autenticado'; END IF;

  SELECT * INTO v_partida FROM arena_partidas
  WHERE id = p_partida_id AND profile_id = v_uid FOR UPDATE;

  IF NOT FOUND THEN RAISE EXCEPTION 'Partida não encontrada'; END IF;

  IF v_partida.finalizada_em IS NOT NULL THEN
    RETURN jsonb_build_object(
      'already_finished', true,
      'pontos_rodada', 0,
      'abandonou', true,
      'contou_ranking', false,
      'partidas_hoje', arena_partidas_hoje_count(v_uid),
      'partidas_restantes_hoje', greatest(0, 3 - arena_partidas_hoje_count(v_uid))
    );
  END IF;

  SELECT count(*) FILTER (WHERE correta), coalesce(sum(tempo_ms), 0)
  INTO v_acertos, v_tempo_ms
  FROM arena_respostas_partida
  WHERE partida_id = p_partida_id;

  v_pontos_rodada := v_penalidade;

  UPDATE arena_partidas SET
    finalizada_em = now(),
    pontos_total = v_pontos_rodada,
    acertos = v_acertos,
    tempo_total_ms = v_tempo_ms
  WHERE id = p_partida_id;

  v_ranking := arena_garantir_ranking(v_uid);

  UPDATE arena_ranking SET
    pontos_temporada = greatest(0, pontos_temporada + v_penalidade),
    partidas_jogadas = partidas_jogadas + 1
  WHERE profile_id = v_uid AND temporada_id = v_partida.temporada_id
  RETURNING * INTO v_ranking;

  v_pontos_temporada := v_ranking.pontos_temporada;

  PERFORM arena_atualizar_posicoes_cohorte(v_ranking.cohorte_id);

  SELECT pontos_temporada, posicao_cohort, liga_id
  INTO v_pontos_temporada, v_ranking.posicao_cohort, v_ranking.liga_id
  FROM arena_ranking
  WHERE profile_id = v_uid AND temporada_id = v_partida.temporada_id;

  RETURN jsonb_build_object(
    'pontos_rodada', v_pontos_rodada,
    'acertos', v_acertos,
    'total', v_partida.questoes_total,
    'tempo_total_ms', v_tempo_ms,
    'contou_ranking', true,
    'pontos_temporada', v_pontos_temporada,
    'posicao_cohort', v_ranking.posicao_cohort,
    'liga_id', v_ranking.liga_id,
    'abandonou', true,
    'penalidade_abandono', abs(v_penalidade),
    'partidas_hoje', arena_partidas_hoje_count(v_uid),
    'partidas_restantes_hoje', greatest(0, 3 - arena_partidas_hoje_count(v_uid))
  );
END;
$$;

-- Ranking: encerra partidas órfãs antes de contar rodadas do dia
CREATE OR REPLACE FUNCTION obter_ranking_arena()
RETURNS JSONB
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_uid UUID;
  v_temp arena_temporadas;
  v_ranking arena_ranking;
  v_liga ligas;
  v_dias INT;
  v_hoje INT;
  v_leaderboard JSONB;
  v_posicao INT;
  v_inscrito BOOLEAN := true;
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

  IF v_ranking IS NOT NULL THEN
    SELECT * INTO v_liga FROM ligas WHERE id = v_ranking.liga_id;
    v_hoje := arena_partidas_hoje_count(v_uid);
  ELSE
    v_hoje := 0;
  END IF;

  v_dias := greatest(0, (v_temp.fim - current_date));

  SELECT posicao INTO v_posicao
  FROM (
    SELECT
      p.id AS profile_id,
      row_number() OVER (
        ORDER BY coalesce(ar.pontos_temporada, 0) DESC,
          coalesce(ar.tempo_total_melhor_ms, 999999999) ASC,
          coalesce(ar.melhor_rodada_pontos, 0) DESC,
          p.display_name ASC
      )::int AS posicao
    FROM profiles p
    LEFT JOIN arena_ranking ar
      ON ar.profile_id = p.id AND ar.temporada_id = v_temp.id
    WHERE p.role = 'student' OR p.id = v_uid
  ) ranked
  WHERE profile_id = v_uid;

  v_leaderboard := listar_ranking_arena('global');
  IF jsonb_array_length(v_leaderboard) > 5 THEN
    v_leaderboard := (
      SELECT coalesce(jsonb_agg(elem ORDER BY (elem->>'posicao')::int), '[]'::jsonb)
      FROM (
        SELECT elem
        FROM jsonb_array_elements(v_leaderboard) AS elem
        ORDER BY (elem->>'posicao')::int
        LIMIT 5
      ) top5
    );
  END IF;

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
    'pontos_temporada', coalesce(v_ranking.pontos_temporada, 0),
    'partidas_hoje', v_hoje,
    'partidas_restantes_hoje', greatest(0, 3 - v_hoje),
    'leaderboard', v_leaderboard
  );
END;
$$;

-- Encerra partidas abandonadas no navegador mais cedo (com respostas: 10 min; sem respostas: 2 min)
CREATE OR REPLACE FUNCTION arena_encerrar_partidas_competitivas_stale(p_uid UUID)
RETURNS INT
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_partida_id UUID;
  v_count INT := 0;
BEGIN
  FOR v_partida_id IN
    SELECT p.id
    FROM arena_partidas p
    WHERE p.profile_id = p_uid
      AND p.finalizada_em IS NULL
      AND p.modo = 'competitivo'
      AND (
        p.iniciada_em < now() - INTERVAL '10 minutes'
        OR (
          p.iniciada_em < now() - INTERVAL '2 minutes'
          AND NOT EXISTS (
            SELECT 1 FROM arena_respostas_partida r WHERE r.partida_id = p.id
          )
        )
      )
  LOOP
    PERFORM abandonar_arena_competitiva(v_partida_id);
    v_count := v_count + 1;
  END LOOP;

  RETURN v_count;
END;
$$;

GRANT EXECUTE ON FUNCTION arena_penalidade_abandono() TO authenticated;
