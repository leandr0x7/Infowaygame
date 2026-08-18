-- Referência visual opcional em questoes (nullable). Sem seed de imagens.
-- Arena: devolve imagem_url/legenda; 40s quando houver imagem.

ALTER TABLE public.questoes
  ADD COLUMN IF NOT EXISTS imagem_url text,
  ADD COLUMN IF NOT EXISTS imagem_legenda text;

COMMENT ON COLUMN public.questoes.imagem_url IS
  'URL pública da referência visual (Storage questao-imagens ou path /...). NULL = só texto.';
COMMENT ON COLUMN public.questoes.imagem_legenda IS
  'Legenda opcional da referência visual.';

-- Tempo: 4º arg opcional (imagem). Remove sobrecargas 2/3 args para não ambíguar defaults.
DROP FUNCTION IF EXISTS public.arena_tempo_max_seg(text, text);
DROP FUNCTION IF EXISTS public.arena_tempo_max_seg(text, text, text);

CREATE FUNCTION public.arena_tempo_max_seg(
  p_dificuldade text,
  p_tipo text DEFAULT NULL,
  p_enunciado text DEFAULT NULL,
  p_tem_imagem boolean DEFAULT false
)
RETURNS integer
LANGUAGE sql
IMMUTABLE
AS $$
  SELECT CASE
    WHEN p_tipo = 'ordenacao_blocos' THEN 40
    WHEN p_tem_imagem THEN 40
    WHEN public.arena_enunciado_e_grande(p_enunciado) THEN 40
    WHEN p_tipo = 'multipla_selecao' THEN 32
    WHEN p_dificuldade = 'avancado' THEN 30
    ELSE 25
  END;
$$;

GRANT EXECUTE ON FUNCTION public.arena_tempo_max_seg(text, text, text, boolean) TO authenticated;

DROP FUNCTION IF EXISTS public.arena_questoes(text, integer, boolean);
DROP FUNCTION IF EXISTS public.arena_questoes_por_trilha(text, integer, text);

CREATE FUNCTION public.arena_questoes_por_trilha(
  p_trilha_slug TEXT,
  p_limit INT DEFAULT 8,
  p_dificuldade TEXT DEFAULT NULL
)
RETURNS TABLE (
  id UUID,
  enunciado TEXT,
  tipo questao_tipo,
  explicacao TEXT,
  ilustracao TEXT,
  dificuldade TEXT,
  imagem_url TEXT,
  imagem_legenda TEXT,
  alternativas JSONB
)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT q.id, q.enunciado, q.tipo, q.explicacao, q.ilustracao, q.dificuldade,
    q.imagem_url, q.imagem_legenda,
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
    AND (p_dificuldade IS NULL OR q.dificuldade = p_dificuldade)
    AND q.quiz_id <> ALL (arena_quiz_ids_fora_duelo())
    AND NOT (
      p_trilha_slug = 'ipd'
      AND arena_enunciado_ipd_avancado(q.enunciado)
    )
    AND EXISTS (SELECT 1 FROM alternativas a WHERE a.questao_id = q.id)
  ORDER BY random()
  LIMIT greatest(p_limit, 1);
$$;

CREATE FUNCTION public.arena_questoes(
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
  imagem_url TEXT,
  imagem_legenda TEXT,
  alternativas JSONB
)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT q.id, q.enunciado, q.tipo, q.explicacao, q.ilustracao, q.dificuldade,
    q.imagem_url, q.imagem_legenda,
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
    AND q.quiz_id <> ALL (arena_quiz_ids_fora_duelo())
    AND NOT (
      coalesce(q.trilha_slug, '') = 'ipd'
      AND arena_enunciado_ipd_avancado(q.enunciado)
    )
    AND EXISTS (SELECT 1 FROM alternativas a WHERE a.questao_id = q.id)
  ORDER BY random()
  LIMIT greatest(p_limit, 1);
$$;

GRANT EXECUTE ON FUNCTION public.arena_questoes(text, integer, boolean) TO authenticated;
GRANT EXECUTE ON FUNCTION public.arena_questoes_por_trilha(text, integer, text) TO authenticated;

CREATE OR REPLACE FUNCTION public.iniciar_arena_competitiva()
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  v_uid UUID;
  v_temp arena_temporadas;
  v_ranking arena_ranking;
  v_partida_id UUID;
  v_hoje INT;
  v_q RECORD;
  v_ordem INT := 0;
  v_questoes JSONB := '[]'::jsonb;
  v_tempo INT;
  v_redes_count INT;
