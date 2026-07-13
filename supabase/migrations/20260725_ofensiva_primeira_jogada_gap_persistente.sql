-- Ofensiva: só na 1ª jogada do dia; foguinho azul persiste; sem XP em revisão de lição.
-- Timezone Brasil para "hoje" (DB roda em UTC).

CREATE OR REPLACE FUNCTION public.app_hoje()
RETURNS DATE
LANGUAGE sql
STABLE
AS $$
  SELECT (now() AT TIME ZONE 'America/Sao_Paulo')::date;
$$;

-- Retorna TRUE se esta chamada contou a ofensiva do dia (primeira jogada).
DROP FUNCTION IF EXISTS public.atualizar_streak(UUID, BOOLEAN);

CREATE OR REPLACE FUNCTION public.atualizar_streak(
  p_profile_id UUID,
  p_apenas_entrada BOOLEAN DEFAULT false
)
RETURNS BOOLEAN
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_semana_atual TEXT;
  v_semana_anterior TEXT;
  v_hoje DATE := app_hoje();
  v_ontem DATE := app_hoje() - 1;
  v_gap INT;
  v_streak streaks%ROWTYPE;
  v_contou BOOLEAN := false;
BEGIN
  -- p_apenas_entrada mantido por compatibilidade (entrada não conta ofensiva).
  v_semana_atual := iso_week_label(v_hoje);
  v_semana_anterior := iso_week_label(v_hoje - 7);

  SELECT * INTO v_streak FROM streaks WHERE profile_id = p_profile_id FOR UPDATE;
  IF NOT FOUND THEN
    INSERT INTO streaks (
      profile_id, semanas_consecutivas, ultima_semana_ativa, recorde,
      dias_consecutivos, ultimo_dia_ativo, recorde_dias, ultimo_gap_dias
    ) VALUES (p_profile_id, 1, v_semana_atual, 1, 1, v_hoje, 1, 0);
    RETURN true;
  END IF;

  -- Foguinho azul (ultimo_gap_dias) NÃO é zerado aqui — persiste independente da ofensiva laranja.
  -- Só é sobrescrito quando há um novo intervalo de ausência (quebra de sequência).

  IF v_streak.ultimo_dia_ativo IS DISTINCT FROM v_hoje THEN
    v_contou := true;

    IF v_streak.ultimo_dia_ativo IS NOT NULL THEN
      v_gap := (v_hoje - v_streak.ultimo_dia_ativo)::INT;
    ELSE
      v_gap := 0;
    END IF;

    IF v_streak.ultimo_dia_ativo = v_ontem THEN
      UPDATE streaks SET
        dias_consecutivos = dias_consecutivos + 1,
        ultimo_dia_ativo = v_hoje,
        recorde_dias = GREATEST(recorde_dias, dias_consecutivos + 1),
        updated_at = now()
      WHERE profile_id = p_profile_id;
    ELSE
      UPDATE streaks SET
        dias_consecutivos = 1,
        ultimo_dia_ativo = v_hoje,
        recorde_dias = GREATEST(recorde_dias, 1),
        ultimo_gap_dias = CASE WHEN v_gap > 0 THEN v_gap ELSE ultimo_gap_dias END,
        updated_at = now()
      WHERE profile_id = p_profile_id;
    END IF;
  END IF;

  -- Recarrega para ofensiva semanal
  SELECT * INTO v_streak FROM streaks WHERE profile_id = p_profile_id;

  IF v_streak.ultima_semana_ativa IS DISTINCT FROM v_semana_atual THEN
    IF v_streak.ultima_semana_ativa = v_semana_anterior THEN
      UPDATE streaks SET
        semanas_consecutivas = semanas_consecutivas + 1,
        ultima_semana_ativa = v_semana_atual,
        recorde = GREATEST(recorde, semanas_consecutivas + 1),
        updated_at = now()
      WHERE profile_id = p_profile_id;
    ELSE
      UPDATE streaks SET
        semanas_consecutivas = 1,
        ultima_semana_ativa = v_semana_atual,
        recorde = GREATEST(recorde, 1),
        updated_at = now()
      WHERE profile_id = p_profile_id;
    END IF;
  END IF;

  RETURN v_contou;
