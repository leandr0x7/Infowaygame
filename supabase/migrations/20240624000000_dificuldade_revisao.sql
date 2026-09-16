-- Dificuldade padronizada por checkpoint + fundação de repetição espaçada
-- Idempotente onde possível.

-- ── Constraint de dificuldade ───────────────────────────────────────────
ALTER TABLE questoes DROP CONSTRAINT IF EXISTS questoes_dificuldade_check;
ALTER TABLE questoes
  ADD CONSTRAINT questoes_dificuldade_check
  CHECK (dificuldade IN ('basico', 'intermediario', 'avancado'));

-- ── Função: dificuldade por posição no quiz (8-q pattern escalável) ───
-- Padrão: ~3 básico, ~3 intermediário, ~2 avançado (última pergunta mais complexa).
CREATE OR REPLACE FUNCTION calc_dificuldade_checkpoint(
  p_ordem INT,
  p_total INT,
  p_tipo questao_tipo DEFAULT 'multipla_escolha',
  p_modulo_ordem INT DEFAULT 0,
  p_licao_ordem INT DEFAULT 0
)
RETURNS TEXT
LANGUAGE plpgsql
IMMUTABLE
AS $$
DECLARE
  v_basico INT;
  v_inter INT;
  v_nivel TEXT;
BEGIN
  IF p_total <= 0 THEN
    RETURN 'basico';
  END IF;

  v_basico := GREATEST(1, (p_total * 3 + 7) / 8);
  v_inter := GREATEST(1, (p_total * 3 + 7) / 8);

  IF p_ordem < v_basico THEN
    v_nivel := 'basico';
  ELSIF p_ordem < v_basico + v_inter THEN
    v_nivel := 'intermediario';
  ELSE
    v_nivel := 'avancado';
  END IF;

  -- Prática simulada: rampa até avançado na última pergunta
  IF p_tipo = 'pratica_windows' THEN
    IF p_ordem >= p_total - 1 THEN
      v_nivel := 'avancado';
    ELSIF p_ordem >= v_basico THEN
      v_nivel := 'intermediario';
    END IF;
  END IF;

  -- Módulos/lições posteriores elevam levemente a dificuldade
  IF p_modulo_ordem >= 2 AND v_nivel = 'basico' AND p_ordem >= v_basico - 1 THEN
    v_nivel := 'intermediario';
  END IF;
  IF p_licao_ordem >= 2 AND v_nivel = 'intermediario' AND p_ordem >= p_total - 2 THEN
    v_nivel := 'avancado';
  END IF;

  RETURN v_nivel;
END;
$$;

-- Backfill / normaliza TODAS as questões
WITH ranked AS (
  SELECT
    q.id,
    q.ordem,
    q.tipo,
    count(*) OVER (PARTITION BY q.quiz_id) AS total_no_quiz,
    coalesce(m.ordem, 0) AS modulo_ordem,
    coalesce(l.ordem, 0) AS licao_ordem
  FROM questoes q
  JOIN quizzes qz ON qz.id = q.quiz_id
  JOIN licoes l ON l.id = qz.licao_id
  JOIN modulos m ON m.id = l.modulo_id
)
UPDATE questoes q
SET dificuldade = calc_dificuldade_checkpoint(
  r.ordem,
  r.total_no_quiz::INT,
  r.tipo,
  r.modulo_ordem,
  r.licao_ordem
)
FROM ranked r
WHERE q.id = r.id;

-- Garante prática Windows com dificuldade (seed antigo sem coluna)
UPDATE questoes
SET dificuldade = calc_dificuldade_checkpoint(ordem, 3, 'pratica_windows', 0, 3)
WHERE tipo = 'pratica_windows'
  AND (dificuldade IS NULL OR dificuldade = 'basico');

-- ── Repetição espaçada ──────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS questao_variantes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  questao_origem_id UUID NOT NULL REFERENCES questoes(id) ON DELETE CASCADE,
  formato questao_tipo NOT NULL,
  enunciado TEXT NOT NULL,
  explicacao TEXT,
  semanas_apos INT NOT NULL DEFAULT 2 CHECK (semanas_apos >= 1),
  ordem_variante INT NOT NULL DEFAULT 1 CHECK (ordem_variante >= 1),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (questao_origem_id, ordem_variante)
);

