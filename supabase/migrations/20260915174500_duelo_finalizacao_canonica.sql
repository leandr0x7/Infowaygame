-- Versão canônica: cancelamento, barreira 8/8, streak e clã idempotentes.

CREATE TABLE IF NOT EXISTS public.duelo_finalizacoes_participante (
  sala_id UUID NOT NULL REFERENCES public.duelo_salas(id) ON DELETE CASCADE,
  profile_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  finalizada_em TIMESTAMPTZ NOT NULL DEFAULT now(),
  ofensiva_contou BOOLEAN NOT NULL DEFAULT false,
  PRIMARY KEY (sala_id, profile_id)
);

ALTER TABLE public.duelo_finalizacoes_participante ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.duelo_finalizacoes_participante
  FROM PUBLIC, anon, authenticated;

CREATE OR REPLACE FUNCTION public.finalizar_duelo(p_sala_id UUID)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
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
      'ofensiva_contou', false
    );
  END IF;

  IF v_sala.status = 'finalizado' THEN
    SELECT ofensiva_contou INTO v_ofensiva_contou
    FROM public.duelo_finalizacoes_participante
    WHERE sala_id = p_sala_id AND profile_id = v_uid;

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
      'ofensiva_contou', coalesce(v_ofensiva_contou, false)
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
      'ofensiva_contou', coalesce(v_ofensiva_contou, false)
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
    'clan_pontos', v_clan
  );
END;
$$;

REVOKE ALL ON FUNCTION public.finalizar_duelo(UUID) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.finalizar_duelo(UUID) TO authenticated;
