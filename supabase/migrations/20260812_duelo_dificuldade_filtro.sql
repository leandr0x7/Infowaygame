-- Duelo (desafiar amigo): filtrar questões por dificuldade escolhida.
-- DROP das assinaturas antigas evita overload antigo (2 args) continuar ativo.

DROP FUNCTION IF EXISTS public.arena_questoes_por_trilha(text, integer);
DROP FUNCTION IF EXISTS public.criar_duelo(uuid, text);

CREATE OR REPLACE FUNCTION public.arena_questoes_por_trilha(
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
    AND (p_dificuldade IS NULL OR q.dificuldade = p_dificuldade)
    AND q.quiz_id <> ALL (arena_quiz_ids_redes())
    AND EXISTS (SELECT 1 FROM alternativas a WHERE a.questao_id = q.id)
  ORDER BY random()
  LIMIT greatest(p_limit, 1);
$$;

CREATE OR REPLACE FUNCTION public.criar_duelo(
  p_desafiante_id uuid,
  p_trilha_slug text,
  p_dificuldade text DEFAULT NULL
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

  IF p_dificuldade IS NULL OR btrim(p_dificuldade) = '' THEN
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
    v_tempo := arena_tempo_max_seg(q.dificuldade::text, q.tipo::text);

    INSERT INTO duelo_questoes (sala_id, questao_id, ordem, dificuldade, tempo_max_seg)
    VALUES (v_sala_id, q.id, v_ordem, q.dificuldade, v_tempo);

    v_questoes := v_questoes || jsonb_build_array(jsonb_build_object(
      'ordem', v_ordem,
      'id', q.id,
      'enunciado', q.enunciado,
      'tipo', q.tipo,
      'explicacao', q.explicacao,
      'ilustracao', q.ilustracao,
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
