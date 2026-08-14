-- Nível da sala personalizada (basico|intermediario|avancado|NULL=aleatório)
ALTER TABLE public.sala_custom
  ADD COLUMN IF NOT EXISTS dificuldade text;

ALTER TABLE public.sala_custom
  DROP CONSTRAINT IF EXISTS sala_custom_dificuldade_check;

ALTER TABLE public.sala_custom
  ADD CONSTRAINT sala_custom_dificuldade_check
  CHECK (
    dificuldade IS NULL
    OR dificuldade IN ('basico', 'intermediario', 'avancado')
  );

CREATE OR REPLACE FUNCTION public.sala_custom_payload(p_sala_id UUID)
RETURNS JSONB
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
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

DROP FUNCTION IF EXISTS public.criar_sala_custom(text, text, text);

CREATE OR REPLACE FUNCTION public.criar_sala_custom(
  p_formato text,
  p_trilha_slug text,
  p_senha text,
  p_dificuldade text DEFAULT NULL
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public', 'extensions'
AS $$
DECLARE
  v_uid UUID;
  v_sala_id UUID;
  v_codigo TEXT;
  v_cap INT;
  v_senha TEXT;
  v_dificuldade TEXT;
BEGIN
  v_uid := auth.uid();
  IF v_uid IS NULL THEN RAISE EXCEPTION 'Não autenticado'; END IF;

  IF p_formato NOT IN ('1x1', '2x2', '3x3', 'ffa') THEN
    RAISE EXCEPTION 'Formato inválido';
  END IF;

  v_senha := trim(p_senha);
  IF length(v_senha) < 4 THEN
    RAISE EXCEPTION 'Senha deve ter pelo menos 4 caracteres';
  END IF;

  IF NOT EXISTS (SELECT 1 FROM trilhas WHERE slug = p_trilha_slug AND ativo = true) THEN
    RAISE EXCEPTION 'Assunto inválido';
  END IF;

  IF p_trilha_slug = 'informatica_avancada' THEN
    RAISE EXCEPTION 'Informática Avançada não está disponível em salas personalizadas';
  END IF;

  IF p_dificuldade IS NULL OR btrim(p_dificuldade) = '' OR lower(p_dificuldade) = 'aleatorio' THEN
    v_dificuldade := NULL;
  ELSIF p_dificuldade IN ('basico', 'intermediario', 'avancado') THEN
    v_dificuldade := p_dificuldade;
  ELSE
    RAISE EXCEPTION 'Nível inválido';
  END IF;

  v_cap := sala_custom_capacidade(p_formato);
  v_codigo := sala_custom_gerar_codigo();

  INSERT INTO sala_custom (codigo, senha_hash, formato, capacidade, trilha_slug, dificuldade, host_id, status)
  VALUES (
    v_codigo,
    extensions.crypt(v_senha, extensions.gen_salt('bf')),
    p_formato,
    v_cap,
    p_trilha_slug,
    v_dificuldade,
    v_uid,
    'lobby'
  )
  RETURNING id INTO v_sala_id;

  INSERT INTO sala_custom_membros (sala_id, profile_id, time_letra, ordem_entrada)
  VALUES (v_sala_id, v_uid, 'A', 1);

  RETURN sala_custom_payload(v_sala_id) || jsonb_build_object('senha', v_senha);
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
    v_tempo := arena_tempo_max_seg(q.dificuldade::text, q.tipo::text);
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

GRANT EXECUTE ON FUNCTION public.criar_sala_custom(text, text, text, text) TO authenticated;
GRANT EXECUTE ON FUNCTION public.iniciar_sala_custom(uuid) TO authenticated;
GRANT EXECUTE ON FUNCTION public.sala_custom_payload(uuid) TO authenticated;
