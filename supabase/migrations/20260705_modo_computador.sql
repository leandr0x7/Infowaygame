-- =============================================================================
-- Modo Computador Online — tabelas, RPCs, migração aprendendo-pc → assuntos
-- =============================================================================

ALTER TYPE xp_fonte ADD VALUE IF NOT EXISTS 'modo_computador';

-- ── Tabelas ───────────────────────────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS modo_computador_assuntos (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT NOT NULL UNIQUE,
  trilha_slug TEXT NOT NULL,
  nome TEXT NOT NULL,
  descricao TEXT,
  icone TEXT NOT NULL DEFAULT '📘',
  ordem INT NOT NULL DEFAULT 0,
  ativo BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS modo_computador_sessoes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  assunto_id UUID NOT NULL REFERENCES modo_computador_assuntos(id) ON DELETE CASCADE,
  titulo TEXT NOT NULL,
  subtitulo TEXT,
  ordem INT NOT NULL DEFAULT 0,
  xp_base INT NOT NULL DEFAULT 25,
  ilustracao TEXT,
  ativo BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS modo_computador_questoes (
  sessao_id UUID NOT NULL REFERENCES modo_computador_sessoes(id) ON DELETE CASCADE,
  questao_id UUID NOT NULL REFERENCES questoes(id) ON DELETE CASCADE,
  ordem INT NOT NULL DEFAULT 0,
  PRIMARY KEY (sessao_id, questao_id)
);

CREATE TABLE IF NOT EXISTS progresso_modo_computador (
  profile_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  sessao_id UUID NOT NULL REFERENCES modo_computador_sessoes(id) ON DELETE CASCADE,
  status licao_status NOT NULL DEFAULT 'available',
  melhor_nota NUMERIC(5,2),
  tentativas INT NOT NULL DEFAULT 0,
  concluido_em TIMESTAMPTZ,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  PRIMARY KEY (profile_id, sessao_id)
);

CREATE INDEX IF NOT EXISTS idx_mc_sessoes_assunto ON modo_computador_sessoes(assunto_id, ordem);
CREATE INDEX IF NOT EXISTS idx_mc_questoes_sessao ON modo_computador_questoes(sessao_id, ordem);
CREATE INDEX IF NOT EXISTS idx_progresso_mc_profile ON progresso_modo_computador(profile_id);

ALTER TABLE modo_computador_assuntos ENABLE ROW LEVEL SECURITY;
ALTER TABLE modo_computador_sessoes ENABLE ROW LEVEL SECURITY;
ALTER TABLE modo_computador_questoes ENABLE ROW LEVEL SECURITY;
ALTER TABLE progresso_modo_computador ENABLE ROW LEVEL SECURITY;

CREATE POLICY "mc_assuntos_read" ON modo_computador_assuntos
  FOR SELECT TO authenticated USING (ativo = true);

CREATE POLICY "mc_sessoes_read" ON modo_computador_sessoes
  FOR SELECT TO authenticated USING (ativo = true);

CREATE POLICY "mc_questoes_read" ON modo_computador_questoes
  FOR SELECT TO authenticated USING (true);

CREATE POLICY "progresso_mc_own" ON progresso_modo_computador
  FOR ALL TO authenticated
  USING (profile_id = auth.uid())
  WITH CHECK (profile_id = auth.uid());

-- ── Desativar trilha legada aprendendo-pc ─────────────────────────────────────

UPDATE trilhas SET ativo = false WHERE slug = 'aprendendo-pc';

UPDATE questoes SET trilha_slug = 'windows'
WHERE trilha_slug = 'aprendendo-pc';

-- ── Assuntos (7 trilhas Fase 1) ───────────────────────────────────────────────

INSERT INTO modo_computador_assuntos (id, slug, trilha_slug, nome, descricao, icone, ordem) VALUES
  ('c1c1c1c1-0000-4000-8000-000000000001', 'ipd', 'ipd', 'Introdução à Informática', 'Pratique conceitos básicos de hardware e software no simulador.', '💻', 0),
  ('c1c1c1c1-0000-4000-8000-000000000002', 'windows', 'windows', 'Windows e Teclado', 'Simule o Windows 11 e o teclado virtual no celular.', '🖥️', 1),
  ('c1c1c1c1-0000-4000-8000-000000000003', 'seguranca_informacao', 'seguranca_informacao', 'Introdução à segurança digital', 'Pratique boas práticas de segurança no ambiente simulado.', '🔒', 2),
  ('c1c1c1c1-0000-4000-8000-000000000004', 'word', 'word', 'Microsoft Word', 'Pratique formatação e atalhos do Word.', '📝', 3),
  ('c1c1c1c1-0000-4000-8000-000000000005', 'excel', 'excel', 'Microsoft Excel', 'Pratique planilhas e atalhos do Excel.', '📊', 4),
  ('c1c1c1c1-0000-4000-8000-000000000006', 'powerpoint', 'powerpoint', 'Microsoft PowerPoint', 'Pratique apresentações e atalhos do PowerPoint.', '📽️', 5),
  ('c1c1c1c1-0000-4000-8000-000000000007', 'workspace', 'workspace', 'Google Workspace', 'Pratique produtividade em nuvem no simulador.', '☁️', 6)
ON CONFLICT (slug) DO UPDATE SET
  trilha_slug = EXCLUDED.trilha_slug,
  nome = EXCLUDED.nome,
  descricao = EXCLUDED.descricao,
  icone = EXCLUDED.icone,
  ordem = EXCLUDED.ordem;

-- ── Sessões do assunto Windows (conteúdo migrado) ─────────────────────────────

INSERT INTO modo_computador_sessoes (id, assunto_id, titulo, subtitulo, ordem, xp_base, ilustracao) VALUES
  ('c2c2c2c2-0000-4000-8000-000000000101', 'c1c1c1c1-0000-4000-8000-000000000002', 'Menu Iniciar e Barra de Tarefas', 'Primeiros cliques no Windows 11', 0, 25, '🪟'),
  ('c2c2c2c2-0000-4000-8000-000000000102', 'c1c1c1c1-0000-4000-8000-000000000002', 'Área de Trabalho e Pastas', 'Organize arquivos no Desktop', 1, 25, '📁'),
  ('c2c2c2c2-0000-4000-8000-000000000103', 'c1c1c1c1-0000-4000-8000-000000000002', 'Abrir Programas', 'Abra aplicativos pelo Menu Iniciar', 2, 30, '📊'),
  ('c2c2c2c2-0000-4000-8000-000000000104', 'c1c1c1c1-0000-4000-8000-000000000002', 'Teclado e Atalhos', 'Teclado virtual e combinações essenciais', 3, 30, '⌨️')
ON CONFLICT (id) DO UPDATE SET
  titulo = EXCLUDED.titulo,
  subtitulo = EXCLUDED.subtitulo,
  ordem = EXCLUDED.ordem,
  xp_base = EXCLUDED.xp_base,
  ilustracao = EXCLUDED.ilustracao;

-- ── Questões prática → sessões (somente pratica_windows) ──────────────────────

INSERT INTO modo_computador_questoes (sessao_id, questao_id, ordem) VALUES
  ('c2c2c2c2-0000-4000-8000-000000000101', 'd5d5d5d5-0000-4000-8000-000000000101', 0),
  ('c2c2c2c2-0000-4000-8000-000000000102', 'd5d5d5d5-0000-4000-8000-000000000104', 0),
  ('c2c2c2c2-0000-4000-8000-000000000103', 'd5d5d5d5-0000-4000-8000-000000000106', 0),
  ('c2c2c2c2-0000-4000-8000-000000000104', 'd5d5d5d5-0000-4000-8000-000000000201', 0),
  ('c2c2c2c2-0000-4000-8000-000000000104', 'd5d5d5d5-0000-4000-8000-000000000202', 1),
  ('c2c2c2c2-0000-4000-8000-000000000104', 'd5d5d5d5-0000-4000-8000-000000000203', 2),
  ('c2c2c2c2-0000-4000-8000-000000000104', 'd5d5d5d5-0000-4000-8000-000000000204', 3),
  ('c2c2c2c2-0000-4000-8000-000000000104', 'd5d5d5d5-0000-4000-8000-000000000205', 4)
ON CONFLICT (sessao_id, questao_id) DO UPDATE SET ordem = EXCLUDED.ordem;

-- ── RPC: modo_computador_home ─────────────────────────────────────────────────

CREATE OR REPLACE FUNCTION modo_computador_home(p_profile_id UUID DEFAULT auth.uid())
RETURNS TABLE (
  id UUID,
  slug TEXT,
  trilha_slug TEXT,
  nome TEXT,
  descricao TEXT,
  icone TEXT,
  ordem INT,
  total_sessoes BIGINT,
  sessoes_concluidas BIGINT,
  percentual INT
)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT
    a.id,
    a.slug,
    a.trilha_slug,
    a.nome,
    a.descricao,
    a.icone,
    a.ordem,
    count(DISTINCT s.id) FILTER (WHERE s.ativo) AS total_sessoes,
    count(DISTINCT p.sessao_id) FILTER (WHERE p.status = 'completed') AS sessoes_concluidas,
    CASE
      WHEN count(DISTINCT s.id) FILTER (WHERE s.ativo) = 0 THEN 0
      ELSE round(
        100.0 * count(DISTINCT p.sessao_id) FILTER (WHERE p.status = 'completed')
        / nullif(count(DISTINCT s.id) FILTER (WHERE s.ativo), 0)
      )::INT
    END AS percentual
  FROM modo_computador_assuntos a
  LEFT JOIN modo_computador_sessoes s ON s.assunto_id = a.id AND s.ativo = true
  LEFT JOIN progresso_modo_computador p
    ON p.sessao_id = s.id AND p.profile_id = p_profile_id
  WHERE a.ativo = true
  GROUP BY a.id, a.slug, a.trilha_slug, a.nome, a.descricao, a.icone, a.ordem
  ORDER BY a.ordem;
$$;

GRANT EXECUTE ON FUNCTION modo_computador_home(UUID) TO authenticated;

-- ── RPC: modo_computador_assunto ──────────────────────────────────────────────

CREATE OR REPLACE FUNCTION modo_computador_assunto(
  p_trilha_slug TEXT,
  p_profile_id UUID DEFAULT auth.uid()
)
RETURNS TABLE (
  id UUID,
  titulo TEXT,
  subtitulo TEXT,
  ordem INT,
  xp_base INT,
  ilustracao TEXT,
  total_questoes BIGINT,
  status licao_status,
  melhor_nota NUMERIC
)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT
    s.id,
    s.titulo,
    s.subtitulo,
    s.ordem,
    s.xp_base,
    s.ilustracao,
    count(mq.questao_id) AS total_questoes,
    coalesce(p.status, 'available'::licao_status) AS status,
    p.melhor_nota
  FROM modo_computador_assuntos a
  JOIN modo_computador_sessoes s ON s.assunto_id = a.id AND s.ativo = true
  LEFT JOIN modo_computador_questoes mq ON mq.sessao_id = s.id
  LEFT JOIN progresso_modo_computador p
    ON p.sessao_id = s.id AND p.profile_id = p_profile_id
  WHERE a.ativo = true AND a.trilha_slug = p_trilha_slug
  GROUP BY s.id, s.titulo, s.subtitulo, s.ordem, s.xp_base, s.ilustracao, p.status, p.melhor_nota
  ORDER BY s.ordem;
$$;

GRANT EXECUTE ON FUNCTION modo_computador_assunto(TEXT, UUID) TO authenticated;

-- ── RPC: finalizar_sessao_computador ──────────────────────────────────────────

CREATE OR REPLACE FUNCTION finalizar_sessao_computador(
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

  v_xp := calcular_xp_quiz(p_acertos, p_total, v_sessao.xp_base);
  v_nota := round(100.0 * p_acertos / p_total, 2);

  INSERT INTO progresso_modo_computador (profile_id, sessao_id, status, melhor_nota, tentativas, concluido_em, updated_at)
  VALUES (
    p_profile_id,
    p_sessao_id,
    'completed',
    v_nota,
    1,
    now(),
    now()
  )
  ON CONFLICT (profile_id, sessao_id) DO UPDATE SET
    status = 'completed',
    melhor_nota = GREATEST(coalesce(progresso_modo_computador.melhor_nota, 0), v_nota),
    tentativas = progresso_modo_computador.tentativas + 1,
    concluido_em = coalesce(progresso_modo_computador.concluido_em, now()),
    updated_at = now();

  IF NOT coalesce(v_ja_concluida, false) THEN
    INSERT INTO xp_eventos (profile_id, fonte, referencia_id, xp)
    VALUES (p_profile_id, 'modo_computador', p_sessao_id, v_xp);

    UPDATE profiles SET xp_total = xp_total + v_xp WHERE id = p_profile_id;

    PERFORM atualizar_streak(p_profile_id);
    PERFORM processar_ranking_apos_xp(p_profile_id, v_xp);
    PERFORM conceder_badges(p_profile_id);
  ELSE
    v_xp := 0;
  END IF;

  RETURN jsonb_build_object(
    'xp_ganho', v_xp,
    'acertos', p_acertos,
    'total', p_total,
    'nota', v_nota,
    'already_finished', coalesce(v_ja_concluida, false)
  );
END;
$$;

GRANT EXECUTE ON FUNCTION finalizar_sessao_computador(UUID, INT, INT, UUID) TO authenticated;

-- ── Arena: remover filtro aprendendo-pc (legado) ──────────────────────────────

CREATE OR REPLACE FUNCTION arena_questoes(
  p_dificuldade TEXT DEFAULT NULL,
  p_limit INT DEFAULT 10,
  p_incluir_avancada BOOLEAN DEFAULT false
)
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
  WHERE q.tipo::text = ANY(arena_tipos_questao())
    AND (p_dificuldade IS NULL OR q.dificuldade = p_dificuldade)
    AND q.dificuldade IN ('basico', 'intermediario', 'avancado')
    AND (
      p_incluir_avancada
      OR coalesce(q.trilha_slug, '') <> 'informatica_avancada'
    )
    AND EXISTS (SELECT 1 FROM alternativas a WHERE a.questao_id = q.id)
  ORDER BY random()
  LIMIT greatest(p_limit, 1);
$$;

GRANT EXECUTE ON FUNCTION arena_questoes(TEXT, INT, BOOLEAN) TO authenticated;