BEGIN
  v_uid := auth.uid();
  IF v_uid IS NULL THEN RAISE EXCEPTION 'Não autenticado'; END IF;

  SELECT * INTO v_temp FROM arena_temporada_ativa();
  IF NOT FOUND THEN RAISE EXCEPTION 'Nenhuma temporada ativa'; END IF;

  PERFORM arena_encerrar_partidas_competitivas_stale(v_uid);

  v_hoje := arena_partidas_hoje_count(v_uid);
  IF v_hoje >= 3 THEN
    RAISE EXCEPTION 'Limite diário de 3 rodadas competitivas atingido';
  END IF;

  IF EXISTS (
    SELECT 1 FROM arena_partidas
    WHERE profile_id = v_uid AND finalizada_em IS NULL AND modo = 'competitivo'
  ) THEN
    RAISE EXCEPTION 'Você já tem uma partida em andamento';
  END IF;

  SELECT count(*) INTO v_redes_count
  FROM questoes rq
  WHERE rq.quiz_id = ANY (arena_quiz_ids_redes())
    AND rq.tipo::text = ANY (arena_tipos_questao())
    AND rq.dificuldade IN ('basico', 'intermediario', 'avancado')
    AND EXISTS (SELECT 1 FROM alternativas a WHERE a.questao_id = rq.id);

  IF v_redes_count < 1 THEN
    RAISE EXCEPTION 'Não há perguntas de redes disponíveis para a competição';
  END IF;

  v_ranking := arena_garantir_ranking(v_uid);

  INSERT INTO arena_partidas (profile_id, temporada_id, modo, questoes_total)
  VALUES (v_uid, v_temp.id, 'competitivo', 8)
  RETURNING id INTO v_partida_id;

  FOR v_q IN
    SELECT * FROM arena_questoes(NULL, 7, false)
  LOOP
    v_ordem := v_ordem + 1;
    v_tempo := arena_tempo_max_seg(
      v_q.dificuldade::text,
      v_q.tipo::text,
      v_q.enunciado,
      coalesce(nullif(trim(v_q.imagem_url), ''), '') <> ''
    );

    INSERT INTO arena_questoes_partida (partida_id, questao_id, ordem, dificuldade, tempo_max_seg)
    VALUES (v_partida_id, v_q.id, v_ordem, v_q.dificuldade, v_tempo);

    v_questoes := v_questoes || jsonb_build_array(jsonb_build_object(
      'ordem', v_ordem,
      'id', v_q.id,
      'enunciado', v_q.enunciado,
      'tipo', v_q.tipo,
      'explicacao', v_q.explicacao,
      'ilustracao', v_q.ilustracao,
      'imagem_url', v_q.imagem_url,
      'imagem_legenda', v_q.imagem_legenda,
      'dificuldade', v_q.dificuldade,
      'tempo_max_seg', v_tempo,
      'alternativas', (
        SELECT coalesce(jsonb_agg(jsonb_build_object(
          'id', a.id, 'texto', a.texto, 'ordem', a.ordem
        ) ORDER BY a.ordem), '[]'::jsonb)
        FROM alternativas a WHERE a.questao_id = v_q.id
      )
    ));
  END LOOP;

  IF v_ordem < 7 THEN
    RAISE EXCEPTION 'Não há perguntas suficientes para competir';
  END IF;

  FOR v_q IN
    SELECT
      rq.id,
      rq.enunciado,
      rq.tipo,
      rq.explicacao,
      rq.ilustracao,
      rq.dificuldade,
      rq.imagem_url,
      rq.imagem_legenda
    FROM questoes rq
    WHERE rq.quiz_id = ANY (arena_quiz_ids_redes())
      AND rq.tipo::text = ANY (arena_tipos_questao())
      AND rq.dificuldade IN ('basico', 'intermediario', 'avancado')
      AND EXISTS (SELECT 1 FROM alternativas a WHERE a.questao_id = rq.id)
    ORDER BY random()
    LIMIT 1
  LOOP
    v_ordem := v_ordem + 1;
    v_tempo := arena_tempo_max_seg(
      v_q.dificuldade::text,
      v_q.tipo::text,
      v_q.enunciado,
      coalesce(nullif(trim(v_q.imagem_url), ''), '') <> ''
    );

    INSERT INTO arena_questoes_partida (partida_id, questao_id, ordem, dificuldade, tempo_max_seg)
    VALUES (v_partida_id, v_q.id, v_ordem, v_q.dificuldade, v_tempo);

    v_questoes := v_questoes || jsonb_build_array(jsonb_build_object(
      'ordem', v_ordem,
      'id', v_q.id,
      'enunciado', v_q.enunciado,
      'tipo', v_q.tipo,
      'explicacao', v_q.explicacao,
      'ilustracao', v_q.ilustracao,
      'imagem_url', v_q.imagem_url,
      'imagem_legenda', v_q.imagem_legenda,
      'dificuldade', v_q.dificuldade,
      'tempo_max_seg', v_tempo,
      'alternativas', (
        SELECT coalesce(jsonb_agg(jsonb_build_object(
          'id', a.id, 'texto', a.texto, 'ordem', a.ordem
        ) ORDER BY a.ordem), '[]'::jsonb)
        FROM alternativas a WHERE a.questao_id = v_q.id
      )
    ));
  END LOOP;

  IF v_ordem <> 8 THEN
    RAISE EXCEPTION 'Não foi possível montar a rodada competitiva';
  END IF;

  UPDATE arena_partidas SET questoes_total = v_ordem WHERE id = v_partida_id;

  RETURN jsonb_build_object(
    'partida_id', v_partida_id,
    'temporada_slug', v_temp.slug,
    'questoes', v_questoes
  );
