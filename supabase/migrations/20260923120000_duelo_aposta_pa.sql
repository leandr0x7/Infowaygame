-- Aposta opcional de PA no Duelo 1x1. Teto 100/dia por conta. Transferência no ranking.

ALTER TABLE public.duelo_convites
  ADD COLUMN IF NOT EXISTS aposta_pa INTEGER NOT NULL DEFAULT 0;

ALTER TABLE public.duelo_salas
  ADD COLUMN IF NOT EXISTS aposta_pa INTEGER NOT NULL DEFAULT 0;

ALTER TABLE public.duelo_salas
  ADD COLUMN IF NOT EXISTS aposta_liquidada BOOLEAN NOT NULL DEFAULT false;

ALTER TABLE public.duelo_convites
  DROP CONSTRAINT IF EXISTS duelo_convites_aposta_pa_nao_negativa;
ALTER TABLE public.duelo_convites
  ADD CONSTRAINT duelo_convites_aposta_pa_nao_negativa CHECK (aposta_pa >= 0);

ALTER TABLE public.duelo_salas
  DROP CONSTRAINT IF EXISTS duelo_salas_aposta_pa_nao_negativa;
ALTER TABLE public.duelo_salas
  ADD CONSTRAINT duelo_salas_aposta_pa_nao_negativa CHECK (aposta_pa >= 0);

CREATE OR REPLACE FUNCTION public.duelo_aposta_limite_dia()
RETURNS INTEGER
LANGUAGE sql
IMMUTABLE
AS $$
  SELECT 100;
$$;

CREATE OR REPLACE FUNCTION public.duelo_pa_atual(p_profile_id UUID)
RETURNS INTEGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public', 'pg_temp'
AS $$
DECLARE
  v_row public.arena_ranking;
BEGIN
  BEGIN
    v_row := public.arena_garantir_ranking(p_profile_id);
  EXCEPTION WHEN OTHERS THEN
    RETURN 0;
  END;
  RETURN greatest(0, coalesce(v_row.pontos_temporada, 0));
END;
$$;

CREATE OR REPLACE FUNCTION public.duelo_aposta_usado_hoje(p_profile_id UUID)
RETURNS INTEGER
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path TO 'public', 'pg_temp'
AS $$
  SELECT coalesce(sum(s.aposta_pa), 0)::INT
  FROM public.duelo_salas s
  WHERE s.aposta_pa > 0
    AND p_profile_id IN (s.desafiante_id, s.desafiado_id)
    AND (timezone('America/Sao_Paulo', s.created_at))::date = public.app_hoje()
    AND (
      s.status IN ('aguardando', 'ativo')
      OR coalesce(s.aposta_liquidada, false)
    );
$$;

CREATE OR REPLACE FUNCTION public.duelo_aposta_restante_hoje(p_profile_id UUID)
RETURNS INTEGER
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path TO 'public', 'pg_temp'
AS $$
  SELECT greatest(
    0,
    public.duelo_aposta_limite_dia() - public.duelo_aposta_usado_hoje(p_profile_id)
  );
$$;

CREATE OR REPLACE FUNCTION public.duelo_aposta_teto_partida(p_a UUID, p_b UUID)
RETURNS INTEGER
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path TO 'public', 'pg_temp'
AS $$
  SELECT greatest(0, least(
    public.duelo_aposta_restante_hoje(p_a),
    public.duelo_aposta_restante_hoje(p_b),
    public.duelo_pa_atual(p_a),
    public.duelo_pa_atual(p_b)
  ));
$$;