CREATE TABLE IF NOT EXISTS variante_alternativas (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  variante_id UUID NOT NULL REFERENCES questao_variantes(id) ON DELETE CASCADE,
  texto TEXT NOT NULL,
  correta BOOLEAN NOT NULL DEFAULT false,
  ordem INT NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS revisao_agendada (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  profile_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  questao_origem_id UUID NOT NULL REFERENCES questoes(id) ON DELETE CASCADE,
  variante_id UUID REFERENCES questao_variantes(id) ON DELETE SET NULL,
  semana_letiva INT NOT NULL CHECK (semana_letiva >= 1),
  agendada_para DATE NOT NULL,
  concluida_em TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (profile_id, questao_origem_id, variante_id)
);

CREATE INDEX IF NOT EXISTS idx_revisao_pendente
  ON revisao_agendada(profile_id, agendada_para)
  WHERE concluida_em IS NULL;

CREATE INDEX IF NOT EXISTS idx_questao_variantes_origem
  ON questao_variantes(questao_origem_id);

ALTER TABLE questao_variantes ENABLE ROW LEVEL SECURITY;
ALTER TABLE variante_alternativas ENABLE ROW LEVEL SECURITY;
ALTER TABLE revisao_agendada ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS questao_variantes_read ON questao_variantes;
CREATE POLICY questao_variantes_read ON questao_variantes
  FOR SELECT TO authenticated USING (true);

DROP POLICY IF EXISTS variante_alternativas_read ON variante_alternativas;
CREATE POLICY variante_alternativas_read ON variante_alternativas
  FOR SELECT TO authenticated USING (true);

DROP POLICY IF EXISTS revisao_agendada_own ON revisao_agendada;
CREATE POLICY revisao_agendada_own ON revisao_agendada
  FOR ALL TO authenticated
  USING (profile_id = auth.uid())
  WITH CHECK (profile_id = auth.uid());

-- Semana letiva ISO (segunda-feira) como inteiro YYYYWW
CREATE OR REPLACE FUNCTION semana_letiva_atual()
RETURNS INT
LANGUAGE sql
STABLE
AS $$
  SELECT (extract(isoyear FROM current_date)::INT * 100
    + extract(week FROM current_date)::INT);
$$;

CREATE OR REPLACE FUNCTION agendar_revisoes_tentativa(p_tentativa_id UUID)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_profile UUID;
  v_row RECORD;
  v_semana INT;
BEGIN
  SELECT profile_id INTO v_profile
  FROM tentativas_quiz WHERE id = p_tentativa_id;

  IF v_profile IS NULL THEN RETURN; END IF;

  v_semana := semana_letiva_atual();

  FOR v_row IN
    SELECT DISTINCT ra.questao_id
    FROM respostas_aluno ra
    WHERE ra.tentativa_id = p_tentativa_id AND ra.correta = true
  LOOP
    INSERT INTO revisao_agendada (
      profile_id, questao_origem_id, variante_id,
      semana_letiva, agendada_para
    )
    SELECT
      v_profile,
      v.questao_origem_id,
      v.id,
      v_semana + v.semanas_apos,
      (date_trunc('week', current_date)::DATE + (v.semanas_apos * 7))
    FROM questao_variantes v
    WHERE v.questao_origem_id = v_row.questao_id
    ON CONFLICT (profile_id, questao_origem_id, variante_id) DO NOTHING;
  END LOOP;
END;
$$;

CREATE OR REPLACE FUNCTION revisoes_pendentes(p_limit INT DEFAULT 3)
RETURNS TABLE (
  revisao_id UUID,
  questao_origem_id UUID,
  variante_id UUID,
  formato questao_tipo,
  enunciado TEXT,
  explicacao TEXT,
  dificuldade TEXT,
  alternativas JSONB
)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT
    r.id AS revisao_id,
    r.questao_origem_id,
    r.variante_id,
    coalesce(v.formato, q.tipo) AS formato,
    coalesce(v.enunciado, q.enunciado) AS enunciado,
    coalesce(v.explicacao, q.explicacao) AS explicacao,
    q.dificuldade,
    CASE
      WHEN v.id IS NOT NULL AND EXISTS (
        SELECT 1 FROM variante_alternativas va WHERE va.variante_id = v.id
      ) THEN (
        SELECT jsonb_agg(jsonb_build_object(
          'id', va.id, 'texto', va.texto, 'correta', va.correta, 'ordem', va.ordem
        ) ORDER BY va.ordem)
        FROM variante_alternativas va WHERE va.variante_id = v.id
      )
      ELSE (
        SELECT jsonb_agg(jsonb_build_object(
          'id', a.id, 'texto', a.texto, 'correta', a.correta, 'ordem', a.ordem
        ) ORDER BY a.ordem)
        FROM alternativas a WHERE a.questao_id = q.id
      )
    END AS alternativas
  FROM revisao_agendada r
  JOIN questoes q ON q.id = r.questao_origem_id
  LEFT JOIN questao_variantes v ON v.id = r.variante_id
  WHERE r.profile_id = auth.uid()
    AND r.concluida_em IS NULL
    AND r.agendada_para <= current_date
  ORDER BY r.agendada_para, r.created_at
  LIMIT greatest(p_limit, 1);
$$;

CREATE OR REPLACE FUNCTION concluir_revisao(p_revisao_id UUID, p_correta BOOLEAN DEFAULT true)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  UPDATE revisao_agendada
  SET concluida_em = now()
  WHERE id = p_revisao_id
    AND profile_id = auth.uid()
    AND concluida_em IS NULL;
END;
$$;

-- Arena: exclui prática Windows; misto respeita distribuição de dificuldade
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
  WHERE q.tipo IN ('multipla_escolha', 'verdadeiro_falso')
    AND (p_dificuldade IS NULL OR q.dificuldade = p_dificuldade)
    AND q.dificuldade IN ('basico', 'intermediario', 'avancado')
    AND EXISTS (SELECT 1 FROM alternativas a WHERE a.questao_id = q.id)
  ORDER BY random()
  LIMIT greatest(p_limit, 1);
$$;

-- finalizar_quiz: agenda revisões após conclusão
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

  PERFORM processar_ranking_apos_xp(auth.uid(), v_xp);
  PERFORM conceder_badges(auth.uid());
  PERFORM agendar_revisoes_tentativa(p_tentativa_id);

  RETURN jsonb_build_object(
    'xp_ganho', v_xp,
    'acertos', v_acertos,
    'total', v_total,
    'nota', v_nota
  );
END;
$$;

-- Exemplo de variantes para repetição espaçada (questão IPD #1)
INSERT INTO questao_variantes (id, questao_origem_id, formato, enunciado, explicacao, semanas_apos, ordem_variante)
SELECT
  v.id::uuid,
  v.questao_origem_id::uuid,
  v.formato::questao_tipo,
  v.enunciado,
  v.explicacao,
  v.semanas_apos,
  v.ordem_variante
FROM (VALUES
  (
    'b1b1b1b1-0000-4000-8000-000000000001',
    'a5a5a5a5-0000-4000-8000-000000000001',
    'multipla_escolha',
    'Revisão: qual é a origem do termo "informática"?',
    'Informática = informação + automática. Revisite este conceito para fixar.',
    2,
    1
  ),
  (
    'b1b1b1b1-0000-4000-8000-000000000002',
    'a5a5a5a5-0000-4000-8000-000000000001',
    'verdadeiro_falso',
    'Revisão: "Informática" significa tratamento automático da informação.',
    'Verdadeiro — é a definição clássica do termo.',
    4,
    2
  )
) AS v(id, questao_origem_id, formato, enunciado, explicacao, semanas_apos, ordem_variante)
WHERE EXISTS (
  SELECT 1
  FROM questoes q
  WHERE q.id = v.questao_origem_id::uuid
)
ON CONFLICT (questao_origem_id, ordem_variante) DO NOTHING;

INSERT INTO variante_alternativas (variante_id, texto, correta, ordem)
SELECT v.variante_id, v.texto, v.correta, v.ordem
FROM (VALUES
  ('b1b1b1b1-0000-4000-8000-000000000001'::uuid, 'Informação automática', true, 0),
  ('b1b1b1b1-0000-4000-8000-000000000001'::uuid, 'Informação manual', false, 1),
  ('b1b1b1b1-0000-4000-8000-000000000001'::uuid, 'Internet avançada', false, 2),
  ('b1b1b1b1-0000-4000-8000-000000000001'::uuid, 'Hardware digital', false, 3),
  ('b1b1b1b1-0000-4000-8000-000000000002'::uuid, 'Verdadeiro', true, 0),
  ('b1b1b1b1-0000-4000-8000-000000000002'::uuid, 'Falso', false, 1)
) AS v(variante_id, texto, correta, ordem)
WHERE EXISTS (
  SELECT 1 FROM questao_variantes qv WHERE qv.id = v.variante_id
)
AND NOT EXISTS (
  SELECT 1 FROM variante_alternativas va
  WHERE va.variante_id = v.variante_id AND va.ordem = v.ordem
);

GRANT EXECUTE ON FUNCTION calc_dificuldade_checkpoint(INT, INT, questao_tipo, INT, INT) TO authenticated;
GRANT EXECUTE ON FUNCTION revisoes_pendentes(INT) TO authenticated;
GRANT EXECUTE ON FUNCTION concluir_revisao(UUID, BOOLEAN) TO authenticated;
GRANT EXECUTE ON FUNCTION semana_letiva_atual() TO authenticated;
