-- Competição: cada rodada do dia soma PA no ranking (não só a melhor).
-- Limite diário continua em 3 rodadas. melhor_rodada_* segue só como desempate/estatística.

CREATE OR REPLACE FUNCTION finalizar_arena_competitiva(p_partida_id UUID)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_uid UUID;
  v_partida arena_partidas;
  v_pontos INT;
  v_acertos INT;
  v_total INT;
  v_tempo_ms INT;
  v_ranking arena_ranking;
  v_pontos_antes INT;
  v_hoje DATE := current_date;
  v_eh_melhor BOOLEAN := false;
BEGIN
  v_uid := auth.uid();
  IF v_uid IS NULL THEN RAISE EXCEPTION 'Não autenticado'; END IF;

  SELECT * INTO v_partida FROM arena_partidas
  WHERE id = p_partida_id AND profile_id = v_uid FOR UPDATE;

  IF NOT FOUND THEN RAISE EXCEPTION 'Partida não encontrada'; END IF;
  IF v_partida.finalizada_em IS NOT NULL THEN
    RETURN jsonb_build_object('already_finished', true, 'pontos_total', v_partida.pontos_total);
  END IF;

  SELECT coalesce(sum(pontos), 0), count(*) FILTER (WHERE correta), count(*), coalesce(sum(tempo_ms), 0)
  INTO v_pontos, v_acertos, v_total, v_tempo_ms
  FROM arena_respostas_partida
  WHERE partida_id = p_partida_id;

  IF v_total < v_partida.questoes_total THEN
    RAISE EXCEPTION 'Responda todas as questões antes de finalizar';
  END IF;

  UPDATE arena_partidas SET
    finalizada_em = now(),
    pontos_total = v_pontos,
    acertos = v_acertos,
    tempo_total_ms = v_tempo_ms
  WHERE id = p_partida_id;

  PERFORM touch_last_seen(v_uid);

  v_ranking := arena_garantir_ranking(v_uid);
  v_pontos_antes := v_ranking.pontos_temporada;

  -- Melhor rodada do dia (apenas desempate / histórico pessoal)
  v_eh_melhor :=
    v_ranking.melhor_rodada_data IS NULL
    OR v_ranking.melhor_rodada_data < v_hoje
    OR v_pontos > v_ranking.melhor_rodada_pontos
    OR (
      v_pontos = v_ranking.melhor_rodada_pontos
      AND v_tempo_ms < coalesce(v_ranking.tempo_total_melhor_ms, 999999999)
    );

  -- Toda rodada concluída soma no ranking da temporada
  UPDATE arena_ranking SET
    pontos_temporada = pontos_temporada + v_pontos,
    melhor_rodada_pontos = CASE WHEN v_eh_melhor THEN v_pontos ELSE melhor_rodada_pontos END,
    melhor_rodada_data = CASE WHEN v_eh_melhor THEN v_hoje ELSE melhor_rodada_data END,
    tempo_total_melhor_ms = CASE WHEN v_eh_melhor THEN v_tempo_ms ELSE tempo_total_melhor_ms END,
    partidas_jogadas = partidas_jogadas + 1
  WHERE profile_id = v_uid AND temporada_id = v_partida.temporada_id
  RETURNING * INTO v_ranking;

  PERFORM arena_atualizar_posicoes_cohorte(v_ranking.cohorte_id);

  SELECT * INTO v_ranking FROM arena_ranking
  WHERE profile_id = v_uid AND temporada_id = v_partida.temporada_id;

  IF v_ranking.pontos_temporada > v_pontos_antes THEN
    PERFORM notificar_amigos_ultrapassagem_arena(v_uid, v_pontos_antes, v_ranking.pontos_temporada);
  END IF;

  RETURN jsonb_build_object(
    'pontos_rodada', v_pontos,
    'acertos', v_acertos,
    'total', v_total,
    'tempo_total_ms', v_tempo_ms,
    'contou_ranking', true,
    'pontos_temporada', v_ranking.pontos_temporada,
    'posicao_cohort', v_ranking.posicao_cohort,
    'liga_id', v_ranking.liga_id
  );
END;
$$;

GRANT EXECUTE ON FUNCTION finalizar_arena_competitiva(UUID) TO authenticated;
