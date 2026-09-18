-- Atividades (apostila): cooldown 7 → 3 dias entre aulas.
-- Não altera Arena/Duelo nem métricas de 7 dias do painel.

CREATE OR REPLACE FUNCTION public.atividade_esta_liberada(
  p_profile_id uuid,
  p_atividade_id uuid
)
RETURNS boolean
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
DECLARE
  v_ordem INT;
  v_prev_id UUID;
  v_prev_concluida TIMESTAMPTZ;
  v_turma UUID;
BEGIN
  IF EXISTS (
    SELECT 1 FROM atividade_respostas ar
    WHERE ar.profile_id = p_profile_id AND ar.atividade_id = p_atividade_id
  ) THEN
    RETURN true;
  END IF;

  SELECT turma_id INTO v_turma FROM profiles WHERE id = p_profile_id;

  IF EXISTS (
    SELECT 1 FROM atividade_liberacoes al
    WHERE al.atividade_id = p_atividade_id
      AND (
        al.profile_id = p_profile_id
        OR (al.turma_id IS NOT NULL AND al.turma_id = v_turma)
      )
  ) THEN
    RETURN true;
  END IF;

  SELECT a.ordem_global INTO v_ordem
  FROM atividades a
  WHERE a.id = p_atividade_id AND a.ativo = true;

  IF v_ordem IS NULL THEN
    RETURN false;
  END IF;

  SELECT a.id INTO v_prev_id
  FROM atividades a
  WHERE a.ativo = true AND a.ordem_global < v_ordem
  ORDER BY a.ordem_global DESC
  LIMIT 1;

  IF v_prev_id IS NULL THEN
    RETURN true;
  END IF;

  SELECT ar.concluida_em INTO v_prev_concluida
  FROM atividade_respostas ar
  WHERE ar.profile_id = p_profile_id AND ar.atividade_id = v_prev_id;

  IF v_prev_concluida IS NULL THEN
    RETURN false;
  END IF;

  RETURN now() >= (v_prev_concluida + INTERVAL '3 days');
END;
$function$;

CREATE OR REPLACE FUNCTION public.enviar_atividade_resposta(
  p_atividade_id uuid,
  p_respostas jsonb
)
RETURNS atividade_respostas
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
DECLARE
  v_uid UUID := auth.uid();
  v_row atividade_respostas;
BEGIN
  IF v_uid IS NULL THEN
    RAISE EXCEPTION 'Não autenticado' USING ERRCODE = '42501';
  END IF;

  SELECT * INTO v_row
  FROM atividade_respostas
  WHERE profile_id = v_uid
    AND atividade_id = p_atividade_id;

  IF FOUND THEN
    UPDATE atividade_respostas
    SET respostas_json = p_respostas
    WHERE id = v_row.id
    RETURNING * INTO v_row;
    RETURN v_row;
  END IF;

  IF NOT public.atividade_esta_liberada(v_uid, p_atividade_id) THEN
    RAISE EXCEPTION
      'Atividade bloqueada: a próxima aula libera 3 dias após concluir a anterior.'
      USING ERRCODE = 'P0001';
  END IF;

  INSERT INTO atividade_respostas (profile_id, atividade_id, respostas_json, concluida_em)
  VALUES (v_uid, p_atividade_id, p_respostas, now())
  RETURNING * INTO v_row;

  RETURN v_row;
END;
$function$;

CREATE OR REPLACE FUNCTION public.trg_atividade_resposta_intervalo()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
BEGIN
  IF TG_OP = 'UPDATE' THEN
    RETURN NEW;
  END IF;

  IF NEW.profile_id IS DISTINCT FROM auth.uid()
     AND NOT public.is_teacher_or_admin()
     AND NOT public.is_painel_dev() THEN
    RAISE EXCEPTION 'Não autorizado a responder por outro aluno';
  END IF;

  IF NOT public.atividade_esta_liberada(NEW.profile_id, NEW.atividade_id)
     AND NOT public.is_painel_dev() THEN
    RAISE EXCEPTION 'Atividade ainda não liberada (aguarde o intervalo de 3 dias)';
  END IF;

  RETURN NEW;
END;
$function$;

COMMENT ON FUNCTION public.atividade_esta_liberada(uuid, uuid) IS
  'Atividades: 1ª livre; demais após conclusão da anterior + 3 dias. Isolado da Arena.';
