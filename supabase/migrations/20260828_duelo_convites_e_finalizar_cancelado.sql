-- Auditoria 100 usuários: finalizar_duelo trata cancelado; convites persistidos; criar_duelo idempotente.

-- ── Convites de duelo (fonte de verdade além do Realtime) ───────────────────
CREATE TABLE IF NOT EXISTS public.duelo_convites (
  id UUID PRIMARY KEY,
  de_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  para_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  trilha_slug TEXT NOT NULL,
  trilha_nome TEXT,
  dificuldade TEXT,
  revanche BOOLEAN NOT NULL DEFAULT false,
  status TEXT NOT NULL DEFAULT 'pendente'
    CHECK (status IN ('pendente', 'aceito', 'recusado', 'cancelado', 'expirado')),
  sala_id UUID REFERENCES public.duelo_salas(id) ON DELETE SET NULL,
  expira_em TIMESTAMPTZ NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_duelo_convites_para_pendente
  ON public.duelo_convites (para_id, status)
  WHERE status = 'pendente';

CREATE INDEX IF NOT EXISTS idx_duelo_convites_de_pendente
  ON public.duelo_convites (de_id, status)
  WHERE status = 'pendente';

ALTER TABLE public.duelo_convites ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS duelo_convites_select_own ON public.duelo_convites;
CREATE POLICY duelo_convites_select_own ON public.duelo_convites
  FOR SELECT TO authenticated
  USING (auth.uid() IN (de_id, para_id));

CREATE OR REPLACE FUNCTION public.registrar_convite_duelo(
  p_convite_id UUID,
  p_para_id UUID,
  p_trilha_slug TEXT,
  p_trilha_nome TEXT,
  p_dificuldade TEXT DEFAULT NULL,
  p_revanche BOOLEAN DEFAULT false,
  p_ttl_ms INT DEFAULT 30000
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_uid UUID := auth.uid();
  v_diff TEXT;
BEGIN
  IF v_uid IS NULL THEN RAISE EXCEPTION 'Não autenticado'; END IF;
  IF p_para_id = v_uid THEN RAISE EXCEPTION 'Oponente inválido'; END IF;
  IF NOT amizade_aceita_entre(v_uid, p_para_id) THEN
    RAISE EXCEPTION 'Vocês precisam ser amigos para duelar';
  END IF;

  IF p_dificuldade IS NULL OR btrim(p_dificuldade) = '' OR lower(p_dificuldade) = 'aleatorio' THEN
    v_diff := NULL;
  ELSIF p_dificuldade IN ('basico', 'intermediario', 'avancado') THEN
    v_diff := p_dificuldade;
  ELSE
    RAISE EXCEPTION 'Nível inválido';
  END IF;

  -- Cancela pendentes anteriores do mesmo desafiante
  UPDATE duelo_convites
  SET status = 'cancelado'
  WHERE de_id = v_uid AND status = 'pendente';

  INSERT INTO duelo_convites (
    id, de_id, para_id, trilha_slug, trilha_nome, dificuldade, revanche, status, expira_em
  ) VALUES (
    p_convite_id,
    v_uid,
    p_para_id,
    p_trilha_slug,
    coalesce(nullif(trim(p_trilha_nome), ''), p_trilha_slug),
    v_diff,
    coalesce(p_revanche, false),
    'pendente',
    now() + make_interval(secs => greatest(coalesce(p_ttl_ms, 30000), 1000) / 1000.0)
  );

  RETURN jsonb_build_object('ok', true, 'convite_id', p_convite_id);
END;
$$;

CREATE OR REPLACE FUNCTION public.cancelar_convite_duelo(p_convite_id UUID)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_uid UUID := auth.uid();
BEGIN
  IF v_uid IS NULL THEN RAISE EXCEPTION 'Não autenticado'; END IF;

  UPDATE duelo_convites
  SET status = 'cancelado'
  WHERE id = p_convite_id
    AND de_id = v_uid
    AND status = 'pendente';

  RETURN jsonb_build_object('ok', true);
END;
$$;

CREATE OR REPLACE FUNCTION public.recusar_convite_duelo(p_convite_id UUID)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_uid UUID := auth.uid();
BEGIN
  IF v_uid IS NULL THEN RAISE EXCEPTION 'Não autenticado'; END IF;

  UPDATE duelo_convites
  SET status = 'recusado'
  WHERE id = p_convite_id
    AND para_id = v_uid
    AND status = 'pendente';

  RETURN jsonb_build_object('ok', true);
END;
$$;

-- finalizar_duelo: se cancelado, libera quem espera
CREATE OR REPLACE FUNCTION public.finalizar_duelo(p_sala_id UUID)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_uid UUID;
  v_sala duelo_salas%ROWTYPE;
  v_meus_pontos INT;
  v_oponente_pontos INT;
  v_acertos INT;
  v_total INT;
  v_total_questoes INT;
  v_vencedor UUID;
  v_ofensiva_contou BOOLEAN := false;
BEGIN
  v_uid := auth.uid();
  IF v_uid IS NULL THEN RAISE EXCEPTION 'Não autenticado'; END IF;

  SELECT * INTO v_sala FROM duelo_salas
  WHERE id = p_sala_id FOR UPDATE;

  IF NOT FOUND THEN RAISE EXCEPTION 'Duelo não encontrado'; END IF;
  IF v_uid NOT IN (v_sala.desafiante_id, v_sala.desafiado_id) THEN
    RAISE EXCEPTION 'Acesso negado';
  END IF;

  SELECT count(*) INTO v_total_questoes FROM duelo_questoes WHERE sala_id = p_sala_id;

  SELECT count(*) FILTER (WHERE correta), count(*)
  INTO v_acertos, v_total
  FROM duelo_respostas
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
      'vencedor_id', null,
      'empate', true,
      'meus_pontos', v_meus_pontos,
      'oponente_pontos', v_oponente_pontos,
      'acertos', v_acertos,
      'total', coalesce(nullif(v_total, 0), v_total_questoes),
      'sou_vencedor', false,
      'ofensiva_contou', false
    );
  END IF;

  IF v_sala.status = 'finalizado' THEN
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
      'ofensiva_contou', false
    );
  END IF;

  v_ofensiva_contou := atualizar_streak(v_uid);

  IF v_uid = v_sala.desafiante_id THEN
    UPDATE duelo_salas SET desafiante_pronto = true WHERE id = p_sala_id;
  ELSE
    UPDATE duelo_salas SET desafiado_pronto = true WHERE id = p_sala_id;
  END IF;

  SELECT * INTO v_sala FROM duelo_salas WHERE id = p_sala_id;

  IF NOT (v_sala.desafiante_pronto AND v_sala.desafiado_pronto) THEN
    RETURN jsonb_build_object(
      'aguardando', true,
      'meus_pontos', v_meus_pontos,
      'oponente_pontos', v_oponente_pontos,
      'acertos', v_acertos,
      'total', coalesce(nullif(v_total, 0), v_total_questoes),
      'ofensiva_contou', v_ofensiva_contou
    );
  END IF;

  v_vencedor := CASE
    WHEN v_sala.pontos_desafiante > v_sala.pontos_desafiado THEN v_sala.desafiante_id
    WHEN v_sala.pontos_desafiado > v_sala.pontos_desafiante THEN v_sala.desafiado_id
    ELSE NULL
  END;

  UPDATE duelo_salas SET
    status = 'finalizado',
    finalizada_em = now(),
    vencedor_id = v_vencedor
  WHERE id = p_sala_id;

  RETURN jsonb_build_object(
    'aguardando', false,
    'vencedor_id', v_vencedor,
    'empate', v_vencedor IS NULL,
    'meus_pontos', v_meus_pontos,
    'oponente_pontos', v_oponente_pontos,
    'acertos', v_acertos,
    'total', coalesce(nullif(v_total, 0), v_total_questoes),
    'sou_vencedor', v_vencedor = v_uid,
    'ofensiva_contou', v_ofensiva_contou
  );
END;
$$;

-- criar_duelo: aceita p_convite_id (idempotente)
DROP FUNCTION IF EXISTS public.criar_duelo(uuid, text, text);
DROP FUNCTION IF EXISTS public.criar_duelo(uuid, text);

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

  -- Idempotência: convite já aceito → devolve sala existente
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
      -- Usa dados do convite se o payload local divergir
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

GRANT EXECUTE ON FUNCTION public.registrar_convite_duelo(UUID, UUID, TEXT, TEXT, TEXT, BOOLEAN, INT) TO authenticated;
GRANT EXECUTE ON FUNCTION public.cancelar_convite_duelo(UUID) TO authenticated;
GRANT EXECUTE ON FUNCTION public.recusar_convite_duelo(UUID) TO authenticated;
GRANT EXECUTE ON FUNCTION public.finalizar_duelo(UUID) TO authenticated;
GRANT EXECUTE ON FUNCTION public.criar_duelo(UUID, TEXT, TEXT, UUID) TO authenticated;