END;
$$;

GRANT EXECUTE ON FUNCTION public.atualizar_streak(UUID, BOOLEAN) TO authenticated;
GRANT EXECUTE ON FUNCTION public.app_hoje() TO authenticated;

-- Entrada no app: só presença. NÃO conta ofensiva.
CREATE OR REPLACE FUNCTION public.touch_last_seen(p_profile_id UUID DEFAULT auth.uid())
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF p_profile_id IS NULL THEN RETURN; END IF;
  UPDATE profiles SET last_seen_at = now() WHERE id = p_profile_id;
END;
$$;

-- Quiz: sem XP em lição já concluída; ofensiva só na 1ª jogada do dia.
CREATE OR REPLACE FUNCTION public.finalizar_quiz(p_tentativa_id UUID)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_tentativa tentativas_quiz%ROWTYPE;
  v_quiz quizzes%ROWTYPE;
  v_licao licoes%ROWTYPE;
  v_acertos INT;
  v_total INT;
  v_xp INT;
  v_nota NUMERIC;
  v_next_licao UUID;
  v_ja_concluida BOOLEAN := false;
  v_ofensiva_contou BOOLEAN := false;
  v_dias INT := 0;
BEGIN
  IF auth.uid() IS NULL THEN
    RAISE EXCEPTION 'Não autenticado';
  END IF;

  SELECT * INTO v_tentativa FROM tentativas_quiz
  WHERE id = p_tentativa_id AND profile_id = auth.uid()
  FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Tentativa não encontrada';
  END IF;

  IF v_tentativa.finalizado_em IS NOT NULL THEN
    SELECT dias_consecutivos INTO v_dias FROM streaks WHERE profile_id = auth.uid();
    RETURN jsonb_build_object(
      'xp_ganho', v_tentativa.xp_ganho,
      'already_finished', true,
      'ofensiva_contou', false,
      'dias_consecutivos', coalesce(v_dias, 0),
      'revisao', false
    );
  END IF;

  SELECT count(*) FILTER (WHERE correta), count(*)
  INTO v_acertos, v_total
  FROM respostas_aluno WHERE tentativa_id = p_tentativa_id;

  SELECT * INTO v_quiz FROM quizzes WHERE id = v_tentativa.quiz_id;
  SELECT * INTO v_licao FROM licoes WHERE id = v_quiz.licao_id;

  SELECT coalesce(status = 'completed', false) INTO v_ja_concluida
  FROM progresso_licao
  WHERE profile_id = auth.uid() AND licao_id = v_licao.id;

  v_nota := CASE WHEN v_total > 0 THEN round(100.0 * v_acertos / v_total, 2) ELSE 0 END;

  IF coalesce(v_ja_concluida, false) THEN
    v_xp := 0;
  ELSE
    v_xp := calcular_xp_quiz(v_acertos, v_total, v_quiz.xp_base);
  END IF;

  UPDATE tentativas_quiz SET
    finalizado_em = now(),
    acertos = v_acertos,
    total = v_total,
    xp_ganho = v_xp
  WHERE id = p_tentativa_id;

  IF v_xp > 0 THEN
    INSERT INTO xp_eventos (profile_id, fonte, referencia_id, xp)
    VALUES (auth.uid(), 'quiz', p_tentativa_id, v_xp);
    UPDATE profiles SET xp_total = xp_total + v_xp WHERE id = auth.uid();
  END IF;

  v_ofensiva_contou := atualizar_streak(auth.uid());

  UPDATE progresso_licao SET
    status = 'completed',
    melhor_nota = GREATEST(coalesce(melhor_nota, 0), v_nota),
    tentativas = tentativas + 1,
    updated_at = now()
  WHERE profile_id = auth.uid() AND licao_id = v_licao.id;

  IF NOT FOUND THEN
    INSERT INTO progresso_licao (profile_id, licao_id, status, melhor_nota, tentativas)
    VALUES (auth.uid(), v_licao.id, 'completed', v_nota, 1);
  END IF;

  SELECT l.id INTO v_next_licao
  FROM licoes l
  WHERE l.modulo_id = v_licao.modulo_id AND l.ordem > v_licao.ordem
  ORDER BY l.ordem LIMIT 1;

  IF v_next_licao IS NULL THEN
    SELECT l.id INTO v_next_licao
    FROM licoes l
    JOIN modulos m ON m.id = l.modulo_id
    JOIN modulos m_atual ON m_atual.id = v_licao.modulo_id
    WHERE m.trilha_id = m_atual.trilha_id AND m.ordem > m_atual.ordem
    ORDER BY m.ordem, l.ordem LIMIT 1;
  END IF;

  IF v_next_licao IS NOT NULL THEN
    INSERT INTO progresso_licao (profile_id, licao_id, status)
    VALUES (auth.uid(), v_next_licao, 'available')
    ON CONFLICT (profile_id, licao_id)
    DO UPDATE SET status = 'available', updated_at = now()
    WHERE progresso_licao.status = 'locked';
  END IF;

  IF v_xp > 0 THEN
    PERFORM processar_ranking_apos_xp(auth.uid(), v_xp);
  END IF;
  PERFORM conceder_badges(auth.uid());
  PERFORM agendar_revisoes_tentativa(p_tentativa_id);

  SELECT dias_consecutivos INTO v_dias FROM streaks WHERE profile_id = auth.uid();

  RETURN jsonb_build_object(
    'xp_ganho', v_xp,
    'acertos', v_acertos,
    'total', v_total,
    'nota', v_nota,
    'ofensiva_contou', v_ofensiva_contou,
    'dias_consecutivos', coalesce(v_dias, 0),
    'revisao', coalesce(v_ja_concluida, false)
  );