CREATE OR REPLACE FUNCTION public.obter_duelo_aposta_saldo(
  p_oponente_id UUID DEFAULT NULL
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public', 'pg_temp'
AS $$
DECLARE
  v_uid UUID := auth.uid();
  v_pa INT;
  v_usado INT;
  v_restante INT;
  v_teto INT;
BEGIN
  IF v_uid IS NULL THEN RAISE EXCEPTION 'Não autenticado'; END IF;
  v_pa := public.duelo_pa_atual(v_uid);
  v_usado := public.duelo_aposta_usado_hoje(v_uid);
  v_restante := public.duelo_aposta_restante_hoje(v_uid);
  v_teto := v_restante;
  IF p_oponente_id IS NOT NULL AND p_oponente_id IS DISTINCT FROM v_uid THEN
    v_teto := public.duelo_aposta_teto_partida(v_uid, p_oponente_id);
  END IF;
  RETURN jsonb_build_object(
    'limite', public.duelo_aposta_limite_dia(),
    'usado', v_usado,
    'restante', v_restante,
    'pa', v_pa,
    'teto_partida', v_teto,
    'pa_oponente', CASE
      WHEN p_oponente_id IS NULL THEN NULL
      ELSE public.duelo_pa_atual(p_oponente_id)
    END
  );
END;
$$;

CREATE OR REPLACE FUNCTION public.duelo_liquidar_aposta(
  p_sala_id UUID,
  p_vencedor UUID
)
RETURNS INTEGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public', 'pg_temp'
AS $$
DECLARE
  v_sala public.duelo_salas%ROWTYPE;
  v_perdedor UUID;
  v_pa_perdedor INT;
  v_xfer INT;
BEGIN
  IF p_vencedor IS NULL THEN RETURN 0; END IF;

  SELECT * INTO v_sala
  FROM public.duelo_salas
  WHERE id = p_sala_id
  FOR UPDATE;

  IF NOT FOUND THEN RETURN 0; END IF;
  IF coalesce(v_sala.aposta_pa, 0) <= 0 THEN RETURN 0; END IF;
  IF coalesce(v_sala.aposta_liquidada, false) THEN
    RETURN v_sala.aposta_pa;
  END IF;
  IF p_vencedor NOT IN (v_sala.desafiante_id, v_sala.desafiado_id) THEN
    RETURN 0;
  END IF;

  v_perdedor := CASE
    WHEN p_vencedor = v_sala.desafiante_id THEN v_sala.desafiado_id
    ELSE v_sala.desafiante_id
  END;

  PERFORM public.arena_garantir_ranking(p_vencedor);
  PERFORM public.arena_garantir_ranking(v_perdedor);
  v_pa_perdedor := public.duelo_pa_atual(v_perdedor);
  v_xfer := least(v_sala.aposta_pa, v_pa_perdedor);
  IF v_xfer <= 0 THEN
    UPDATE public.duelo_salas
    SET aposta_liquidada = true
    WHERE id = p_sala_id;
    RETURN 0;
  END IF;

  UPDATE public.arena_ranking ar
  SET pontos_temporada = greatest(0, ar.pontos_temporada - v_xfer)
  FROM public.arena_temporada_ativa() t
  WHERE ar.profile_id = v_perdedor
    AND ar.temporada_id = t.id;

  UPDATE public.arena_ranking ar
  SET pontos_temporada = ar.pontos_temporada + v_xfer
  FROM public.arena_temporada_ativa() t
  WHERE ar.profile_id = p_vencedor
    AND ar.temporada_id = t.id;

  UPDATE public.duelo_salas
  SET aposta_liquidada = true
  WHERE id = p_sala_id;

  RETURN v_xfer;
END;
$$;

DROP FUNCTION IF EXISTS public.registrar_convite_duelo(UUID, UUID, TEXT, TEXT, TEXT, BOOLEAN, INTEGER);

CREATE OR REPLACE FUNCTION public.registrar_convite_duelo(
  p_convite_id UUID,
  p_para_id UUID,
  p_trilha_slug TEXT,
  p_trilha_nome TEXT,
  p_dificuldade TEXT DEFAULT NULL,
  p_revanche BOOLEAN DEFAULT false,
  p_ttl_ms INTEGER DEFAULT 30000,
  p_aposta_pa INTEGER DEFAULT 0
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public', 'pg_temp'
AS $$
DECLARE
  v_uid UUID := auth.uid();
  v_diff TEXT;
  v_aposta INT := greatest(0, coalesce(p_aposta_pa, 0));
  v_teto INT;
BEGIN
  IF v_uid IS NULL THEN RAISE EXCEPTION 'Não autenticado'; END IF;
  IF p_para_id = v_uid THEN RAISE EXCEPTION 'Oponente inválido'; END IF;
  IF NOT public.amizade_aceita_entre(v_uid, p_para_id) THEN
    RAISE EXCEPTION 'Vocês precisam ser amigos para duelar';
  END IF;

  IF p_dificuldade IS NULL OR btrim(p_dificuldade) = '' OR lower(p_dificuldade) = 'aleatorio' THEN
    v_diff := NULL;
  ELSIF p_dificuldade IN ('basico', 'intermediario', 'avancado') THEN
    v_diff := p_dificuldade;
  ELSE
    RAISE EXCEPTION 'Nível inválido';
  END IF;

  IF v_aposta > 0 THEN
    v_teto := public.duelo_aposta_teto_partida(v_uid, p_para_id);
    IF v_aposta > v_teto THEN
      RAISE EXCEPTION 'Aposta inválida. Máximo agora: % PA', v_teto;
    END IF;
  END IF;

  UPDATE public.duelo_convites
  SET status = 'cancelado'
  WHERE de_id = v_uid AND status = 'pendente';

  INSERT INTO public.duelo_convites (
    id, de_id, para_id, trilha_slug, trilha_nome, dificuldade, revanche, status, expira_em, aposta_pa
  ) VALUES (
    p_convite_id,
    v_uid,
    p_para_id,
    p_trilha_slug,
    coalesce(nullif(trim(p_trilha_nome), ''), p_trilha_slug),
    v_diff,
    coalesce(p_revanche, false),
    'pendente',
    now() + make_interval(secs => greatest(coalesce(p_ttl_ms, 30000), 1000) / 1000.0),
    v_aposta
  );

  RETURN jsonb_build_object('ok', true, 'convite_id', p_convite_id, 'aposta_pa', v_aposta);
END;
$$;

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

CREATE OR REPLACE FUNCTION public.finalizar_duelo(p_sala_id UUID)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public', 'pg_temp'
AS $$
DECLARE
  v_uid UUID := auth.uid();
  v_sala public.duelo_salas%ROWTYPE;
  v_meus_pontos INTEGER;
  v_oponente_pontos INTEGER;
  v_acertos INTEGER;
  v_total INTEGER;
  v_total_questoes INTEGER;
  v_vencedor UUID;
  v_ofensiva_contou BOOLEAN := false;
  v_primeira_finalizacao BOOLEAN := false;
  v_clan JSONB;
  v_aposta INT := 0;
  v_aposta_delta INT := 0;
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

  v_aposta := greatest(0, coalesce(v_sala.aposta_pa, 0));

  SELECT count(*) INTO v_total_questoes
  FROM public.duelo_questoes
  WHERE sala_id = p_sala_id;

  SELECT count(*) FILTER (WHERE correta), count(*)
  INTO v_acertos, v_total
  FROM public.duelo_respostas
  WHERE sala_id = p_sala_id AND profile_id = v_uid;

  IF v_uid = v_sala.desafiante_id THEN
    v_meus_pontos := v_sala.pontos_desafiante;
    v_oponente_pontos := v_sala.pontos_desafiado;
  ELSE
    v_meus_pontos := v_sala.pontos_desafiado;
    v_oponente_pontos := v_sala.pontos_desafiante;
  END IF;

  IF v_sala.status = 'cancelado' THEN
    RETURN jsonb_build_object(
      'cancelado', true,
      'aguardando', false,
      'vencedor_id', NULL,
      'empate', true,
      'meus_pontos', v_meus_pontos,
      'oponente_pontos', v_oponente_pontos,
      'acertos', v_acertos,
      'total', coalesce(nullif(v_total, 0), v_total_questoes),
      'sou_vencedor', false,
      'ofensiva_contou', false,
      'aposta_pa', v_aposta,
      'aposta_delta', 0
    );
  END IF;

  IF v_sala.status = 'finalizado' THEN
    SELECT ofensiva_contou INTO v_ofensiva_contou
    FROM public.duelo_finalizacoes_participante
    WHERE sala_id = p_sala_id AND profile_id = v_uid;

    IF v_aposta > 0 AND coalesce(v_sala.aposta_liquidada, false)
       AND v_sala.vencedor_id IS NOT NULL THEN
      v_aposta_delta := CASE
        WHEN v_sala.vencedor_id = v_uid THEN v_aposta
        ELSE -v_aposta
      END;
    END IF;

    RETURN jsonb_build_object(
      'ja_finalizado', true,
      'aguardando', false,
      'vencedor_id', v_sala.vencedor_id,
      'empate', v_sala.vencedor_id IS NULL,
      'meus_pontos', v_meus_pontos,
      'oponente_pontos', v_oponente_pontos,
      'acertos', v_acertos,
      'total', coalesce(nullif(v_total, 0), v_total_questoes),
      'sou_vencedor', v_sala.vencedor_id = v_uid,
      'ofensiva_contou', coalesce(v_ofensiva_contou, false),
      'aposta_pa', v_aposta,
      'aposta_delta', v_aposta_delta
    );
  END IF;

  IF v_sala.status <> 'ativo' THEN
    RAISE EXCEPTION 'Duelo não está ativo';
  END IF;
  IF v_total_questoes = 0 OR v_total < v_total_questoes THEN
    RAISE EXCEPTION 'Responda todas as questões antes de finalizar';
  END IF;

  INSERT INTO public.duelo_finalizacoes_participante (sala_id, profile_id)
  VALUES (p_sala_id, v_uid)
  ON CONFLICT (sala_id, profile_id) DO NOTHING
  RETURNING true INTO v_primeira_finalizacao;

  IF coalesce(v_primeira_finalizacao, false) THEN
    v_ofensiva_contou := public.atualizar_streak(v_uid);
    UPDATE public.duelo_finalizacoes_participante
    SET ofensiva_contou = v_ofensiva_contou
    WHERE sala_id = p_sala_id AND profile_id = v_uid;
  ELSE
    SELECT ofensiva_contou INTO v_ofensiva_contou
    FROM public.duelo_finalizacoes_participante
    WHERE sala_id = p_sala_id AND profile_id = v_uid;
  END IF;

  IF v_uid = v_sala.desafiante_id THEN
    UPDATE public.duelo_salas
    SET desafiante_pronto = true
    WHERE id = p_sala_id;
  ELSE
    UPDATE public.duelo_salas
    SET desafiado_pronto = true
    WHERE id = p_sala_id;
  END IF;

  SELECT * INTO v_sala
  FROM public.duelo_salas
  WHERE id = p_sala_id;

  IF NOT (v_sala.desafiante_pronto AND v_sala.desafiado_pronto) THEN
    RETURN jsonb_build_object(
      'aguardando', true,
      'meus_pontos', v_meus_pontos,
      'oponente_pontos', v_oponente_pontos,
      'acertos', v_acertos,
      'total', v_total_questoes,
      'ofensiva_contou', coalesce(v_ofensiva_contou, false),
      'aposta_pa', v_aposta,
      'aposta_delta', 0
    );
  END IF;

  v_vencedor := CASE
    WHEN v_sala.pontos_desafiante > v_sala.pontos_desafiado
      THEN v_sala.desafiante_id
    WHEN v_sala.pontos_desafiado > v_sala.pontos_desafiante
      THEN v_sala.desafiado_id
    ELSE NULL
  END;

  UPDATE public.duelo_salas
  SET
    status = 'finalizado',
    finalizada_em = clock_timestamp(),
    vencedor_id = v_vencedor
  WHERE id = p_sala_id AND status = 'ativo';

  IF v_vencedor IS NOT NULL AND v_aposta > 0 THEN
    PERFORM public.duelo_liquidar_aposta(p_sala_id, v_vencedor);
    v_aposta_delta := CASE
      WHEN v_vencedor = v_uid THEN v_aposta
      ELSE -v_aposta
    END;
  END IF;

  v_clan := public.clan_registrar_vitoria_duelo(p_sala_id);

  RETURN jsonb_build_object(
    'aguardando', false,
    'vencedor_id', v_vencedor,
    'empate', v_vencedor IS NULL,
    'meus_pontos', v_meus_pontos,
    'oponente_pontos', v_oponente_pontos,
    'acertos', v_acertos,
    'total', v_total_questoes,
    'sou_vencedor', v_vencedor = v_uid,
    'ofensiva_contou', coalesce(v_ofensiva_contou, false),
    'clan_pontos', v_clan,
    'aposta_pa', v_aposta,
    'aposta_delta', v_aposta_delta
  );
END;
$$;

REVOKE ALL ON FUNCTION public.duelo_aposta_limite_dia() FROM PUBLIC;
REVOKE ALL ON FUNCTION public.duelo_pa_atual(UUID) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.duelo_aposta_usado_hoje(UUID) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.duelo_aposta_restante_hoje(UUID) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.duelo_aposta_teto_partida(UUID, UUID) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.obter_duelo_aposta_saldo(UUID) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.duelo_liquidar_aposta(UUID, UUID) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.registrar_convite_duelo(UUID, UUID, TEXT, TEXT, TEXT, BOOLEAN, INTEGER, INTEGER) FROM PUBLIC;

GRANT EXECUTE ON FUNCTION public.duelo_aposta_limite_dia() TO authenticated;
GRANT EXECUTE ON FUNCTION public.duelo_pa_atual(UUID) TO authenticated;
GRANT EXECUTE ON FUNCTION public.duelo_aposta_usado_hoje(UUID) TO authenticated;
GRANT EXECUTE ON FUNCTION public.duelo_aposta_restante_hoje(UUID) TO authenticated;
GRANT EXECUTE ON FUNCTION public.duelo_aposta_teto_partida(UUID, UUID) TO authenticated;
GRANT EXECUTE ON FUNCTION public.obter_duelo_aposta_saldo(UUID) TO authenticated;
GRANT EXECUTE ON FUNCTION public.registrar_convite_duelo(UUID, UUID, TEXT, TEXT, TEXT, BOOLEAN, INTEGER, INTEGER) TO authenticated;
GRANT EXECUTE ON FUNCTION public.criar_duelo(UUID, TEXT, TEXT, UUID) TO authenticated;
GRANT EXECUTE ON FUNCTION public.finalizar_duelo(UUID) TO authenticated;
