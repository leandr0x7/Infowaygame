-- Dinâmica: modos de time (2v2, 3v3, 6v6) além de todos contra todos.
-- Times sorteados e equilibrados (±1) quando o professor começa.
ALTER TABLE public.dinamica ADD COLUMN IF NOT EXISTS modo TEXT NOT NULL DEFAULT 'individual'
  CHECK (modo IN ('individual', 'times'));
ALTER TABLE public.dinamica ADD COLUMN IF NOT EXISTS tamanho_time INT
  CHECK (tamanho_time IS NULL OR tamanho_time BETWEEN 2 AND 6);
ALTER TABLE public.dinamica_participantes ADD COLUMN IF NOT EXISTS time_idx INT;

CREATE OR REPLACE FUNCTION public.dinamica_formar_times(p_id UUID)
RETURNS VOID LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
  v_tam INT;
  v_n INT;
  v_k INT;
BEGIN
  SELECT tamanho_time INTO v_tam FROM dinamica WHERE id = p_id;
  SELECT count(*) INTO v_n FROM dinamica_participantes WHERE dinamica_id = p_id;
  v_k := greatest(2, round(v_n::numeric / greatest(1, v_tam))::int);
  -- Embaralha e distribui em rodízio → tamanhos diferem no máximo 1
  UPDATE dinamica_participantes m SET time_idx = x.t
  FROM (
    SELECT profile_id, ((row_number() OVER (ORDER BY random()) - 1) % v_k) + 1 AS t
    FROM dinamica_participantes WHERE dinamica_id = p_id
  ) x
  WHERE m.dinamica_id = p_id AND m.profile_id = x.profile_id;
END;
$$;
REVOKE ALL ON FUNCTION public.dinamica_formar_times(UUID) FROM PUBLIC;

CREATE OR REPLACE FUNCTION public.dinamica_payload(p_id UUID)
RETURNS JSONB LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = public AS $$
DECLARE
  v_d dinamica%ROWTYPE;
  v_uid UUID := auth.uid();
  v_prof BOOLEAN;
  v_revela BOOLEAN;
  v_sq dinamica_questoes%ROWTYPE;
  v_questao JSONB := NULL;
  v_stats JSONB := NULL;
  v_alunos JSONB := NULL;
