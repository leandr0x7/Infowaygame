-- Arena competitiva, ranking por turma + global, badges automáticos e
-- notificações de ranking (ultrapassagem / Top 3).

-- Nova fonte de XP para a Arena.
ALTER TYPE xp_fonte ADD VALUE IF NOT EXISTS 'arena';

-- ── Concessão automática de badges (+ notificação de conquista) ─────────
CREATE OR REPLACE FUNCTION conceder_badges(p_profile_id UUID)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  b RECORD;
  v_tipo TEXT;
  v_valor NUMERIC;
  v_atingiu BOOLEAN;
  v_licoes INT;
  v_streak INT;
  v_xp INT;
BEGIN
  SELECT count(*) FILTER (WHERE status = 'completed') INTO v_licoes
  FROM progresso_licao WHERE profile_id = p_profile_id;

  SELECT coalesce(max(semanas_consecutivas), 0) INTO v_streak
  FROM streaks WHERE profile_id = p_profile_id;

  SELECT coalesce(xp_total, 0) INTO v_xp FROM profiles WHERE id = p_profile_id;

  FOR b IN
    SELECT * FROM badges
    WHERE id NOT IN (
      SELECT badge_id FROM badges_usuario WHERE profile_id = p_profile_id
    )
  LOOP
    v_tipo := b.criterio->>'tipo';
    v_valor := coalesce((b.criterio->>'valor')::numeric, 0);
    v_atingiu := false;

    IF v_tipo = 'licoes' AND v_licoes >= v_valor THEN v_atingiu := true;
    ELSIF v_tipo = 'streak' AND v_streak >= v_valor THEN v_atingiu := true;
    ELSIF v_tipo = 'xp' AND v_xp >= v_valor THEN v_atingiu := true;
    END IF;

    IF v_atingiu THEN
      INSERT INTO badges_usuario (profile_id, badge_id)
      VALUES (p_profile_id, b.id)
      ON CONFLICT (profile_id, badge_id) DO NOTHING;

      PERFORM criar_notificacao(
        p_profile_id, 'conquista',
        'Nova conquista desbloqueada! 🏅',
        'Você ganhou a badge "' || b.nome || '".',
        '🏅', jsonb_build_object('badge_slug', b.slug)
      );
    END IF;
  END LOOP;
END;
$$;

-- ── Notificações de ranking semanal após ganho de XP ────────────────────
-- Escopo: turma do aluno. Avisa quem foi ultrapassado e parabeniza o
-- aluno quando ele entra no Top 3.
CREATE OR REPLACE FUNCTION processar_ranking_apos_xp(p_profile_id UUID, p_xp INT)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_turma UUID;
  v_nome TEXT;
  v_xp_depois INT;
  v_xp_antes INT;
  v_pos_antes INT;
  v_pos_depois INT;
  r RECORD;
