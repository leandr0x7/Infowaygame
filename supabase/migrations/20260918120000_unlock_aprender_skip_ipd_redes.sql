-- Aprender: pular o módulo IPD Redes (só Competição) ao desbloquear a próxima
-- lição, e reparar quem ficou preso depois do BOSS de armazenamento / módulos
-- novos (checkbox, na prática) inseridos depois da conclusão anterior.

CREATE OR REPLACE FUNCTION public.proxima_licao_aprender(p_licao_id uuid)
RETURNS uuid
LANGUAGE sql
STABLE
SET search_path = public
AS $$
  WITH atual AS (
    SELECT l.id, l.modulo_id, l.ordem, m.trilha_id, m.ordem AS modulo_ordem
    FROM licoes l
    JOIN modulos m ON m.id = l.modulo_id
    WHERE l.id = p_licao_id
  )
  SELECT l.id
  FROM licoes l
  JOIN modulos m ON m.id = l.modulo_id
  JOIN atual a ON m.trilha_id = a.trilha_id
  WHERE l.ativo = true
    -- mesmo id que IPD_REDES_MODULO_ID em src/lib/quiz/redes-competicao.ts
    AND m.id <> 'a2a2a2a2-0000-4000-8000-000000000104'::uuid
    AND (
      (l.modulo_id = a.modulo_id AND l.ordem > a.ordem)
      OR m.ordem > a.modulo_ordem
    )
  ORDER BY m.ordem, l.ordem
  LIMIT 1;
$$;

REVOKE ALL ON FUNCTION public.proxima_licao_aprender(uuid) FROM PUBLIC;

CREATE OR REPLACE FUNCTION public.finalizar_quiz(p_tentativa_id uuid)
RETURNS jsonb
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

  v_next_licao := public.proxima_licao_aprender(v_licao.id);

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

-- Redes visível só na Competição: quem ficou com a 1ª lição "available" volta a locked.
UPDATE progresso_licao pl
SET status = 'locked', updated_at = now()
FROM licoes l
WHERE pl.licao_id = l.id
  AND l.modulo_id = 'a2a2a2a2-0000-4000-8000-000000000104'::uuid
  AND pl.status = 'available';

-- Quem já concluiu a lição anterior visível desbloqueia a próxima (checkbox / na prática / furos de lição inativa).
INSERT INTO progresso_licao (profile_id, licao_id, status)
SELECT pl_prev.profile_id, cur.id, 'available'::licao_status
FROM licoes cur
JOIN modulos m_cur ON m_cur.id = cur.modulo_id
JOIN trilhas t ON t.id = m_cur.trilha_id
JOIN LATERAL (
  SELECT prev.id
  FROM licoes prev
  JOIN modulos m_prev ON m_prev.id = prev.modulo_id
  WHERE m_prev.trilha_id = t.id
    AND prev.ativo = true
    AND m_prev.id <> 'a2a2a2a2-0000-4000-8000-000000000104'::uuid
    AND (m_prev.ordem, prev.ordem) < (m_cur.ordem, cur.ordem)
  ORDER BY m_prev.ordem DESC, prev.ordem DESC
  LIMIT 1
) prev ON true
JOIN progresso_licao pl_prev
  ON pl_prev.licao_id = prev.id
 AND pl_prev.status = 'completed'
WHERE cur.ativo = true
  AND m_cur.id <> 'a2a2a2a2-0000-4000-8000-000000000104'::uuid
ON CONFLICT (profile_id, licao_id)
DO UPDATE SET
  status = 'available',
  updated_at = now()
WHERE progresso_licao.status = 'locked';
