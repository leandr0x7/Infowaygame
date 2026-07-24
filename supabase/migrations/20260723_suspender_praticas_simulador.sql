-- Suspende lições "Prática Simulador" em todas as trilhas (simulador ainda não pronto).
-- Reversível: SET ativo = true nas mesmas lições quando o simulador estiver pronto.

ALTER TABLE licoes
  ADD COLUMN IF NOT EXISTS ativo BOOLEAN NOT NULL DEFAULT true;

UPDATE licoes
SET ativo = false
WHERE titulo ILIKE 'Prática Simulador%';

-- Progresso por trilha: não conta lições suspensas
CREATE OR REPLACE VIEW progresso_trilhas
WITH (security_invoker = true)
AS
SELECT
  pl.profile_id,
  t.id AS trilha_id,
  t.nome AS trilha_nome,
  t.slug,
  count(l.id) AS total_licoes,
  count(*) FILTER (WHERE prog.status = 'completed') AS licoes_concluidas,
  CASE WHEN count(l.id) > 0
    THEN round(100.0 * count(*) FILTER (WHERE prog.status = 'completed') / count(l.id), 0)
    ELSE 0
  END AS percentual
FROM trilhas t
JOIN modulos m ON m.trilha_id = t.id
JOIN licoes l ON l.modulo_id = m.id AND l.ativo = true
CROSS JOIN (SELECT DISTINCT profile_id FROM progresso_licao) pl
LEFT JOIN progresso_licao prog ON prog.licao_id = l.id AND prog.profile_id = pl.profile_id
GROUP BY pl.profile_id, t.id, t.nome, t.slug;

CREATE OR REPLACE FUNCTION get_progresso_trilhas_aluno(p_profile_id UUID)
RETURNS TABLE (
  trilha_id UUID,
  trilha_nome TEXT,
  slug TEXT,
  total_licoes BIGINT,
  licoes_concluidas BIGINT,
  percentual NUMERIC
)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT
    t.id,
    t.nome,
    t.slug,
    count(l.id),
    count(*) FILTER (WHERE prog.status = 'completed'),
    CASE WHEN count(l.id) > 0
      THEN round(100.0 * count(*) FILTER (WHERE prog.status = 'completed') / count(l.id), 0)
      ELSE 0
    END
  FROM trilhas t
  JOIN modulos m ON m.trilha_id = t.id
  JOIN licoes l ON l.modulo_id = m.id AND l.ativo = true
  LEFT JOIN progresso_licao prog
    ON prog.licao_id = l.id AND prog.profile_id = p_profile_id
  WHERE t.ativo = true
  GROUP BY t.id, t.nome, t.slug
  ORDER BY t.ordem;
$$;

-- Desbloqueio: pula lições inativas (simulador suspenso)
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
  WHERE l.modulo_id = v_licao.modulo_id
    AND l.ordem > v_licao.ordem
    AND l.ativo = true
  ORDER BY l.ordem LIMIT 1;

  IF v_next_licao IS NULL THEN
    SELECT l.id INTO v_next_licao
    FROM licoes l
    JOIN modulos m ON m.id = l.modulo_id
    JOIN modulos m_atual ON m_atual.id = v_licao.modulo_id
    WHERE m.trilha_id = m_atual.trilha_id
      AND m.ordem > m_atual.ordem
      AND l.ativo = true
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

-- Alunos parados em "available" numa lição de simulador: desbloqueia a próxima ativa
WITH stuck AS (
  SELECT
    pl.profile_id,
    inactive.id AS inactive_id,
    inactive.modulo_id,
    inactive.ordem,
    m.trilha_id,
    m.ordem AS modulo_ordem
  FROM progresso_licao pl
  JOIN licoes inactive ON inactive.id = pl.licao_id AND inactive.ativo = false
  JOIN modulos m ON m.id = inactive.modulo_id
  WHERE pl.status = 'available'
),
next_active AS (
  SELECT DISTINCT ON (s.profile_id)
    s.profile_id,
    l.id AS next_licao_id
  FROM stuck s
  JOIN modulos m ON m.trilha_id = s.trilha_id
  JOIN licoes l ON l.modulo_id = m.id AND l.ativo = true
  WHERE (m.id = s.modulo_id AND l.ordem > s.ordem)
     OR m.ordem > s.modulo_ordem
  ORDER BY s.profile_id, m.ordem, l.ordem
)
INSERT INTO progresso_licao (profile_id, licao_id, status)
SELECT profile_id, next_licao_id, 'available'::licao_status
FROM next_active
ON CONFLICT (profile_id, licao_id)
DO UPDATE SET
  status = 'available',
  updated_at = now()
WHERE progresso_licao.status = 'locked';

UPDATE progresso_licao pl
SET status = 'locked', updated_at = now()
FROM licoes l
WHERE pl.licao_id = l.id
  AND l.ativo = false
  AND pl.status = 'available';