BEGIN
  IF p_xp IS NULL OR p_xp <= 0 THEN RETURN; END IF;

  SELECT turma_id, display_name INTO v_turma, v_nome
  FROM profiles WHERE id = p_profile_id;
  IF v_turma IS NULL THEN RETURN; END IF;

  SELECT coalesce(sum(xp), 0)::int INTO v_xp_depois
  FROM xp_eventos
  WHERE profile_id = p_profile_id
    AND created_at >= iso_week_start()
    AND created_at < iso_week_start() + INTERVAL '7 days';
  v_xp_antes := v_xp_depois - p_xp;

  v_pos_antes := 1;
  v_pos_depois := 1;

  -- Itera competidores da mesma turma com XP semanal.
  FOR r IN
    SELECT p.id, p.display_name,
           coalesce(sum(xe.xp), 0)::int AS xp_sem
    FROM profiles p
    LEFT JOIN xp_eventos xe ON xe.profile_id = p.id
      AND xe.created_at >= iso_week_start()
      AND xe.created_at < iso_week_start() + INTERVAL '7 days'
    WHERE p.turma_id = v_turma
      AND p.id <> p_profile_id
      AND p.role = 'student'
    GROUP BY p.id, p.display_name
  LOOP
    -- Posição (1 + nº de competidores à frente).
    IF r.xp_sem > v_xp_antes THEN v_pos_antes := v_pos_antes + 1; END IF;
    IF r.xp_sem > v_xp_depois THEN v_pos_depois := v_pos_depois + 1; END IF;

    -- Ultrapassagem: antes estava atrás/empatado, agora está à frente.
    IF v_xp_antes <= r.xp_sem AND v_xp_depois > r.xp_sem THEN
      PERFORM criar_notificacao(
        r.id, 'ultrapassagem',
        v_nome || ' te ultrapassou! 😱',
        v_nome || ' passou na sua frente no ranking semanal. Revanche?',
        '⚔️', jsonb_build_object('rival_id', p_profile_id)
      );
    END IF;
  END LOOP;

  -- Entrou no Top 3 (subiu de posição).
  IF v_pos_depois <= 3 AND v_pos_depois < v_pos_antes THEN
    PERFORM criar_notificacao(
      p_profile_id, 'subiu_ranking',
      'Parabéns! Você subiu para o Top ' || v_pos_depois || ' 🏆',
      'Você está em #' || v_pos_depois || ' no ranking da sua turma esta semana!',
      '🏆', jsonb_build_object('posicao', v_pos_depois)
    );
  END IF;
END;
$$;

-- ── Finalizar Arena (perguntas avulsas → XP + ranking) ──────────────────
CREATE OR REPLACE FUNCTION finalizar_arena(p_acertos INT, p_total INT)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_xp INT;
BEGIN
  IF auth.uid() IS NULL THEN
    RAISE EXCEPTION 'Não autenticado';
  END IF;
  IF p_total IS NULL OR p_total <= 0 THEN
    RETURN jsonb_build_object('xp_ganho', 0, 'acertos', 0, 'total', 0);
  END IF;

  -- 5 XP por acerto + bônus de 10 por rodada perfeita.
  v_xp := p_acertos * 5;
  IF p_acertos = p_total THEN v_xp := v_xp + 10; END IF;

  IF v_xp > 0 THEN
    INSERT INTO xp_eventos (profile_id, fonte, xp)
    VALUES (auth.uid(), 'arena', v_xp);

    UPDATE profiles SET xp_total = xp_total + v_xp WHERE id = auth.uid();

    PERFORM atualizar_streak(auth.uid());
    PERFORM processar_ranking_apos_xp(auth.uid(), v_xp);
    PERFORM conceder_badges(auth.uid());
  END IF;

  RETURN jsonb_build_object(
    'xp_ganho', v_xp,
    'acertos', p_acertos,
    'total', p_total
  );
END;
$$;

