-- Se o aluno demorou 7 dias ou mais para enviar uma aula já disponível,
-- a próxima libera na hora (não acumula o cooldown de 3 dias).
-- Isolado da Arena / Duelo.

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
  v_turma uuid;
  v_aluno_desde timestamptz;
  v_target_ordem int;
  v_prev_concluida timestamptz;
  v_prev_atraso boolean := false;
  v_this_disp timestamptz;
  v_is_first boolean := true;
  r record;
BEGIN
  IF EXISTS (
    SELECT 1 FROM atividade_respostas ar
    WHERE ar.profile_id = p_profile_id AND ar.atividade_id = p_atividade_id
  ) THEN
    RETURN true;
  END IF;

  SELECT turma_id, created_at INTO v_turma, v_aluno_desde
  FROM profiles
  WHERE id = p_profile_id;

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

  SELECT a.ordem_global INTO v_target_ordem
  FROM atividades a
  WHERE a.id = p_atividade_id AND a.ativo = true;

  IF v_target_ordem IS NULL THEN
    RETURN false;
  END IF;

  FOR r IN
    SELECT a.id, a.ordem_global, ar.concluida_em
    FROM atividades a
    LEFT JOIN atividade_respostas ar
      ON ar.atividade_id = a.id AND ar.profile_id = p_profile_id
    WHERE a.ativo = true
      AND a.ordem_global IS NOT NULL
      AND a.ordem_global <= v_target_ordem
    ORDER BY a.ordem_global ASC, a.id ASC
  LOOP
    IF v_is_first THEN
      v_this_disp := COALESCE(v_aluno_desde, r.concluida_em, now());
    ELSIF v_prev_concluida IS NULL THEN
      RETURN false;
    ELSIF v_prev_atraso THEN
      v_this_disp := v_prev_concluida;
    ELSE
      v_this_disp := v_prev_concluida + INTERVAL '3 days';
    END IF;

    IF r.id = p_atividade_id THEN
      RETURN now() >= v_this_disp;
    END IF;

    IF r.concluida_em IS NULL THEN
      RETURN false;
    END IF;

    v_prev_atraso := r.concluida_em >= (v_this_disp + INTERVAL '7 days');
    v_prev_concluida := r.concluida_em;
    v_is_first := false;
  END LOOP;

  RETURN false;
END;
$function$;

COMMENT ON FUNCTION public.atividade_esta_liberada(uuid, uuid) IS
  'Atividades: 1ª livre; demais após anterior + 3 dias. Se a anterior levou 7+ dias desde que estava disponível, a próxima libera na hora. Isolado da Arena.';
