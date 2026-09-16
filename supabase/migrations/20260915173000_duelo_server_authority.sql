-- Duelo: convite/relogio no servidor, sequência atômica e Realtime por usuário.

ALTER TABLE public.duelo_convites REPLICA IDENTITY FULL;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1
    FROM pg_publication_tables
    WHERE pubname = 'supabase_realtime'
      AND schemaname = 'public'
      AND tablename = 'duelo_convites'
  ) THEN
    ALTER PUBLICATION supabase_realtime ADD TABLE public.duelo_convites;
  END IF;
END
$$;

CREATE UNIQUE INDEX IF NOT EXISTS duelo_convites_um_pendente_por_desafiante_uidx
  ON public.duelo_convites (de_id)
  WHERE status = 'pendente';

CREATE TABLE IF NOT EXISTS public.duelo_participante_estado (
  sala_id UUID NOT NULL REFERENCES public.duelo_salas(id) ON DELETE CASCADE,
  profile_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  proxima_ordem INTEGER NOT NULL DEFAULT 1 CHECK (proxima_ordem BETWEEN 1 AND 9),
  questao_iniciada_em TIMESTAMPTZ NOT NULL,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  PRIMARY KEY (sala_id, profile_id)
);

ALTER TABLE public.duelo_participante_estado ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.duelo_participante_estado FROM PUBLIC, anon, authenticated;

CREATE OR REPLACE FUNCTION public.duelo_inicializar_estado()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
BEGIN
  INSERT INTO public.duelo_participante_estado (
    sala_id,
    profile_id,
    proxima_ordem,
    questao_iniciada_em
  )
  VALUES
    (NEW.id, NEW.desafiante_id, 1, clock_timestamp() + interval '4 seconds'),
    (NEW.id, NEW.desafiado_id, 1, clock_timestamp() + interval '4 seconds')
  ON CONFLICT (sala_id, profile_id) DO NOTHING;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS duelo_salas_inicializar_estado ON public.duelo_salas;
CREATE TRIGGER duelo_salas_inicializar_estado
AFTER INSERT ON public.duelo_salas
FOR EACH ROW EXECUTE FUNCTION public.duelo_inicializar_estado();

INSERT INTO public.duelo_participante_estado (
  sala_id,
  profile_id,
  proxima_ordem,
  questao_iniciada_em
)
SELECT
  s.id,
  participante.profile_id,
  least(8, coalesce(r.respondidas, 0) + 1),
  coalesce(r.ultima_resposta, s.iniciada_em, s.created_at) + interval '1600 milliseconds'
FROM public.duelo_salas s
CROSS JOIN LATERAL (
  VALUES (s.desafiante_id), (s.desafiado_id)
) AS participante(profile_id)
LEFT JOIN LATERAL (
  SELECT
    count(*)::INTEGER AS respondidas,
    max(dr.respondida_em) AS ultima_resposta
  FROM public.duelo_respostas dr
  WHERE dr.sala_id = s.id
    AND dr.profile_id = participante.profile_id
) r ON true
WHERE s.status = 'ativo'
ON CONFLICT (sala_id, profile_id) DO NOTHING;