BEGIN
  SELECT * INTO v_d FROM dinamica WHERE id = p_id;
  IF NOT FOUND THEN RAISE EXCEPTION 'Dinâmica não encontrada'; END IF;
  IF NOT dinamica_sou_membro(p_id) THEN RAISE EXCEPTION 'Acesso negado'; END IF;
  v_prof := v_d.professor_id = v_uid;
  v_revela := v_d.status IN ('resultado', 'finalizada');

  IF v_d.pergunta_atual > 0 THEN
    SELECT * INTO v_sq FROM dinamica_questoes WHERE dinamica_id = p_id AND ordem = v_d.pergunta_atual;
    SELECT jsonb_build_object(
      'ordem', v_sq.ordem, 'id', q.id, 'enunciado', q.enunciado, 'tipo', q.tipo,
      'explicacao', CASE WHEN v_revela THEN q.explicacao END,
      'ilustracao', q.ilustracao, 'imagem_url', q.imagem_url, 'imagem_legenda', q.imagem_legenda,
      'dificuldade', v_sq.dificuldade, 'tempo_max_seg', v_sq.tempo_max_seg,
      'alternativas', (
        SELECT coalesce(jsonb_agg(jsonb_build_object(
          'id', a.id, 'texto', a.texto, 'ordem', a.ordem,
          'correta', CASE WHEN v_revela THEN a.correta END
        ) ORDER BY a.ordem), '[]'::jsonb)
        FROM alternativas a WHERE a.questao_id = q.id)
    ) INTO v_questao
    FROM questoes q WHERE q.id = v_sq.questao_id;

    IF v_revela OR v_prof THEN
      SELECT jsonb_build_object(
        'respostas', count(*),
        'acertos', count(*) FILTER (WHERE r.correta),
        'erros', count(*) FILTER (WHERE NOT r.correta AND r.alternativa_id IS NOT NULL),
        'sem_resposta', count(*) FILTER (WHERE NOT r.correta AND r.alternativa_id IS NULL),
        'por_alternativa', coalesce((
          SELECT jsonb_object_agg(x.alternativa_id, x.n) FROM (
            SELECT alternativa_id, count(*) n FROM dinamica_respostas
            WHERE dinamica_id = p_id AND ordem = v_d.pergunta_atual AND alternativa_id IS NOT NULL
            GROUP BY alternativa_id) x), '{}'::jsonb)
      ) INTO v_stats
      FROM dinamica_respostas r WHERE r.dinamica_id = p_id AND r.ordem = v_d.pergunta_atual;
    END IF;

    IF v_prof THEN
      SELECT coalesce(jsonb_agg(jsonb_build_object(
        'profile_id', r.profile_id,
        'nome', coalesce(nullif(trim(m.apelido), ''), nullif(trim(p.display_name), ''), p.username),
        'correta', r.correta, 'respondeu', r.alternativa_id IS NOT NULL OR r.correta,
        'tempo_ms', r.tempo_ms, 'pontos', r.pontos
      ) ORDER BY r.created_at), '[]'::jsonb) INTO v_alunos
      FROM dinamica_respostas r JOIN profiles p ON p.id = r.profile_id
      LEFT JOIN dinamica_participantes m ON m.dinamica_id = r.dinamica_id AND m.profile_id = r.profile_id
      WHERE r.dinamica_id = p_id AND r.ordem = v_d.pergunta_atual;
    END IF;
  END IF;

  RETURN jsonb_build_object(
    'id', v_d.id, 'codigo', v_d.codigo, 'titulo', v_d.titulo, 'trilhas', v_d.trilhas,
    'dificuldade', coalesce(v_d.dificuldade, 'aleatorio'),
    'total_questoes', v_d.total_questoes, 'tempo_seg', v_d.tempo_seg, 'status', v_d.status,
    'pergunta_atual', v_d.pergunta_atual, 'pergunta_inicio', v_d.pergunta_inicio,
    'agora', now(), 'respondidas', v_d.respondidas,
    'sou_professor', v_prof,
    'questao', v_questao, 'stats', v_stats, 'respostas_alunos', v_alunos,
    'modo', v_d.modo, 'tamanho_time', v_d.tamanho_time,
    'meu_time', (SELECT time_idx FROM dinamica_participantes WHERE dinamica_id = p_id AND profile_id = v_uid),
    'times', (
      SELECT coalesce(jsonb_agg(t ORDER BY (t->>'pontos')::int DESC, (t->>'acertos')::int DESC), '[]'::jsonb)
      FROM (
        SELECT jsonb_build_object(
          'idx', m.time_idx,
          -- Times desiguais (sobra de alunos): pontos normalizados pelo tamanho
          'pontos', round(sum(m.pontos)::numeric / count(*) * coalesce(v_d.tamanho_time, count(*)))::int,
          'acertos', sum(m.acertos)::int,
          'membros', jsonb_agg(coalesce(nullif(trim(m.apelido), ''), nullif(trim(p.display_name), ''), p.username) ORDER BY m.pontos DESC)
        ) AS t
        FROM dinamica_participantes m JOIN profiles p ON p.id = m.profile_id
        WHERE m.dinamica_id = p_id AND m.time_idx IS NOT NULL
        GROUP BY m.time_idx
      ) x),
    'participantes', (
      SELECT coalesce(jsonb_agg(jsonb_build_object(
        'profile_id', m.profile_id, 'time', m.time_idx,
        'nome', coalesce(nullif(trim(m.apelido), ''), nullif(trim(p.display_name), ''), p.username),
        'avatar_url', p.avatar_url, 'apelido', m.apelido, 'pontos', m.pontos, 'acertos', m.acertos
      ) ORDER BY m.pontos DESC, m.acertos DESC, m.entrou_em), '[]'::jsonb)
      FROM dinamica_participantes m JOIN profiles p ON p.id = m.profile_id
      WHERE m.dinamica_id = p_id),
    'minha_resposta', (
      SELECT jsonb_build_object('alternativa_id', r.alternativa_id, 'pontos', r.pontos,
        'correta', CASE WHEN v_revela THEN r.correta END)
      FROM dinamica_respostas r
      WHERE r.dinamica_id = p_id AND r.profile_id = v_uid AND r.ordem = v_d.pergunta_atual)
  );