END;
$$;

CREATE OR REPLACE FUNCTION public.criar_duelo(
  p_desafiante_id uuid,
  p_trilha_slug text,
  p_dificuldade text DEFAULT NULL,
  p_convite_id uuid DEFAULT NULL
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  v_uid UUID;
  v_sala_id UUID;
  v_count INT;
  q RECORD;
  v_ordem INT := 0;
  v_questoes JSONB := '[]'::jsonb;
  v_tempo INT;
  v_dificuldade TEXT;
  v_convite duelo_convites%ROWTYPE;
BEGIN
  v_uid := auth.uid();
  IF v_uid IS NULL THEN RAISE EXCEPTION 'Não autenticado'; END IF;

  IF p_desafiante_id = v_uid THEN
    RAISE EXCEPTION 'Oponente inválido';
  END IF;

  IF NOT amizade_aceita_entre(v_uid, p_desafiante_id) THEN
    RAISE EXCEPTION 'Vocês precisam ser amigos para duelar';
  END IF;

  IF NOT EXISTS (SELECT 1 FROM trilhas WHERE slug = p_trilha_slug AND ativo = true) THEN
    RAISE EXCEPTION 'Assunto inválido';
  END IF;

  IF p_convite_id IS NOT NULL THEN
    SELECT * INTO v_convite FROM duelo_convites WHERE id = p_convite_id FOR UPDATE;
    IF FOUND THEN
      IF v_convite.para_id <> v_uid THEN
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
      IF v_convite.status IN ('cancelado', 'recusado', 'expirado') THEN
        RAISE EXCEPTION 'Convite não está mais disponível';
      END IF;
      IF v_convite.expira_em < now() THEN
        UPDATE duelo_convites SET status = 'expirado' WHERE id = p_convite_id;
        RAISE EXCEPTION 'Convite expirado';
      END IF;
      p_desafiante_id := v_convite.de_id;
      p_trilha_slug := v_convite.trilha_slug;
      p_dificuldade := v_convite.dificuldade;
    END IF;
  END IF;

  IF p_dificuldade IS NULL OR btrim(p_dificuldade) = '' OR lower(p_dificuldade) = 'aleatorio' THEN
    v_dificuldade := NULL;
  ELSIF p_dificuldade IN ('basico', 'intermediario', 'avancado') THEN
    v_dificuldade := p_dificuldade;
  ELSE
    RAISE EXCEPTION 'Nível inválido';
  END IF;

  SELECT count(*) INTO v_count
  FROM arena_questoes_por_trilha(p_trilha_slug, 8, v_dificuldade);

  IF v_count < 8 THEN
    IF v_dificuldade IS NULL THEN
      RAISE EXCEPTION 'Não há perguntas suficientes para este assunto';
    ELSE
      RAISE EXCEPTION 'Não há perguntas suficientes neste nível para o assunto escolhido';
    END IF;
  END IF;

  INSERT INTO duelo_salas (desafiante_id, desafiado_id, trilha_slug, status)
  VALUES (p_desafiante_id, v_uid, p_trilha_slug, 'ativo')
  RETURNING id INTO v_sala_id;

  FOR q IN SELECT * FROM arena_questoes_por_trilha(p_trilha_slug, 8, v_dificuldade) LOOP
    v_ordem := v_ordem + 1;
    v_tempo := arena_tempo_max_seg(
      q.dificuldade::text,
      q.tipo::text,
      q.enunciado,
      coalesce(nullif(trim(q.imagem_url), ''), '') <> ''
    );

    INSERT INTO duelo_questoes (sala_id, questao_id, ordem, dificuldade, tempo_max_seg)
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
          'id', a.id, 'texto', a.texto, 'ordem', a.ordem
        ) ORDER BY a.ordem), '[]'::jsonb)
        FROM alternativas a WHERE a.questao_id = q.id
      )
    ));
  END LOOP;

  IF p_convite_id IS NOT NULL THEN
    UPDATE duelo_convites
    SET status = 'aceito', sala_id = v_sala_id
    WHERE id = p_convite_id AND status = 'pendente';
  END IF;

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