END;
$$;

-- Computador: ofensiva também em revisão (sem XP); flag ofensiva_contou.
CREATE OR REPLACE FUNCTION public.finalizar_sessao_computador(
  p_sessao_id UUID,
  p_acertos INT,
  p_total INT,
  p_profile_id UUID DEFAULT auth.uid()
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_sessao modo_computador_sessoes%ROWTYPE;
  v_xp INT;
  v_nota NUMERIC;
  v_ja_concluida BOOLEAN;
  v_ofensiva_contou BOOLEAN := false;
  v_dias INT := 0;
BEGIN
  IF p_profile_id IS NULL OR p_profile_id <> auth.uid() THEN
    RAISE EXCEPTION 'Não autenticado';
  END IF;

  SELECT * INTO v_sessao FROM modo_computador_sessoes
  WHERE id = p_sessao_id AND ativo = true;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Sessão não encontrada';
  END IF;

  IF p_total <= 0 THEN
    RAISE EXCEPTION 'Total inválido';
  END IF;

  SELECT status = 'completed' INTO v_ja_concluida
  FROM progresso_modo_computador
  WHERE profile_id = p_profile_id AND sessao_id = p_sessao_id;

  v_nota := round(100.0 * p_acertos / p_total, 2);

  IF coalesce(v_ja_concluida, false) THEN
    v_xp := 0;
  ELSE
    v_xp := calcular_xp_quiz(p_acertos, p_total, v_sessao.xp_base);
  END IF;

  INSERT INTO progresso_modo_computador (profile_id, sessao_id, status, melhor_nota, tentativas, concluido_em, updated_at)
  VALUES (
    p_profile_id, p_sessao_id, 'completed', v_nota, 1, now(), now()
  )
  ON CONFLICT (profile_id, sessao_id) DO UPDATE SET
    status = 'completed',
    melhor_nota = GREATEST(coalesce(progresso_modo_computador.melhor_nota, 0), v_nota),
    tentativas = progresso_modo_computador.tentativas + 1,
    concluido_em = coalesce(progresso_modo_computador.concluido_em, now()),
    updated_at = now();

  IF v_xp > 0 THEN
    INSERT INTO xp_eventos (profile_id, fonte, referencia_id, xp)
    VALUES (p_profile_id, 'modo_computador', p_sessao_id, v_xp);
    UPDATE profiles SET xp_total = xp_total + v_xp WHERE id = p_profile_id;
    PERFORM processar_ranking_apos_xp(p_profile_id, v_xp);
    PERFORM conceder_badges(p_profile_id);
  END IF;

  v_ofensiva_contou := atualizar_streak(p_profile_id);
  SELECT dias_consecutivos INTO v_dias FROM streaks WHERE profile_id = p_profile_id;

  RETURN jsonb_build_object(
    'xp_ganho', v_xp,
    'acertos', p_acertos,
    'total', p_total,
    'nota', v_nota,
    'already_finished', coalesce(v_ja_concluida, false),
    'ofensiva_contou', v_ofensiva_contou,
    'dias_consecutivos', coalesce(v_dias, 0)
  );
END;
$$;

-- Arena competitiva: conta ofensiva na 1ª finalização do dia (não só via touch).
CREATE OR REPLACE FUNCTION public.finalizar_arena_competitiva(p_partida_id UUID)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_uid UUID;
  v_partida arena_partidas;
  v_pontos_questoes INT;
  v_pontos INT;
  v_bonus INT := 0;
  v_acertos INT;
  v_total INT;
  v_tempo_ms INT;
  v_ranking arena_ranking;
  v_pontos_antes INT;
  v_hoje DATE := app_hoje();
  v_eh_melhor BOOLEAN := false;
  v_ofensiva_contou BOOLEAN := false;
BEGIN
  v_uid := auth.uid();
  IF v_uid IS NULL THEN RAISE EXCEPTION 'Não autenticado'; END IF;

  SELECT * INTO v_partida FROM arena_partidas
  WHERE id = p_partida_id AND profile_id = v_uid FOR UPDATE;

  IF NOT FOUND THEN RAISE EXCEPTION 'Partida não encontrada'; END IF;
  IF v_partida.finalizada_em IS NOT NULL THEN
    RETURN jsonb_build_object('already_finished', true, 'pontos_total', v_partida.pontos_total, 'ofensiva_contou', false);
  END IF;

  SELECT coalesce(sum(pontos), 0), count(*) FILTER (WHERE correta), count(*), coalesce(sum(tempo_ms), 0)
  INTO v_pontos_questoes, v_acertos, v_total, v_tempo_ms
  FROM arena_respostas_partida
  WHERE partida_id = p_partida_id;

  IF v_total < v_partida.questoes_total THEN
    RAISE EXCEPTION 'Responda todas as questões antes de finalizar';
  END IF;

  IF v_acertos = v_total AND v_total = 8 THEN
    v_bonus := 3;
  END IF;

  v_pontos := v_pontos_questoes + v_bonus;

  UPDATE arena_partidas SET
    finalizada_em = now(),
    pontos_total = v_pontos,
    acertos = v_acertos,
    tempo_total_ms = v_tempo_ms
  WHERE id = p_partida_id;

  PERFORM touch_last_seen(v_uid);
  v_ofensiva_contou := atualizar_streak(v_uid);

  v_ranking := arena_garantir_ranking(v_uid);
  v_pontos_antes := v_ranking.pontos_temporada;

  v_eh_melhor :=
    v_ranking.melhor_rodada_data IS NULL
    OR v_ranking.melhor_rodada_data < v_hoje
    OR v_pontos > v_ranking.melhor_rodada_pontos
    OR (
      v_pontos = v_ranking.melhor_rodada_pontos
      AND v_tempo_ms < coalesce(v_ranking.tempo_total_melhor_ms, 999999999)
    );

  UPDATE arena_ranking SET
    pontos_temporada = greatest(0, pontos_temporada + v_pontos),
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
    'pontos_questoes', v_pontos_questoes,
    'bonus_gabarito', v_bonus,
    'acertos', v_acertos,
    'total', v_total,
    'tempo_total_ms', v_tempo_ms,
    'contou_ranking', true,
    'pontos_temporada', v_ranking.pontos_temporada,
    'posicao_cohort', v_ranking.posicao_cohort,
    'liga_id', v_ranking.liga_id,
    'ofensiva_contou', v_ofensiva_contou
  );
