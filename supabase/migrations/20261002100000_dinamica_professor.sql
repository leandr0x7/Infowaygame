-- Dinâmica do professor (estilo quiz ao vivo): o professor cria com código,
-- escolhe matérias/nível/nº de questões e controla o avanço. Ao fim de cada
-- pergunta todos veem acertos, votos por alternativa e o ranking parcial.

CREATE TABLE IF NOT EXISTS public.dinamica (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  codigo TEXT NOT NULL UNIQUE,
  professor_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  titulo TEXT,
  trilhas TEXT[] NOT NULL,
  dificuldade TEXT CHECK (dificuldade IS NULL OR dificuldade IN ('basico','intermediario','avancado')),
  total_questoes INT NOT NULL CHECK (total_questoes BETWEEN 1 AND 40),
  status TEXT NOT NULL DEFAULT 'lobby'
    CHECK (status IN ('lobby','pergunta','resultado','finalizada','cancelada')),
  pergunta_atual INT NOT NULL DEFAULT 0,
  pergunta_inicio TIMESTAMPTZ,
  respondidas INT NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.dinamica_questoes (
  dinamica_id UUID NOT NULL REFERENCES public.dinamica(id) ON DELETE CASCADE,
  ordem INT NOT NULL,
  questao_id UUID NOT NULL REFERENCES public.questoes(id),
  dificuldade TEXT NOT NULL,
  tempo_max_seg INT NOT NULL,
  PRIMARY KEY (dinamica_id, ordem)
);

CREATE TABLE IF NOT EXISTS public.dinamica_participantes (
  dinamica_id UUID NOT NULL REFERENCES public.dinamica(id) ON DELETE CASCADE,
  profile_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  pontos INT NOT NULL DEFAULT 0,
  acertos INT NOT NULL DEFAULT 0,
  entrou_em TIMESTAMPTZ NOT NULL DEFAULT now(),
  PRIMARY KEY (dinamica_id, profile_id)
);

CREATE TABLE IF NOT EXISTS public.dinamica_respostas (
  dinamica_id UUID NOT NULL REFERENCES public.dinamica(id) ON DELETE CASCADE,
  profile_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  ordem INT NOT NULL,
  alternativa_id UUID,
  correta BOOLEAN NOT NULL DEFAULT false,
  tempo_ms INT NOT NULL DEFAULT 0,
  pontos INT NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  PRIMARY KEY (dinamica_id, profile_id, ordem)
);

CREATE OR REPLACE FUNCTION public.dinamica_sou_membro(p_id UUID)
RETURNS BOOLEAN LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS (SELECT 1 FROM dinamica WHERE id = p_id AND professor_id = auth.uid())
      OR EXISTS (SELECT 1 FROM dinamica_participantes WHERE dinamica_id = p_id AND profile_id = auth.uid());
$$;

ALTER TABLE public.dinamica ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.dinamica_questoes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.dinamica_participantes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.dinamica_respostas ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS dinamica_select ON public.dinamica;
CREATE POLICY dinamica_select ON public.dinamica FOR SELECT TO authenticated
  USING (public.dinamica_sou_membro(id));
DROP POLICY IF EXISTS dinamica_participantes_select ON public.dinamica_participantes;
CREATE POLICY dinamica_participantes_select ON public.dinamica_participantes FOR SELECT TO authenticated
  USING (public.dinamica_sou_membro(dinamica_id));
-- Respostas: só o professor (e o próprio aluno) — evita vazar o gabarito pelo realtime.
DROP POLICY IF EXISTS dinamica_respostas_select ON public.dinamica_respostas;
CREATE POLICY dinamica_respostas_select ON public.dinamica_respostas FOR SELECT TO authenticated
  USING (profile_id = auth.uid()
         OR EXISTS (SELECT 1 FROM dinamica d WHERE d.id = dinamica_id AND d.professor_id = auth.uid()));
-- dinamica_questoes: sem policy de SELECT (só via payload).

DO $$ BEGIN ALTER PUBLICATION supabase_realtime ADD TABLE public.dinamica;
EXCEPTION WHEN duplicate_object THEN NULL; END $$;
DO $$ BEGIN ALTER PUBLICATION supabase_realtime ADD TABLE public.dinamica_participantes;
EXCEPTION WHEN duplicate_object THEN NULL; END $$;
DO $$ BEGIN ALTER PUBLICATION supabase_realtime ADD TABLE public.dinamica_respostas;
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

-- ── Payload ────────────────────────────────────────────────────────────────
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
        'nome', coalesce(nullif(trim(p.display_name), ''), p.username),
        'correta', r.correta, 'respondeu', r.alternativa_id IS NOT NULL OR r.correta,
        'tempo_ms', r.tempo_ms, 'pontos', r.pontos
      ) ORDER BY r.created_at), '[]'::jsonb) INTO v_alunos
      FROM dinamica_respostas r JOIN profiles p ON p.id = r.profile_id
      WHERE r.dinamica_id = p_id AND r.ordem = v_d.pergunta_atual;
    END IF;
  END IF;

  RETURN jsonb_build_object(
    'id', v_d.id, 'codigo', v_d.codigo, 'titulo', v_d.titulo, 'trilhas', v_d.trilhas,
    'dificuldade', coalesce(v_d.dificuldade, 'aleatorio'),
    'total_questoes', v_d.total_questoes, 'status', v_d.status,
    'pergunta_atual', v_d.pergunta_atual, 'pergunta_inicio', v_d.pergunta_inicio,
    'agora', now(), 'respondidas', v_d.respondidas,
    'sou_professor', v_prof,
    'questao', v_questao, 'stats', v_stats, 'respostas_alunos', v_alunos,
    'participantes', (
      SELECT coalesce(jsonb_agg(jsonb_build_object(
        'profile_id', m.profile_id,
        'nome', coalesce(nullif(trim(p.display_name), ''), p.username),
        'avatar_url', p.avatar_url, 'pontos', m.pontos, 'acertos', m.acertos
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

-- ── Criar (só professor/admin) ─────────────────────────────────────────────
CREATE OR REPLACE FUNCTION public.criar_dinamica(
  p_trilhas TEXT[], p_dificuldade TEXT, p_total INT, p_titulo TEXT DEFAULT NULL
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

  INSERT INTO dinamica (codigo, professor_id, titulo, trilhas, dificuldade, total_questoes)
  VALUES (v_codigo, v_uid, nullif(trim(p_titulo), ''), p_trilhas, v_dif, p_total)
  RETURNING id INTO v_id;

  FOR q IN
    SELECT x.* FROM unnest(p_trilhas) s
    CROSS JOIN LATERAL arena_questoes_por_trilha(s, p_total, v_dif, false) x
    ORDER BY random() LIMIT p_total
  LOOP
    v_ordem := v_ordem + 1;
    INSERT INTO dinamica_questoes (dinamica_id, ordem, questao_id, dificuldade, tempo_max_seg)
    VALUES (v_id, v_ordem, q.id, q.dificuldade,
            arena_tempo_max_seg(q.dificuldade, q.tipo::text, q.enunciado, q.imagem_url IS NOT NULL));
  END LOOP;

  IF v_ordem = 0 THEN RAISE EXCEPTION 'Não há perguntas para essas matérias neste nível'; END IF;
  UPDATE dinamica SET total_questoes = v_ordem WHERE id = v_id;

  RETURN dinamica_payload(v_id);
END;
$$;

-- ── Entrar pelo código ──────────────────────────────────────────────────────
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
  END IF;
  RETURN dinamica_payload(v_d.id);
END;
$$;

-- ── Professor avança: lobby/resultado → próxima pergunta (ou fim); pergunta → resultado
CREATE OR REPLACE FUNCTION public.avancar_dinamica(p_id UUID)
RETURNS JSONB LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE v_d dinamica%ROWTYPE;
BEGIN
  SELECT * INTO v_d FROM dinamica WHERE id = p_id FOR UPDATE;
  IF NOT FOUND OR v_d.professor_id <> auth.uid() THEN RAISE EXCEPTION 'Acesso negado'; END IF;

  IF v_d.status = 'pergunta' THEN
    UPDATE dinamica SET status = 'resultado' WHERE id = p_id;
  ELSIF v_d.status IN ('lobby', 'resultado') THEN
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

CREATE OR REPLACE FUNCTION public.encerrar_dinamica(p_id UUID)
RETURNS JSONB LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  UPDATE dinamica
  SET status = CASE WHEN pergunta_atual = 0 THEN 'cancelada' ELSE 'finalizada' END
  WHERE id = p_id AND professor_id = auth.uid() AND status NOT IN ('finalizada', 'cancelada');
  RETURN dinamica_payload(p_id);
END;
$$;

-- ── Aluno responde (tempo medido no servidor) ──────────────────────────────
CREATE OR REPLACE FUNCTION public.responder_dinamica(
  p_id UUID, p_ordem INT, p_alternativa_id UUID, p_resposta_json JSONB DEFAULT NULL
)
RETURNS JSONB LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
  v_uid UUID := auth.uid();
  v_d dinamica%ROWTYPE;
  v_sq dinamica_questoes%ROWTYPE;
  v_ms INT;
  v_timeout BOOLEAN;
  v_correta BOOLEAN := false;
  v_pontos INT := 0;
  v_total INT;
BEGIN
  SELECT * INTO v_d FROM dinamica WHERE id = p_id FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'Dinâmica não encontrada'; END IF;
  IF NOT EXISTS (SELECT 1 FROM dinamica_participantes WHERE dinamica_id = p_id AND profile_id = v_uid) THEN
    RAISE EXCEPTION 'Acesso negado';
  END IF;
  IF v_d.status <> 'pergunta' OR v_d.pergunta_atual <> p_ordem THEN
    RAISE EXCEPTION 'Tempo encerrado para esta pergunta';
  END IF;
  IF EXISTS (SELECT 1 FROM dinamica_respostas WHERE dinamica_id = p_id AND profile_id = v_uid AND ordem = p_ordem) THEN
    RAISE EXCEPTION 'Questão já respondida';
  END IF;

  SELECT * INTO v_sq FROM dinamica_questoes WHERE dinamica_id = p_id AND ordem = p_ordem;
  v_ms := greatest(0, (extract(epoch FROM now() - v_d.pergunta_inicio) * 1000)::int);
  v_timeout := coalesce(p_resposta_json->>'timeout', 'false') = 'true'
               OR v_ms > v_sq.tempo_max_seg * 1000 + 3000;

  IF v_timeout THEN
    p_alternativa_id := NULL;
  ELSE
    v_correta := questao_resposta_correta(v_sq.questao_id, p_alternativa_id, p_resposta_json);
    v_pontos := arena_calc_pontos_duelo(v_sq.dificuldade, least(v_ms, v_sq.tempo_max_seg * 1000), v_correta, v_sq.tempo_max_seg);
  END IF;

  INSERT INTO dinamica_respostas (dinamica_id, profile_id, ordem, alternativa_id, correta, tempo_ms, pontos)
  VALUES (p_id, v_uid, p_ordem, p_alternativa_id, v_correta, v_ms, v_pontos);

  UPDATE dinamica_participantes
  SET pontos = pontos + v_pontos, acertos = acertos + CASE WHEN v_correta THEN 1 ELSE 0 END
  WHERE dinamica_id = p_id AND profile_id = v_uid;

  SELECT count(*) INTO v_total FROM dinamica_participantes WHERE dinamica_id = p_id;
  UPDATE dinamica
  SET respondidas = respondidas + 1,
      status = CASE WHEN respondidas + 1 >= v_total THEN 'resultado' ELSE status END
  WHERE id = p_id;

  RETURN jsonb_build_object('ok', true);
END;
$$;

CREATE OR REPLACE FUNCTION public.obter_dinamica(p_id UUID)
RETURNS JSONB LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT public.dinamica_payload(p_id);
$$;

REVOKE ALL ON FUNCTION public.dinamica_payload(UUID) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.criar_dinamica(TEXT[], TEXT, INT, TEXT) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.entrar_dinamica(TEXT) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.avancar_dinamica(UUID) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.encerrar_dinamica(UUID) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.responder_dinamica(UUID, INT, UUID, JSONB) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.obter_dinamica(UUID) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.criar_dinamica(TEXT[], TEXT, INT, TEXT) TO authenticated;
GRANT EXECUTE ON FUNCTION public.entrar_dinamica(TEXT) TO authenticated;
GRANT EXECUTE ON FUNCTION public.avancar_dinamica(UUID) TO authenticated;
GRANT EXECUTE ON FUNCTION public.encerrar_dinamica(UUID) TO authenticated;
GRANT EXECUTE ON FUNCTION public.responder_dinamica(UUID, INT, UUID, JSONB) TO authenticated;
GRANT EXECUTE ON FUNCTION public.obter_dinamica(UUID) TO authenticated;
