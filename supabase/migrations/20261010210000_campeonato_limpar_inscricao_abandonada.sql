-- Campeonato: inscrição abandonada (vazia ou >6h sem começar) deixa de contar no limite de 3.
-- Lista abertos do organizador para a UI cancelar/reabrir.

CREATE OR REPLACE FUNCTION public.campeonato_limpar_inscricao_abandonada(p_uid UUID)
RETURNS INT
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  n INT;
BEGIN
  IF p_uid IS NULL THEN RETURN 0; END IF;
  UPDATE campeonato c
  SET status = 'cancelado'
  WHERE c.professor_id = p_uid
    AND c.status = 'inscricao'
    AND coalesce(c.rodada, 0) = 0
    AND (
      c.created_at < now() - interval '6 hours'
      OR NOT EXISTS (
        SELECT 1 FROM campeonato_inscritos i WHERE i.campeonato_id = c.id
      )
    );
  GET DIAGNOSTICS n = ROW_COUNT;
  RETURN n;
END;
$$;

CREATE OR REPLACE FUNCTION public.criar_campeonato(
  p_titulo text,
  p_trilhas text[],
  p_dificuldade text,
  p_tamanho integer,
  p_formato text,
  p_questoes integer,
  p_tempo_seg integer DEFAULT NULL::integer
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  v_uid UUID := auth.uid();
  v_id UUID;
  v_codigo TEXT;
  v_chars TEXT := 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  v_dif TEXT;
BEGIN
  IF v_uid IS NULL THEN RAISE EXCEPTION 'Não autenticado'; END IF;

  PERFORM public.campeonato_limpar_inscricao_abandonada(v_uid);

  IF (SELECT count(*) FROM campeonato WHERE professor_id = v_uid AND status IN ('inscricao', 'andamento')) >= 3 THEN
    RAISE EXCEPTION 'Você já tem 3 campeonatos abertos — encerre um antes de criar outro';
  END IF;
  IF p_trilhas IS NULL OR cardinality(p_trilhas) = 0 THEN RAISE EXCEPTION 'Escolha ao menos uma matéria'; END IF;
  IF EXISTS (SELECT 1 FROM unnest(p_trilhas) s WHERE NOT EXISTS (SELECT 1 FROM trilhas t WHERE t.slug = s AND (t.ativo OR t.slug = 'informatica_avancada'))) THEN
    RAISE EXCEPTION 'Matéria inválida';
  END IF;
  IF p_dificuldade IS NULL OR p_dificuldade IN ('', 'aleatorio') THEN v_dif := NULL;
  ELSIF p_dificuldade IN ('basico', 'intermediario', 'avancado') THEN v_dif := p_dificuldade;
  ELSE RAISE EXCEPTION 'Nível inválido'; END IF;

  LOOP
    v_codigo := 'C';
    FOR i IN 1..5 LOOP
      v_codigo := v_codigo || substr(v_chars, 1 + floor(random() * length(v_chars))::int, 1);
    END LOOP;
    EXIT WHEN NOT EXISTS (SELECT 1 FROM campeonato WHERE codigo = v_codigo)
          AND NOT EXISTS (SELECT 1 FROM dinamica WHERE codigo = v_codigo);
  END LOOP;

  INSERT INTO campeonato (codigo, professor_id, titulo, trilhas, dificuldade, tamanho_equipe, formato, questoes_por_confronto, tempo_seg)
  VALUES (v_codigo, v_uid, nullif(trim(p_titulo), ''), p_trilhas, v_dif, p_tamanho, p_formato, p_questoes, p_tempo_seg)
  RETURNING id INTO v_id;
  RETURN campeonato_payload(v_id);
END;
$$;

CREATE OR REPLACE FUNCTION public.listar_meus_campeonatos_abertos()
RETURNS jsonb
LANGUAGE plpgsql
STABLE SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  v_uid UUID := auth.uid();
BEGIN
  IF v_uid IS NULL THEN RAISE EXCEPTION 'Não autenticado'; END IF;
  PERFORM public.campeonato_limpar_inscricao_abandonada(v_uid);
  RETURN coalesce((
    SELECT jsonb_agg(jsonb_build_object(
      'id', c.id,
      'codigo', c.codigo,
      'titulo', c.titulo,
      'status', c.status,
      'created_at', c.created_at,
      'inscritos', (SELECT count(*)::int FROM campeonato_inscritos i WHERE i.campeonato_id = c.id)
    ) ORDER BY c.created_at DESC)
    FROM campeonato c
    WHERE c.professor_id = v_uid
      AND c.status IN ('inscricao', 'andamento')
  ), '[]'::jsonb);
END;
$$;

GRANT EXECUTE ON FUNCTION public.campeonato_limpar_inscricao_abandonada(UUID) TO authenticated;
GRANT EXECUTE ON FUNCTION public.criar_campeonato(TEXT, TEXT[], TEXT, INT, TEXT, INT, INT) TO authenticated;
GRANT EXECUTE ON FUNCTION public.listar_meus_campeonatos_abertos() TO authenticated;