CREATE OR REPLACE FUNCTION public.criar_duelo(
  p_desafiante_id UUID,
  p_trilha_slug TEXT,
  p_dificuldade TEXT DEFAULT NULL,
  p_convite_id UUID DEFAULT NULL
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
  v_uid UUID := auth.uid();
  v_sala_id UUID;
  v_count INTEGER;
  q RECORD;
  v_ordem INTEGER := 0;
  v_questoes JSONB := '[]'::JSONB;
  v_tempo INTEGER;
  v_dificuldade TEXT;
  v_convite public.duelo_convites%ROWTYPE;
BEGIN
  IF v_uid IS NULL THEN RAISE EXCEPTION 'Não autenticado'; END IF;
  IF p_convite_id IS NULL THEN RAISE EXCEPTION 'Convite obrigatório'; END IF;

  SELECT * INTO v_convite
  FROM public.duelo_convites
  WHERE id = p_convite_id
  FOR UPDATE;

  IF NOT FOUND
    OR v_convite.para_id <> v_uid
    OR v_convite.de_id <> p_desafiante_id
  THEN
    RAISE EXCEPTION 'Convite inválido';
  END IF;

  IF v_convite.status = 'aceito' AND v_convite.sala_id IS NOT NULL THEN
    RETURN jsonb_build_object(
      'sala_id', v_convite.sala_id,
      'trilha_slug', v_convite.trilha_slug,
      'dificuldade', v_convite.dificuldade,
      'desafiante_id', v_convite.de_id,
      'desafiado_id', v_uid,
      'ja_criado', true
    );
  END IF;

  IF v_convite.status <> 'pendente' THEN
    RAISE EXCEPTION 'Convite não está mais disponível';
  END IF;
  IF v_convite.expira_em < clock_timestamp() THEN
    UPDATE public.duelo_convites
    SET status = 'expirado'
    WHERE id = p_convite_id;
    RAISE EXCEPTION 'Convite expirado';
  END IF;

  -- Todo o conteúdo jogável vem da linha assinada no banco, não do payload.
  p_desafiante_id := v_convite.de_id;
  p_trilha_slug := v_convite.trilha_slug;
  p_dificuldade := v_convite.dificuldade;

  IF NOT public.amizade_aceita_entre(v_uid, p_desafiante_id) THEN
    RAISE EXCEPTION 'Vocês precisam ser amigos para duelar';
  END IF;
  IF NOT EXISTS (
    SELECT 1 FROM public.trilhas
    WHERE slug = p_trilha_slug AND ativo = true
  ) THEN
    RAISE EXCEPTION 'Assunto inválido';
  END IF;
  IF p_trilha_slug = 'informatica_avancada'
    AND (
      NOT public.aluno_concluiu_fase1(v_uid)
      OR NOT public.aluno_concluiu_fase1(p_desafiante_id)
    )
  THEN
    RAISE EXCEPTION 'Informática avançada ainda está bloqueada';
  END IF;

  IF p_dificuldade IS NULL
    OR btrim(p_dificuldade) = ''
    OR lower(p_dificuldade) = 'aleatorio'
  THEN
    v_dificuldade := NULL;
  ELSIF p_dificuldade IN ('basico', 'intermediario', 'avancado') THEN
    v_dificuldade := p_dificuldade;
  ELSE
    RAISE EXCEPTION 'Nível inválido';
  END IF;

  -- Serializa criações que envolvem qualquer um dos dois participantes.
  PERFORM pg_advisory_xact_lock(
    hashtextextended(least(v_uid::TEXT, p_desafiante_id::TEXT), 0)
  );
  PERFORM pg_advisory_xact_lock(
    hashtextextended(greatest(v_uid::TEXT, p_desafiante_id::TEXT), 0)
  );

  IF EXISTS (
    SELECT 1
    FROM public.duelo_salas s
    WHERE s.status IN ('aguardando', 'ativo')
      AND (
        v_uid IN (s.desafiante_id, s.desafiado_id)
        OR p_desafiante_id IN (s.desafiante_id, s.desafiado_id)
      )
  ) THEN
    RAISE EXCEPTION 'Um dos jogadores já está em outro duelo';
  END IF;

  SELECT count(*) INTO v_count
  FROM public.arena_questoes_por_trilha(
    p_trilha_slug,
    8,
    v_dificuldade
  );
  IF v_count < 8 THEN
    RAISE EXCEPTION 'Não há perguntas suficientes para este assunto e nível';
  END IF;

  INSERT INTO public.duelo_salas (
    desafiante_id,
    desafiado_id,
    trilha_slug,
    status
  )
  VALUES (p_desafiante_id, v_uid, p_trilha_slug, 'ativo')
  RETURNING id INTO v_sala_id;

  FOR q IN
    SELECT *
    FROM public.arena_questoes_por_trilha(
      p_trilha_slug,
      8,
      v_dificuldade
    )
  LOOP
    v_ordem := v_ordem + 1;
    v_tempo := public.arena_tempo_max_seg(
      q.dificuldade::TEXT,
      q.tipo::TEXT,
      q.enunciado,
      coalesce(nullif(trim(q.imagem_url), ''), '') <> ''
    );

    INSERT INTO public.duelo_questoes (
      sala_id,
      questao_id,
      ordem,
      dificuldade,
      tempo_max_seg
    )
    VALUES (v_sala_id, q.id, v_ordem, q.dificuldade, v_tempo);

    v_questoes := v_questoes || jsonb_build_array(jsonb_build_object(
      'ordem', v_ordem,
      'id', q.id,
      'enunciado', q.enunciado,
      'tipo', q.tipo,
      'explicacao', q.explicacao,
      'ilustracao', q.ilustracao,
      'imagem_url', q.imagem_url,
      'imagem_legenda', q.imagem_legenda,
      'dificuldade', q.dificuldade,
      'tempo_max_seg', v_tempo,
      'alternativas', (
        SELECT coalesce(jsonb_agg(jsonb_build_object(
          'id', a.id,
          'texto', a.texto,
          'ordem', a.ordem
        ) ORDER BY a.ordem), '[]'::JSONB)
        FROM public.alternativas a
        WHERE a.questao_id = q.id
      )
    ));
  END LOOP;

  UPDATE public.duelo_convites
  SET status = 'aceito', sala_id = v_sala_id
  WHERE id = p_convite_id AND status = 'pendente';

  RETURN jsonb_build_object(
    'sala_id', v_sala_id,
    'trilha_slug', p_trilha_slug,
    'dificuldade', v_dificuldade,
    'questoes', v_questoes,
    'desafiante_id', p_desafiante_id,
    'desafiado_id', v_uid
  );
END;
$$;

CREATE OR REPLACE FUNCTION public.responder_duelo(
  p_sala_id UUID,
  p_ordem INTEGER,
  p_alternativa_id UUID,
  p_tempo_ms INTEGER,
  p_resposta_json JSONB DEFAULT NULL
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
  v_uid UUID := auth.uid();
  v_sala public.duelo_salas%ROWTYPE;
  v_dq public.duelo_questoes%ROWTYPE;
  v_estado public.duelo_participante_estado%ROWTYPE;
  v_correta BOOLEAN;
  v_pontos INTEGER;
  v_max_ms INTEGER;
  v_tempo_servidor INTEGER;
  v_timeout BOOLEAN;
  v_sem_resposta BOOLEAN;
BEGIN
  IF v_uid IS NULL THEN RAISE EXCEPTION 'Não autenticado'; END IF;

  SELECT * INTO v_sala
  FROM public.duelo_salas
  WHERE id = p_sala_id
  FOR UPDATE;

  IF NOT FOUND THEN RAISE EXCEPTION 'Duelo não encontrado'; END IF;
  IF v_uid NOT IN (v_sala.desafiante_id, v_sala.desafiado_id) THEN
    RAISE EXCEPTION 'Acesso negado';
  END IF;
  IF v_sala.status <> 'ativo' THEN
    RAISE EXCEPTION 'Duelo não está ativo';
  END IF;

  SELECT * INTO v_dq
  FROM public.duelo_questoes
  WHERE sala_id = p_sala_id AND ordem = p_ordem;
  IF NOT FOUND THEN RAISE EXCEPTION 'Questão inválida'; END IF;

  SELECT * INTO v_estado
  FROM public.duelo_participante_estado
  WHERE sala_id = p_sala_id AND profile_id = v_uid
  FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'Estado do duelo não encontrado'; END IF;

  IF p_ordem <> v_estado.proxima_ordem THEN
    IF EXISTS (
      SELECT 1 FROM public.duelo_respostas
      WHERE sala_id = p_sala_id
        AND profile_id = v_uid
        AND ordem = p_ordem
    ) THEN
      RAISE EXCEPTION 'Questão já respondida';
    END IF;
    RAISE EXCEPTION 'Questão fora de sequência';
  END IF;

  v_max_ms := v_dq.tempo_max_seg * 1000;
  v_tempo_servidor := greatest(
    0,
    floor(extract(epoch FROM (
      clock_timestamp() - v_estado.questao_iniciada_em
    )) * 1000)::INTEGER
  );
  v_tempo_servidor := least(v_tempo_servidor, v_max_ms + 2000);

  v_sem_resposta :=
    p_alternativa_id IS NULL
    AND (
      p_resposta_json IS NULL
      OR (p_resposta_json - 'timeout') = '{}'::JSONB
    );
  v_timeout := v_sem_resposta OR v_tempo_servidor >= v_max_ms + 2000;

  IF v_timeout THEN
    v_correta := false;
  ELSE
    v_correta := public.questao_resposta_correta(
      v_dq.questao_id,
      p_alternativa_id,
      p_resposta_json - 'timeout'
    );
  END IF;

  v_pontos := public.arena_calc_pontos_duelo(
    v_dq.dificuldade,
    least(v_tempo_servidor, v_max_ms),
    v_correta,
    v_dq.tempo_max_seg
  );

  INSERT INTO public.duelo_respostas (
    sala_id,
    profile_id,
    ordem,
    alternativa_id,
    correta,
    tempo_ms,
    pontos
  )
  VALUES (
    p_sala_id,
    v_uid,
    p_ordem,
    p_alternativa_id,
    v_correta,
    least(v_tempo_servidor, v_max_ms),
    v_pontos
  );

  UPDATE public.duelo_participante_estado
  SET
    proxima_ordem = least(9, p_ordem + 1),
    questao_iniciada_em = clock_timestamp() + interval '1600 milliseconds',
    updated_at = clock_timestamp()
  WHERE sala_id = p_sala_id AND profile_id = v_uid;

  IF v_uid = v_sala.desafiante_id THEN
    UPDATE public.duelo_salas
    SET pontos_desafiante = pontos_desafiante + v_pontos
    WHERE id = p_sala_id;
  ELSE
    UPDATE public.duelo_salas
    SET pontos_desafiado = pontos_desafiado + v_pontos
    WHERE id = p_sala_id;
  END IF;

  RETURN jsonb_build_object(
    'correta', v_correta,
    'pontos', v_pontos,
    'tempo_ms', least(v_tempo_servidor, v_max_ms),
    'timeout', v_timeout,
    'explicacao', (
      SELECT explicacao
      FROM public.questoes
      WHERE id = v_dq.questao_id
    ),
    'resposta_correta', public.arena_texto_resposta_correta(v_dq.questao_id)
  );
END;
$$;

REVOKE ALL ON FUNCTION public.criar_duelo(UUID, TEXT, TEXT, UUID) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.responder_duelo(UUID, INTEGER, UUID, INTEGER, JSONB)
  FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.criar_duelo(UUID, TEXT, TEXT, UUID)
  TO authenticated;
GRANT EXECUTE ON FUNCTION public.responder_duelo(UUID, INTEGER, UUID, INTEGER, JSONB)
  TO authenticated;
