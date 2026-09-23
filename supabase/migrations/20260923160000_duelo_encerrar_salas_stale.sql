-- Salas de duelo que ficam `ativo`/`aguardando` (saída sem abandonar,
-- aceite pela metade, cron que nunca rodou) travam o próximo aceite
-- com "Um dos jogadores já está em outro duelo". Antes do EXISTS,
-- encerrar salas desses dois jogadores com mais de 20 minutos.

CREATE OR REPLACE FUNCTION public.duelo_encerrar_salas_stale(
  p_a UUID DEFAULT NULL,
  p_b UUID DEFAULT NULL
)
RETURNS INTEGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public', 'pg_temp'
AS $$
DECLARE
  v_count INTEGER;
BEGIN
  UPDATE public.duelo_salas
  SET
    status = 'cancelado',
    finalizada_em = clock_timestamp(),
    encerramento_motivo = 'expirado_sem_penalidade'
  WHERE status IN ('aguardando', 'ativo')
    AND coalesce(iniciada_em, created_at) < clock_timestamp() - interval '20 minutes'
    AND (
      p_a IS NULL
      OR p_a IN (desafiante_id, desafiado_id)
      OR (p_b IS NOT NULL AND p_b IN (desafiante_id, desafiado_id))
    );
  GET DIAGNOSTICS v_count = ROW_COUNT;
  RETURN v_count;
END;
$$;

REVOKE ALL ON FUNCTION public.duelo_encerrar_salas_stale(UUID, UUID) FROM PUBLIC;

CREATE OR REPLACE FUNCTION public.criar_duelo(
  p_desafiante_id UUID,
  p_trilha_slug TEXT,
  p_dificuldade TEXT DEFAULT NULL,
  p_convite_id UUID DEFAULT NULL
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public', 'pg_temp'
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
  v_excluir_grandes BOOLEAN;
  v_convite public.duelo_convites%ROWTYPE;
  v_aposta INT := 0;
  v_teto INT;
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
      'ja_criado', true,
      'aposta_pa', coalesce(v_convite.aposta_pa, 0)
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

  p_desafiante_id := v_convite.de_id;
  p_trilha_slug := v_convite.trilha_slug;
  p_dificuldade := v_convite.dificuldade;
  v_aposta := greatest(0, coalesce(v_convite.aposta_pa, 0));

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

  IF v_aposta > 0 THEN
    v_teto := public.duelo_aposta_teto_partida(p_desafiante_id, v_uid);
    IF v_aposta > v_teto THEN
      RAISE EXCEPTION 'Aposta inválida. Máximo agora: % PA', v_teto;
    END IF;
  END IF;

  v_excluir_grandes := NOT (
    public.arena_aluno_liberou_enunciado_grande(v_uid)
    AND public.arena_aluno_liberou_enunciado_grande(p_desafiante_id)
  );

  PERFORM pg_advisory_xact_lock(
    hashtextextended(least(v_uid::TEXT, p_desafiante_id::TEXT), 0)
  );
  PERFORM pg_advisory_xact_lock(
    hashtextextended(greatest(v_uid::TEXT, p_desafiante_id::TEXT), 0)
  );

  PERFORM public.duelo_encerrar_salas_stale(p_desafiante_id, v_uid);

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
    v_dificuldade,
    v_excluir_grandes
  );
  IF v_count < 8 THEN
    RAISE EXCEPTION 'Não há perguntas suficientes para este assunto e nível';
  END IF;

  INSERT INTO public.duelo_salas (
    desafiante_id,
    desafiado_id,
    trilha_slug,
    status,
    aposta_pa
  )
  VALUES (p_desafiante_id, v_uid, p_trilha_slug, 'ativo', v_aposta)
  RETURNING id INTO v_sala_id;

  FOR q IN
    SELECT *
    FROM public.arena_questoes_por_trilha(
      p_trilha_slug,
      8,
      v_dificuldade,
      v_excluir_grandes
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
    'desafiado_id', v_uid,
    'aposta_pa', v_aposta
  );
END;
$$;

GRANT EXECUTE ON FUNCTION public.criar_duelo(UUID, TEXT, TEXT, UUID) TO authenticated;