CREATE OR REPLACE FUNCTION public.sala_custom_payload(p_sala_id uuid)
RETURNS jsonb
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  v_sala sala_custom%ROWTYPE;
  v_membros JSONB;
  v_questoes JSONB;
  v_uid UUID := auth.uid();
BEGIN
  SELECT * INTO v_sala FROM sala_custom WHERE id = p_sala_id;
  IF NOT FOUND THEN RAISE EXCEPTION 'Sala não encontrada'; END IF;

  SELECT coalesce(jsonb_agg(jsonb_build_object(
    'profile_id', m.profile_id,
    'time', m.time_letra,
    'pronto', m.pronto,
    'pontos', m.pontos,
    'ordem_entrada', m.ordem_entrada,
    'display_name', coalesce(nullif(trim(p.display_name), ''), p.username),
    'username', p.username,
    'avatar_url', p.avatar_url
  ) ORDER BY m.ordem_entrada), '[]'::jsonb)
  INTO v_membros
  FROM sala_custom_membros m
  JOIN profiles p ON p.id = m.profile_id
  WHERE m.sala_id = p_sala_id;

  SELECT coalesce(jsonb_agg(jsonb_build_object(
    'ordem', sq.ordem,
    'id', q.id,
    'enunciado', q.enunciado,
    'tipo', q.tipo,
    'explicacao', q.explicacao,
    'ilustracao', q.ilustracao,
    'imagem_url', q.imagem_url,
    'imagem_legenda', q.imagem_legenda,
    'dificuldade', sq.dificuldade,
    'tempo_max_seg', sq.tempo_max_seg,
    'alternativas', (
      SELECT coalesce(jsonb_agg(jsonb_build_object(
        'id', a.id, 'texto', a.texto, 'ordem', a.ordem
      ) ORDER BY a.ordem), '[]'::jsonb)
      FROM alternativas a WHERE a.questao_id = q.id
    )
  ) ORDER BY sq.ordem), '[]'::jsonb)
  INTO v_questoes
  FROM sala_custom_questoes sq
  JOIN questoes q ON q.id = sq.questao_id
  WHERE sq.sala_id = p_sala_id;

  RETURN jsonb_build_object(
    'sala_id', v_sala.id,
    'codigo', v_sala.codigo,
    'formato', v_sala.formato,
    'capacidade', v_sala.capacidade,
    'trilha_slug', v_sala.trilha_slug,
    'dificuldade', coalesce(v_sala.dificuldade, 'aleatorio'),
    'host_id', v_sala.host_id,
    'status', v_sala.status,
    'vencedor_time', v_sala.vencedor_time,
    'vencedor_profile_id', v_sala.vencedor_profile_id,
    'membros', v_membros,
    'questoes', v_questoes,
    'sou_host', v_sala.host_id = v_uid,
    'meu_time', (
      SELECT m.time_letra FROM sala_custom_membros m
      WHERE m.sala_id = p_sala_id AND m.profile_id = v_uid
    ),
    'minhas_respostas', (
      SELECT coalesce(jsonb_agg(jsonb_build_object(
        'ordem', r.ordem, 'correta', r.correta, 'pontos', r.pontos
      ) ORDER BY r.ordem), '[]'::jsonb)
      FROM sala_custom_respostas r
      WHERE r.sala_id = p_sala_id AND r.profile_id = v_uid
    )
  );
END;
$$;

CREATE OR REPLACE FUNCTION public.iniciar_sala_custom(p_sala_id uuid)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  v_uid UUID;
  v_sala sala_custom%ROWTYPE;
  v_count INT;
  q RECORD;
  v_ordem INT := 0;
  v_tempo INT;
  v_min INT;
