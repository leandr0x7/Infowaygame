-- Intervalo de 7 dias entre atividades (apostila) — enforcement server-side.
-- Não afeta Arena/Duelo.

-- ---------------------------------------------------------------------------
-- Helper: verifica se o aluno pode enviar/iniciar uma atividade
-- ---------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.atividade_esta_liberada(
  p_profile_id UUID,
  p_atividade_id UUID
)
RETURNS BOOLEAN
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_ordem INT;
  v_prev_id UUID;
  v_prev_concluida TIMESTAMPTZ;
BEGIN
  -- Já respondeu: sempre liberada para reenvio
  IF EXISTS (
    SELECT 1
    FROM atividade_respostas ar
    WHERE ar.profile_id = p_profile_id
      AND ar.atividade_id = p_atividade_id
  ) THEN
    RETURN true;
  END IF;

  SELECT a.ordem_global
  INTO v_ordem
  FROM atividades a
  WHERE a.id = p_atividade_id
    AND a.ativo = true;

  IF v_ordem IS NULL THEN
    RETURN false;
  END IF;

  -- Atividade imediatamente anterior na sequência global
  SELECT a.id
  INTO v_prev_id
  FROM atividades a
  WHERE a.ativo = true
    AND a.ordem_global < v_ordem
  ORDER BY a.ordem_global DESC
  LIMIT 1;

  -- Primeira da sequência: sempre liberada
  IF v_prev_id IS NULL THEN
    RETURN true;
  END IF;

  SELECT ar.concluida_em
  INTO v_prev_concluida
  FROM atividade_respostas ar
  WHERE ar.profile_id = p_profile_id
    AND ar.atividade_id = v_prev_id;

  IF v_prev_concluida IS NULL THEN
    RETURN false;
  END IF;

  RETURN now() >= (v_prev_concluida + INTERVAL '7 days');
END;
$$;

REVOKE ALL ON FUNCTION public.atividade_esta_liberada(UUID, UUID) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.atividade_esta_liberada(UUID, UUID) TO authenticated;

-- ---------------------------------------------------------------------------
-- Trigger: bloqueia INSERT se a atividade ainda não liberou
-- UPDATE (reeditar respostas) é permitido sem revalidar o intervalo
-- ---------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.trg_atividade_resposta_intervalo()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF TG_OP = 'UPDATE' THEN
    RETURN NEW;
  END IF;

  IF NEW.profile_id IS DISTINCT FROM auth.uid()
     AND NOT public.is_teacher_or_admin() THEN
    RAISE EXCEPTION 'Não autorizado a responder por outro aluno'
      USING ERRCODE = '42501';
  END IF;

  IF NOT public.atividade_esta_liberada(NEW.profile_id, NEW.atividade_id) THEN
    RAISE EXCEPTION
      'Atividade bloqueada: a próxima aula libera 7 dias após concluir a anterior.'
      USING ERRCODE = 'P0001';
  END IF;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS atividade_respostas_intervalo_7d ON public.atividade_respostas;
CREATE TRIGGER atividade_respostas_intervalo_7d
  BEFORE INSERT ON public.atividade_respostas
  FOR EACH ROW
  EXECUTE FUNCTION public.trg_atividade_resposta_intervalo();

-- ---------------------------------------------------------------------------
-- RPC segura para envio (opcional; o upsert direto também passa pelo trigger)
-- ---------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.enviar_atividade_resposta(
  p_atividade_id UUID,
  p_respostas JSONB
)
RETURNS atividade_respostas
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_uid UUID := auth.uid();
  v_row atividade_respostas;
BEGIN
  IF v_uid IS NULL THEN
    RAISE EXCEPTION 'Não autenticado' USING ERRCODE = '42501';
  END IF;

  -- Já respondeu: permite atualizar (não reinicia concluida_em)
  SELECT * INTO v_row
  FROM atividade_respostas
  WHERE profile_id = v_uid
    AND atividade_id = p_atividade_id;

  IF FOUND THEN
    UPDATE atividade_respostas
    SET
      respostas_json = p_respostas
    WHERE id = v_row.id
    RETURNING * INTO v_row;
    RETURN v_row;
  END IF;

  IF NOT public.atividade_esta_liberada(v_uid, p_atividade_id) THEN
    RAISE EXCEPTION
      'Atividade bloqueada: a próxima aula libera 7 dias após concluir a anterior.'
      USING ERRCODE = 'P0001';
  END IF;

  INSERT INTO atividade_respostas (profile_id, atividade_id, respostas_json, concluida_em)
  VALUES (v_uid, p_atividade_id, p_respostas, now())
  RETURNING * INTO v_row;

  RETURN v_row;
END;
$$;

REVOKE ALL ON FUNCTION public.enviar_atividade_resposta(UUID, JSONB) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.enviar_atividade_resposta(UUID, JSONB) TO authenticated;

COMMENT ON FUNCTION public.atividade_esta_liberada(UUID, UUID) IS
  'Atividades: 1ª livre; demais após conclusão da anterior + 7 dias. Isolado da Arena.';

-- Display name da trilha (slug inalterado)
UPDATE trilhas
SET nome = 'Introdução à segurança digital'
WHERE slug = 'seguranca_informacao';

UPDATE modo_computador_assuntos
SET nome = 'Introdução à segurança digital'
WHERE slug = 'seguranca_informacao' OR trilha_slug = 'seguranca_informacao';