END;
$$;

DROP FUNCTION IF EXISTS public.criar_dinamica(TEXT[], TEXT, INT, TEXT, INT);
CREATE OR REPLACE FUNCTION public.criar_dinamica(
  p_trilhas TEXT[], p_dificuldade TEXT, p_total INT, p_titulo TEXT DEFAULT NULL, p_tempo_seg INT DEFAULT NULL,
  p_modo TEXT DEFAULT 'individual', p_tamanho_time INT DEFAULT NULL
)
RETURNS JSONB LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
  v_uid UUID := auth.uid();
  v_id UUID;
  v_codigo TEXT;
  v_chars TEXT := 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  v_dif TEXT;
  v_ordem INT := 0;
  q RECORD;
BEGIN
  IF v_uid IS NULL THEN RAISE EXCEPTION 'Não autenticado'; END IF;
  IF NOT EXISTS (SELECT 1 FROM profiles WHERE id = v_uid AND role IN ('teacher', 'admin')) THEN
    RAISE EXCEPTION 'Só professores podem criar dinâmicas';
  END IF;
  IF p_total IS NULL OR p_total < 1 OR p_total > 40 THEN
    RAISE EXCEPTION 'Escolha de 1 a 40 questões';
  END IF;
  IF p_tempo_seg IS NOT NULL AND (p_tempo_seg < 5 OR p_tempo_seg > 300) THEN
    RAISE EXCEPTION 'Tempo deve ser de 5 a 300 segundos';
  END IF;
  IF coalesce(p_modo, 'individual') NOT IN ('individual', 'times') THEN
    RAISE EXCEPTION 'Modo inválido';
  END IF;
  IF p_modo = 'times' AND (p_tamanho_time IS NULL OR p_tamanho_time NOT BETWEEN 2 AND 6) THEN
    RAISE EXCEPTION 'Times devem ter de 2 a 6 jogadores';
  END IF;
  IF p_trilhas IS NULL OR cardinality(p_trilhas) = 0 THEN
    RAISE EXCEPTION 'Escolha ao menos uma matéria';
  END IF;
  IF EXISTS (SELECT 1 FROM unnest(p_trilhas) s
             WHERE NOT EXISTS (SELECT 1 FROM trilhas t WHERE t.slug = s AND t.ativo)) THEN
    RAISE EXCEPTION 'Matéria inválida';
  END IF;
  IF p_dificuldade IS NULL OR p_dificuldade IN ('', 'aleatorio') THEN v_dif := NULL;
  ELSIF p_dificuldade IN ('basico', 'intermediario', 'avancado') THEN v_dif := p_dificuldade;
  ELSE RAISE EXCEPTION 'Nível inválido'; END IF;

  LOOP
    v_codigo := '';
    FOR i IN 1..6 LOOP
      v_codigo := v_codigo || substr(v_chars, 1 + floor(random() * length(v_chars))::int, 1);
    END LOOP;
    EXIT WHEN NOT EXISTS (SELECT 1 FROM dinamica WHERE codigo = v_codigo);
  END LOOP;

  INSERT INTO dinamica (codigo, professor_id, titulo, trilhas, dificuldade, total_questoes, tempo_seg, modo, tamanho_time)
  VALUES (v_codigo, v_uid, nullif(trim(p_titulo), ''), p_trilhas, v_dif, p_total, p_tempo_seg,
          coalesce(p_modo, 'individual'), CASE WHEN p_modo = 'times' THEN p_tamanho_time END)
  RETURNING id INTO v_id;

  FOR q IN
    SELECT x.* FROM unnest(p_trilhas) s
    CROSS JOIN LATERAL arena_questoes_por_trilha(s, p_total, v_dif, false) x
    ORDER BY random() LIMIT p_total
  LOOP
    v_ordem := v_ordem + 1;
    INSERT INTO dinamica_questoes (dinamica_id, ordem, questao_id, dificuldade, tempo_max_seg)
    VALUES (v_id, v_ordem, q.id, q.dificuldade,
            coalesce(p_tempo_seg, arena_tempo_max_seg(q.dificuldade, q.tipo::text, q.enunciado, q.imagem_url IS NOT NULL)));
  END LOOP;

  IF v_ordem = 0 THEN RAISE EXCEPTION 'Não há perguntas para essas matérias neste nível'; END IF;
  UPDATE dinamica SET total_questoes = v_ordem WHERE id = v_id;

  RETURN dinamica_payload(v_id);