END;
$$;

-- Duelo: conta ofensiva ao finalizar a própria partida.
CREATE OR REPLACE FUNCTION public.finalizar_duelo(p_sala_id UUID)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_uid UUID;
  v_sala duelo_salas%ROWTYPE;
  v_meus_pontos INT;
  v_oponente_pontos INT;
  v_acertos INT;
  v_total INT;
  v_total_questoes INT;
  v_vencedor UUID;
  v_ofensiva_contou BOOLEAN := false;
BEGIN
  v_uid := auth.uid();
  IF v_uid IS NULL THEN RAISE EXCEPTION 'Não autenticado'; END IF;

  SELECT * INTO v_sala FROM duelo_salas
  WHERE id = p_sala_id FOR UPDATE;

  IF NOT FOUND THEN RAISE EXCEPTION 'Duelo não encontrado'; END IF;
  IF v_uid NOT IN (v_sala.desafiante_id, v_sala.desafiado_id) THEN
    RAISE EXCEPTION 'Acesso negado';
  END IF;

  SELECT count(*) INTO v_total_questoes FROM duelo_questoes WHERE sala_id = p_sala_id;

  SELECT count(*) FILTER (WHERE correta), count(*)
  INTO v_acertos, v_total
  FROM duelo_respostas
  WHERE sala_id = p_sala_id AND profile_id = v_uid;

  IF v_uid = v_sala.desafiante_id THEN
    v_meus_pontos := v_sala.pontos_desafiante;
    v_oponente_pontos := v_sala.pontos_desafiado;
  ELSE
    v_meus_pontos := v_sala.pontos_desafiado;
    v_oponente_pontos := v_sala.pontos_desafiante;
  END IF;

  IF v_sala.status = 'finalizado' THEN
    RETURN jsonb_build_object(
      'ja_finalizado', true,
      'aguardando', false,
      'vencedor_id', v_sala.vencedor_id,
      'empate', v_sala.vencedor_id IS NULL,
      'meus_pontos', v_meus_pontos,
      'oponente_pontos', v_oponente_pontos,
      'acertos', v_acertos,
      'total', coalesce(nullif(v_total, 0), v_total_questoes),
      'sou_vencedor', v_sala.vencedor_id = v_uid,
      'ofensiva_contou', false
    );
  END IF;

  -- Conta ofensiva na 1ª vez que o jogador marca pronto no dia
  v_ofensiva_contou := atualizar_streak(v_uid);

  IF v_uid = v_sala.desafiante_id THEN
    UPDATE duelo_salas SET desafiante_pronto = true WHERE id = p_sala_id;
  ELSE
    UPDATE duelo_salas SET desafiado_pronto = true WHERE id = p_sala_id;
  END IF;

  SELECT * INTO v_sala FROM duelo_salas WHERE id = p_sala_id;

  IF NOT (v_sala.desafiante_pronto AND v_sala.desafiado_pronto) THEN
    RETURN jsonb_build_object(
      'aguardando', true,
      'meus_pontos', v_meus_pontos,
      'oponente_pontos', v_oponente_pontos,
      'acertos', v_acertos,
      'total', coalesce(nullif(v_total, 0), v_total_questoes),
      'ofensiva_contou', v_ofensiva_contou
    );
  END IF;

  v_vencedor := CASE
    WHEN v_sala.pontos_desafiante > v_sala.pontos_desafiado THEN v_sala.desafiante_id
    WHEN v_sala.pontos_desafiado > v_sala.pontos_desafiante THEN v_sala.desafiado_id
    ELSE NULL
  END;

  UPDATE duelo_salas SET
    status = 'finalizado',
    finalizada_em = now(),
    vencedor_id = v_vencedor
  WHERE id = p_sala_id;

  RETURN jsonb_build_object(
    'aguardando', false,
    'vencedor_id', v_vencedor,
    'empate', v_vencedor IS NULL,
    'meus_pontos', v_meus_pontos,
    'oponente_pontos', v_oponente_pontos,
    'acertos', v_acertos,
    'total', coalesce(nullif(v_total, 0), v_total_questoes),
    'sou_vencedor', v_vencedor = v_uid,
    'ofensiva_contou', v_ofensiva_contou
  );
END;
$$;
