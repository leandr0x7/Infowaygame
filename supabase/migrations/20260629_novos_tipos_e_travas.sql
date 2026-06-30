-- Novos tipos pedagógicos, trilha_slug denormalizado, trava Fase 1 e RPCs Arena
-- Mantém nomes de coluna existentes (tipo, quiz_id, texto, questao_origem_id, formato)

-- ── Slugs canônicos (INFO_ARCH) ─────────────────────────────────────────────
UPDATE trilhas SET slug = 'windows' WHERE slug = 'windows-11';
UPDATE trilhas SET slug = 'seguranca_informacao' WHERE slug = 'seguranca-digital';

UPDATE duelo_salas SET trilha_slug = 'windows' WHERE trilha_slug = 'windows-11';
UPDATE duelo_salas SET trilha_slug = 'seguranca_informacao' WHERE trilha_slug = 'seguranca-digital';

-- ── Enum questao_tipo ───────────────────────────────────────────────────────
ALTER TYPE questao_tipo ADD VALUE IF NOT EXISTS 'complete_lacuna';
ALTER TYPE questao_tipo ADD VALUE IF NOT EXISTS 'ordenacao_blocos';

-- ── questoes.trilha_slug (denormalizado para Arena) ───────────────────────────
ALTER TABLE questoes
  ADD COLUMN IF NOT EXISTS trilha_slug TEXT;

UPDATE questoes q
SET trilha_slug = t.slug
FROM quizzes qz
JOIN licoes l ON l.id = qz.licao_id
JOIN modulos m ON m.id = l.modulo_id
JOIN trilhas t ON t.id = m.trilha_id
WHERE q.quiz_id = qz.id
  AND (q.trilha_slug IS NULL OR q.trilha_slug IN ('windows-11', 'seguranca-digital'));

CREATE INDEX IF NOT EXISTS idx_questoes_trilha_slug ON questoes(trilha_slug);
CREATE INDEX IF NOT EXISTS idx_questoes_tipo_dificuldade ON questoes(tipo, dificuldade);

CREATE OR REPLACE FUNCTION sync_questao_trilha_slug()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
  SELECT t.slug INTO NEW.trilha_slug
  FROM quizzes qz
  JOIN licoes l ON l.id = qz.licao_id
  JOIN modulos m ON m.id = l.modulo_id
  JOIN trilhas t ON t.id = m.trilha_id
  WHERE qz.id = NEW.quiz_id;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_sync_questao_trilha_slug ON questoes;
CREATE TRIGGER trg_sync_questao_trilha_slug
  BEFORE INSERT OR UPDATE OF quiz_id ON questoes
  FOR EACH ROW
  EXECUTE FUNCTION sync_questao_trilha_slug();

-- ── questao_variantes.configuracao_variante ─────────────────────────────────
ALTER TABLE questao_variantes
  ADD COLUMN IF NOT EXISTS configuracao_variante JSONB NOT NULL DEFAULT '{}'::jsonb;

COMMENT ON COLUMN questao_variantes.configuracao_variante IS
  'Metadados da variante (ex.: {"gabarito": "PROCX"} para complete_lacuna)';

-- ── Trilha Fase 2 (bloqueada por padrão) ────────────────────────────────────
INSERT INTO trilhas (slug, nome, descricao, icone, ordem, ilustracao, ativo)
VALUES (
  'informatica_avancada',
  'Informática Avançada',
  'Conteúdo avançado desbloqueado após concluir as 7 trilhas essenciais.',
  'graduation-cap',
  99,
  '🎓',
  false
)
ON CONFLICT (slug) DO UPDATE SET
  nome = EXCLUDED.nome,
  descricao = EXCLUDED.descricao,
  icone = EXCLUDED.icone,
  ordem = EXCLUDED.ordem,
  ilustracao = EXCLUDED.ilustracao;

-- ── Slugs essenciais Fase 1 ─────────────────────────────────────────────────
CREATE OR REPLACE FUNCTION fase1_trilha_slugs()
RETURNS TEXT[]
LANGUAGE sql
IMMUTABLE
AS $$
  SELECT ARRAY[
    'ipd', 'windows', 'seguranca_informacao',
    'word', 'excel', 'powerpoint', 'workspace'
  ]::TEXT[];
$$;