-- ── Redefinição de finalizar_quiz: agora concede badges e dispara as ────
-- notificações de ranking após o ganho de XP.
CREATE OR REPLACE FUNCTION finalizar_quiz(p_tentativa_id UUID)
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
    RETURN jsonb_build_object('xp_ganho', v_tentativa.xp_ganho, 'already_finished', true);
  END IF;

  SELECT count(*) FILTER (WHERE correta), count(*)
  INTO v_acertos, v_total
  FROM respostas_aluno WHERE tentativa_id = p_tentativa_id;

  SELECT * INTO v_quiz FROM quizzes WHERE id = v_tentativa.quiz_id;
  v_xp := calcular_xp_quiz(v_acertos, v_total, v_quiz.xp_base);
  v_nota := CASE WHEN v_total > 0 THEN round(100.0 * v_acertos / v_total, 2) ELSE 0 END;

  UPDATE tentativas_quiz SET
    finalizado_em = now(),
    acertos = v_acertos,
    total = v_total,
    xp_ganho = v_xp
  WHERE id = p_tentativa_id;

  INSERT INTO xp_eventos (profile_id, fonte, referencia_id, xp)
  VALUES (auth.uid(), 'quiz', p_tentativa_id, v_xp);

  UPDATE profiles SET xp_total = xp_total + v_xp WHERE id = auth.uid();

  PERFORM atualizar_streak(auth.uid());

  SELECT * INTO v_licao FROM licoes WHERE id = v_quiz.licao_id;

  UPDATE progresso_licao SET
    status = 'completed',
    melhor_nota = GREATEST(coalesce(melhor_nota, 0), v_nota),
    tentativas = tentativas + 1,
    updated_at = now()
  WHERE profile_id = auth.uid() AND licao_id = v_licao.id;

  -- Próxima lição no mesmo módulo
  SELECT l.id INTO v_next_licao
  FROM licoes l
  WHERE l.modulo_id = v_licao.modulo_id AND l.ordem > v_licao.ordem
  ORDER BY l.ordem LIMIT 1;

  -- Se não há próxima no módulo, primeira do próximo módulo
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

  -- Recompensas extra: badges + notificações de ranking.
  PERFORM processar_ranking_apos_xp(auth.uid(), v_xp);
  PERFORM conceder_badges(auth.uid());

  RETURN jsonb_build_object(
    'xp_ganho', v_xp,
    'acertos', v_acertos,
    'total', v_total,
    'nota', v_nota
  );
END;
$$;

-- ── View: ranking semanal por turma ─────────────────────────────────────
CREATE OR REPLACE VIEW leaderboard_turma_semanal
WITH (security_invoker = true)
AS
SELECT
  p.id AS profile_id,
  p.turma_id,
  p.username,
  p.display_name,
  p.avatar_url,
  p.xp_total,
  coalesce(sum(xe.xp), 0)::int AS xp_semana,
  row_number() OVER (
    PARTITION BY p.turma_id
    ORDER BY coalesce(sum(xe.xp), 0) DESC, p.xp_total DESC
  ) AS posicao
FROM profiles p
LEFT JOIN xp_eventos xe ON xe.profile_id = p.id
  AND xe.created_at >= iso_week_start()
  AND xe.created_at < iso_week_start() + INTERVAL '7 days'
WHERE p.role = 'student' AND p.turma_id IS NOT NULL
GROUP BY p.id, p.turma_id, p.username, p.display_name, p.avatar_url, p.xp_total;

-- ── Função p/ sortear pool de questões da Arena ─────────────────────────
-- Retorna questões aleatórias (opcionalmente por dificuldade) com as
-- alternativas embutidas em JSON.
CREATE OR REPLACE FUNCTION arena_questoes(p_dificuldade TEXT DEFAULT NULL, p_limit INT DEFAULT 10)
RETURNS TABLE (
  id UUID,
  enunciado TEXT,
  tipo questao_tipo,
  explicacao TEXT,
  ilustracao TEXT,
  dificuldade TEXT,
  alternativas JSONB
)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT q.id, q.enunciado, q.tipo, q.explicacao, q.ilustracao, q.dificuldade,
    coalesce(
      (SELECT jsonb_agg(jsonb_build_object(
          'id', a.id, 'texto', a.texto, 'correta', a.correta, 'ordem', a.ordem
        ) ORDER BY a.ordem)
       FROM alternativas a WHERE a.questao_id = q.id),
      '[]'::jsonb
    ) AS alternativas
  FROM questoes q
  WHERE (p_dificuldade IS NULL OR q.dificuldade = p_dificuldade)
    AND EXISTS (SELECT 1 FROM alternativas a WHERE a.questao_id = q.id)
  ORDER BY random()
  LIMIT greatest(p_limit, 1);
$$;

GRANT EXECUTE ON FUNCTION finalizar_arena(INT, INT) TO authenticated;
GRANT EXECUTE ON FUNCTION arena_questoes(TEXT, INT) TO authenticated;
GRANT EXECUTE ON FUNCTION conceder_badges(UUID) TO authenticated;