BEGIN
  v_uid := auth.uid();
  IF v_uid IS NULL THEN RAISE EXCEPTION 'Não autenticado'; END IF;

  SELECT * INTO v_sala FROM sala_custom WHERE id = p_sala_id FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'Sala não encontrada'; END IF;
  IF v_sala.host_id <> v_uid THEN RAISE EXCEPTION 'Só o anfitrião pode iniciar'; END IF;
  IF v_sala.status <> 'lobby' THEN RAISE EXCEPTION 'Sala não está no lobby'; END IF;

  SELECT count(*) INTO v_count FROM sala_custom_membros WHERE sala_id = p_sala_id;

  IF v_sala.formato = 'ffa' THEN
    v_min := 2;
    IF v_count < v_min THEN
      RAISE EXCEPTION 'Precisa de pelo menos % jogadores para iniciar', v_min;
    END IF;
  ELSE
    IF v_count < v_sala.capacidade THEN
      RAISE EXCEPTION 'Aguarde todos os jogadores (% de %)', v_count, v_sala.capacidade;
    END IF;
  END IF;

  IF EXISTS (SELECT 1 FROM sala_custom_questoes WHERE sala_id = p_sala_id) THEN
    RAISE EXCEPTION 'Partida já iniciada';
  END IF;

  FOR q IN SELECT * FROM arena_questoes_por_trilha(v_sala.trilha_slug, 8, v_sala.dificuldade) LOOP
    v_ordem := v_ordem + 1;
    v_tempo := arena_tempo_max_seg(
      q.dificuldade::text,
      q.tipo::text,
      q.enunciado,
      coalesce(nullif(trim(q.imagem_url), ''), '') <> ''
    );
    INSERT INTO sala_custom_questoes (sala_id, ordem, questao_id, dificuldade, tempo_max_seg)
    VALUES (p_sala_id, v_ordem, q.id, q.dificuldade, v_tempo);
  END LOOP;

  IF v_ordem < 8 THEN
    IF v_sala.dificuldade IS NULL THEN
      RAISE EXCEPTION 'Não há perguntas suficientes para este assunto';
    ELSE
      RAISE EXCEPTION 'Não há perguntas suficientes neste nível para o assunto escolhido';
    END IF;
  END IF;

  UPDATE sala_custom SET status = 'ativo', iniciada_em = now()
  WHERE id = p_sala_id;

  RETURN sala_custom_payload(p_sala_id);
END;
$$;

GRANT EXECUTE ON FUNCTION public.iniciar_arena_competitiva() TO authenticated;
GRANT EXECUTE ON FUNCTION public.criar_duelo(uuid, text, text, uuid) TO authenticated;
GRANT EXECUTE ON FUNCTION public.sala_custom_payload(uuid) TO authenticated;
GRANT EXECUTE ON FUNCTION public.iniciar_sala_custom(uuid) TO authenticated;

-- Storage: prints das questões
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'questao-imagens',
  'questao-imagens',
  true,
  2097152,
  ARRAY['image/png', 'image/jpeg', 'image/webp', 'image/svg+xml']
)
ON CONFLICT (id) DO UPDATE SET
  public = EXCLUDED.public,
  file_size_limit = EXCLUDED.file_size_limit,
  allowed_mime_types = EXCLUDED.allowed_mime_types;

DROP POLICY IF EXISTS "questao_imagens_public_read" ON storage.objects;
CREATE POLICY "questao_imagens_public_read"
  ON storage.objects FOR SELECT
  USING (bucket_id = 'questao-imagens');

DROP POLICY IF EXISTS "questao_imagens_teacher_insert" ON storage.objects;
CREATE POLICY "questao_imagens_teacher_insert"
  ON storage.objects FOR INSERT
  TO authenticated
  WITH CHECK (bucket_id = 'questao-imagens' AND public.is_teacher_or_admin());

DROP POLICY IF EXISTS "questao_imagens_teacher_update" ON storage.objects;
CREATE POLICY "questao_imagens_teacher_update"
  ON storage.objects FOR UPDATE
  TO authenticated
  USING (bucket_id = 'questao-imagens' AND public.is_teacher_or_admin())
  WITH CHECK (bucket_id = 'questao-imagens' AND public.is_teacher_or_admin());

DROP POLICY IF EXISTS "questao_imagens_teacher_delete" ON storage.objects;
CREATE POLICY "questao_imagens_teacher_delete"
  ON storage.objects FOR DELETE
  TO authenticated
  USING (bucket_id = 'questao-imagens' AND public.is_teacher_or_admin());