-- ── Helper: aluno concluiu 100% das 7 trilhas essenciais ────────────────────
CREATE OR REPLACE FUNCTION aluno_concluiu_fase1(p_profile_id UUID)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT NOT EXISTS (
    SELECT 1
    FROM unnest(fase1_trilha_slugs()) AS slug_esperado(slug)
    WHERE NOT EXISTS (
      SELECT 1
      FROM progresso_trilhas pt
      WHERE pt.profile_id = p_profile_id
        AND pt.slug = slug_esperado.slug
        AND pt.percentual >= 100
    )
  );
$$;

GRANT EXECUTE ON FUNCTION aluno_concluiu_fase1(UUID) TO authenticated;

-- ── Tipos elegíveis na Arena (exclui prática Windows e atividades) ────────────
-- Retorna TEXT[] para evitar uso de novos rótulos enum na mesma transação do ADD VALUE
CREATE OR REPLACE FUNCTION arena_tipos_questao()
RETURNS TEXT[]
LANGUAGE sql
IMMUTABLE
AS $$
  SELECT ARRAY[
    'multipla_escolha',
    'verdadeiro_falso',
    'complete_lacuna',
    'ordenacao_blocos'
  ];
$$;

-- ── Validação server-side de respostas (Arena/Duelo) ─────────────────────────
CREATE OR REPLACE FUNCTION questao_resposta_correta(
  p_questao_id UUID,
  p_alternativa_id UUID DEFAULT NULL,
  p_resposta_json JSONB DEFAULT NULL
)
RETURNS BOOLEAN
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_tipo questao_tipo;
  v_texto TEXT;
  v_ids UUID[];
  v_total INT;
  v_i INT;
  v_expected UUID;
BEGIN
  SELECT tipo INTO v_tipo FROM questoes WHERE id = p_questao_id;
  IF NOT FOUND THEN RETURN false; END IF;

  CASE v_tipo::text
    WHEN 'multipla_escolha', 'verdadeiro_falso' THEN
      RETURN EXISTS (
        SELECT 1 FROM alternativas a
        WHERE a.id = p_alternativa_id
          AND a.questao_id = p_questao_id
          AND a.correta
      );

    WHEN 'complete_lacuna' THEN
      v_texto := trim(both FROM coalesce(
        p_resposta_json->>'texto',
        (SELECT a.texto FROM alternativas a
         WHERE a.id = p_alternativa_id AND a.questao_id = p_questao_id)
      ));
      IF v_texto IS NULL OR v_texto = '' THEN RETURN false; END IF;

      RETURN EXISTS (
        SELECT 1 FROM alternativas a
        WHERE a.questao_id = p_questao_id
          AND a.correta
          AND lower(trim(a.texto)) = lower(v_texto)
      );

    WHEN 'ordenacao_blocos' THEN
      SELECT count(*)::INT INTO v_total
      FROM alternativas WHERE questao_id = p_questao_id;

      IF v_total = 0 THEN RETURN false; END IF;

      SELECT array_agg(elem::uuid ORDER BY ord)
      INTO v_ids
      FROM jsonb_array_elements_text(coalesce(p_resposta_json->'ordem_ids', '[]'::jsonb))
        WITH ORDINALITY AS t(elem, ord);

      IF v_ids IS NULL OR array_length(v_ids, 1) IS DISTINCT FROM v_total THEN
        RETURN false;
      END IF;

      FOR v_i IN 1..v_total LOOP
        SELECT a.id INTO v_expected
        FROM alternativas a
        WHERE a.questao_id = p_questao_id AND a.ordem = v_i
        LIMIT 1;

        IF v_expected IS DISTINCT FROM v_ids[v_i] THEN
          RETURN false;
        END IF;
      END LOOP;

      RETURN true;

    ELSE
      RETURN false;
  END CASE;
END;
$$;

-- ── RPC: arena_questoes (global) ─────────────────────────────────────────────
DROP FUNCTION IF EXISTS arena_questoes(TEXT, INT);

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