END;
$$;

CREATE OR REPLACE FUNCTION public.entrar_dinamica(p_codigo TEXT)
RETURNS JSONB LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
  v_uid UUID := auth.uid();
  v_d dinamica%ROWTYPE;
BEGIN
  IF v_uid IS NULL THEN RAISE EXCEPTION 'Não autenticado'; END IF;
  SELECT * INTO v_d FROM dinamica WHERE codigo = upper(trim(p_codigo));
  IF NOT FOUND THEN RAISE EXCEPTION 'Código não encontrado'; END IF;
  IF v_d.professor_id <> v_uid THEN
    IF v_d.status IN ('finalizada', 'cancelada') THEN RAISE EXCEPTION 'Essa dinâmica já terminou'; END IF;
    INSERT INTO dinamica_participantes (dinamica_id, profile_id) VALUES (v_d.id, v_uid)
    ON CONFLICT DO NOTHING;
    IF v_d.modo = 'times' AND v_d.status <> 'lobby' THEN
      UPDATE dinamica_participantes SET time_idx = (
        SELECT time_idx FROM dinamica_participantes
        WHERE dinamica_id = v_d.id AND time_idx IS NOT NULL
        GROUP BY time_idx ORDER BY count(*), time_idx LIMIT 1)
      WHERE dinamica_id = v_d.id AND profile_id = v_uid AND time_idx IS NULL;
    END IF;
  END IF;
  RETURN dinamica_payload(v_d.id);
END;
$$;

CREATE OR REPLACE FUNCTION public.avancar_dinamica(p_id UUID)
RETURNS JSONB LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE v_d dinamica%ROWTYPE;
BEGIN
  SELECT * INTO v_d FROM dinamica WHERE id = p_id FOR UPDATE;
  IF NOT FOUND OR v_d.professor_id <> auth.uid() THEN RAISE EXCEPTION 'Acesso negado'; END IF;

  IF v_d.status = 'pergunta' THEN
    UPDATE dinamica SET status = 'resultado' WHERE id = p_id;
  ELSIF v_d.status IN ('lobby', 'resultado') THEN
    IF v_d.status = 'lobby' AND v_d.modo = 'times' THEN
      PERFORM dinamica_formar_times(p_id);
    END IF;
    IF v_d.pergunta_atual >= v_d.total_questoes THEN
      UPDATE dinamica SET status = 'finalizada' WHERE id = p_id;
    ELSE
      UPDATE dinamica
      SET status = 'pergunta', pergunta_atual = pergunta_atual + 1,
          pergunta_inicio = now(), respondidas = 0
      WHERE id = p_id;
    END IF;
  ELSE
    RAISE EXCEPTION 'Dinâmica encerrada';
  END IF;
  RETURN dinamica_payload(p_id);
END;
$$;

REVOKE ALL ON FUNCTION public.criar_dinamica(TEXT[], TEXT, INT, TEXT, INT, TEXT, INT) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.criar_dinamica(TEXT[], TEXT, INT, TEXT, INT, TEXT, INT) TO authenticated;