-- ── RPC: arena_questoes_por_trilha (Duelo) ───────────────────────────────────
CREATE OR REPLACE FUNCTION arena_questoes_por_trilha(
  p_trilha_slug TEXT,
  p_limit INT DEFAULT 8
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
  WHERE coalesce(q.trilha_slug, '') = p_trilha_slug
    AND q.tipo::text = ANY(arena_tipos_questao())
    AND q.dificuldade IN ('basico', 'intermediario', 'avancado')
    AND EXISTS (SELECT 1 FROM alternativas a WHERE a.questao_id = q.id)
  ORDER BY random()
  LIMIT greatest(p_limit, 1);
$$;

-- ── RPC: iniciar_arena_competitiva (sempre exclui avançada) ─────────────────
CREATE OR REPLACE FUNCTION iniciar_arena_competitiva()
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_uid UUID;
  v_temp arena_temporadas;
  v_ranking arena_ranking;
  v_partida_id UUID;
  v_hoje INT;
  q RECORD;
  v_ordem INT := 0;
  v_questoes JSONB := '[]'::jsonb;
BEGIN
  v_uid := auth.uid();
  IF v_uid IS NULL THEN RAISE EXCEPTION 'Não autenticado'; END IF;

  SELECT * INTO v_temp FROM arena_temporada_ativa();
  IF NOT FOUND THEN RAISE EXCEPTION 'Nenhuma temporada ativa'; END IF;

  v_hoje := arena_partidas_hoje_count(v_uid);
  IF v_hoje >= 5 THEN
    RAISE EXCEPTION 'Limite diário de 5 rodadas competitivas atingido';
  END IF;

  IF EXISTS (
    SELECT 1 FROM arena_partidas
    WHERE profile_id = v_uid AND finalizada_em IS NULL AND modo = 'competitivo'
  ) THEN
    RAISE EXCEPTION 'Você já tem uma partida em andamento';
  END IF;

  v_ranking := arena_garantir_ranking(v_uid);

  INSERT INTO arena_partidas (profile_id, temporada_id, modo, questoes_total)
  VALUES (v_uid, v_temp.id, 'competitivo', 8)
  RETURNING id INTO v_partida_id;

  -- Competição: apenas Fase 1, nunca informatica_avancada
  FOR q IN
    SELECT * FROM arena_questoes(NULL, 8, false)
  LOOP
    v_ordem := v_ordem + 1;
    INSERT INTO arena_questoes_partida (partida_id, questao_id, ordem, dificuldade, tempo_max_seg)
    VALUES (v_partida_id, q.id, v_ordem, q.dificuldade, arena_tempo_max_seg(q.dificuldade));

    v_questoes := v_questoes || jsonb_build_array(jsonb_build_object(
      'ordem', v_ordem,
      'id', q.id,
      'enunciado', q.enunciado,
      'tipo', q.tipo,
      'explicacao', q.explicacao,
      'ilustracao', q.ilustracao,
      'dificuldade', q.dificuldade,
      'tempo_max_seg', arena_tempo_max_seg(q.dificuldade),
      'alternativas', (
        SELECT coalesce(jsonb_agg(jsonb_build_object(
          'id', a.id, 'texto', a.texto, 'ordem', a.ordem
        ) ORDER BY a.ordem), '[]'::jsonb)
        FROM alternativas a WHERE a.questao_id = q.id
      )
    ));
  END LOOP;

  UPDATE arena_partidas SET questoes_total = v_ordem WHERE id = v_partida_id;

  RETURN jsonb_build_object(
    'partida_id', v_partida_id,
    'temporada_slug', v_temp.slug,
    'questoes', v_questoes
  );
END;
$$;

-- ── RPC: responder arena competitiva (suporta novos tipos via JSON) ────────────
DROP FUNCTION IF EXISTS responder_arena_competitiva(UUID, INT, UUID, INT);

CREATE OR REPLACE FUNCTION responder_arena_competitiva(
  p_partida_id UUID,
  p_ordem INT,
  p_alternativa_id UUID,
  p_tempo_ms INT,
  p_resposta_json JSONB DEFAULT NULL
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_uid UUID;
  v_partida arena_partidas;
  v_qp arena_questoes_partida;
  v_correta BOOLEAN;
  v_pontos INT;
  v_max_ms INT;
  v_tempo_validado INT;
BEGIN
  v_uid := auth.uid();
  IF v_uid IS NULL THEN RAISE EXCEPTION 'Não autenticado'; END IF;

  SELECT * INTO v_partida FROM arena_partidas
  WHERE id = p_partida_id AND profile_id = v_uid FOR UPDATE;

  IF NOT FOUND THEN RAISE EXCEPTION 'Partida não encontrada'; END IF;
  IF v_partida.finalizada_em IS NOT NULL THEN RAISE EXCEPTION 'Partida já finalizada'; END IF;
  IF v_partida.modo <> 'competitivo' THEN RAISE EXCEPTION 'Partida não é competitiva'; END IF;

  IF EXISTS (
    SELECT 1 FROM arena_respostas_partida
    WHERE partida_id = p_partida_id AND ordem = p_ordem
  ) THEN
    RAISE EXCEPTION 'Questão já respondida';
  END IF;

  SELECT * INTO v_qp FROM arena_questoes_partida
  WHERE partida_id = p_partida_id AND ordem = p_ordem;

  IF NOT FOUND THEN RAISE EXCEPTION 'Questão inválida'; END IF;

  v_max_ms := v_qp.tempo_max_seg * 1000;
  v_tempo_validado := least(greatest(coalesce(p_tempo_ms, 0), 0), v_max_ms + 2000);

  v_correta := questao_resposta_correta(v_qp.questao_id, p_alternativa_id, p_resposta_json);
  v_pontos := arena_calc_pontos(v_qp.dificuldade, v_tempo_validado, v_correta);

  INSERT INTO arena_respostas_partida (
    partida_id, questao_id, ordem, alternativa_id, correta, tempo_ms, pontos
  ) VALUES (
    p_partida_id, v_qp.questao_id, p_ordem, p_alternativa_id, v_correta, v_tempo_validado, v_pontos
  );

  RETURN jsonb_build_object(
    'correta', v_correta,
    'pontos', v_pontos,
    'tempo_ms', v_tempo_validado,
    'explicacao', (SELECT explicacao FROM questoes WHERE id = v_qp.questao_id)
  );
END;
$$;

GRANT EXECUTE ON FUNCTION responder_arena_competitiva(UUID, INT, UUID, INT, JSONB) TO authenticated;

-- ── RPC: responder duelo (suporta novos tipos via JSON) ─────────────────────
DROP FUNCTION IF EXISTS responder_duelo(UUID, INT, UUID, INT);

CREATE OR REPLACE FUNCTION responder_duelo(
  p_sala_id UUID,
  p_ordem INT,
  p_alternativa_id UUID,
  p_tempo_ms INT,
  p_resposta_json JSONB DEFAULT NULL
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_uid UUID;
  v_sala duelo_salas%ROWTYPE;
  v_dq duelo_questoes%ROWTYPE;
  v_correta BOOLEAN;
  v_pontos INT;
  v_max_ms INT;
  v_tempo_validado INT;
BEGIN
  v_uid := auth.uid();
  IF v_uid IS NULL THEN RAISE EXCEPTION 'Não autenticado'; END IF;

  SELECT * INTO v_sala FROM duelo_salas
  WHERE id = p_sala_id FOR UPDATE;

  IF NOT FOUND THEN RAISE EXCEPTION 'Duelo não encontrado'; END IF;
  IF v_uid NOT IN (v_sala.desafiante_id, v_sala.desafiado_id) THEN
    RAISE EXCEPTION 'Acesso negado';
  END IF;
  IF v_sala.status <> 'ativo' THEN RAISE EXCEPTION 'Duelo não está ativo'; END IF;

  IF EXISTS (
    SELECT 1 FROM duelo_respostas
    WHERE sala_id = p_sala_id AND profile_id = v_uid AND ordem = p_ordem
  ) THEN
    RAISE EXCEPTION 'Questão já respondida';
  END IF;

  SELECT * INTO v_dq FROM duelo_questoes
  WHERE sala_id = p_sala_id AND ordem = p_ordem;

  IF NOT FOUND THEN RAISE EXCEPTION 'Questão não encontrada'; END IF;

  v_correta := questao_resposta_correta(v_dq.questao_id, p_alternativa_id, p_resposta_json);

  v_max_ms := v_dq.tempo_max_seg * 1000 + 2000;
  v_tempo_validado := greatest(0, least(p_tempo_ms, v_max_ms));
  v_pontos := arena_calc_pontos(v_dq.dificuldade, v_tempo_validado, v_correta);

  INSERT INTO duelo_respostas (
    sala_id, profile_id, ordem, alternativa_id, correta, pontos, tempo_ms
  ) VALUES (
    p_sala_id, v_uid, p_ordem, p_alternativa_id, v_correta, v_pontos, v_tempo_validado
  );

  IF v_uid = v_sala.desafiante_id THEN
    UPDATE duelo_salas SET pontos_desafiante = pontos_desafiante + v_pontos
    WHERE id = p_sala_id;
  ELSE
    UPDATE duelo_salas SET pontos_desafiado = pontos_desafiado + v_pontos
    WHERE id = p_sala_id;
  END IF;

  RETURN jsonb_build_object(
    'correta', v_correta,
    'pontos', v_pontos,
    'explicacao', (SELECT explicacao FROM questoes WHERE id = v_dq.questao_id)
  );
END;
$$;

GRANT EXECUTE ON FUNCTION responder_duelo(UUID, INT, UUID, INT, JSONB) TO authenticated;
