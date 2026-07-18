-- Trocar de time no lobby da sala personalizada (clique Time A / Time B)

CREATE OR REPLACE FUNCTION public.trocar_time_sala_custom(
  p_sala_id UUID,
  p_time TEXT
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_uid UUID;
  v_sala sala_custom%ROWTYPE;
  v_membro sala_custom_membros%ROWTYPE;
  v_por_time INT;
  v_count_destino INT;
  v_time TEXT;
BEGIN
  v_uid := auth.uid();
  IF v_uid IS NULL THEN RAISE EXCEPTION 'Não autenticado'; END IF;

  v_time := upper(trim(p_time));
  IF v_time NOT IN ('A', 'B') THEN
    RAISE EXCEPTION 'Time inválido';
  END IF;

  SELECT * INTO v_sala FROM sala_custom WHERE id = p_sala_id FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'Sala não encontrada'; END IF;
  IF v_sala.status <> 'lobby' THEN
    RAISE EXCEPTION 'Só é possível trocar de time no lobby';
  END IF;

  SELECT * INTO v_membro FROM sala_custom_membros
  WHERE sala_id = p_sala_id AND profile_id = v_uid
  FOR UPDATE;

  IF NOT FOUND THEN RAISE EXCEPTION 'Você não está nesta sala'; END IF;

  IF v_membro.time_letra = v_time THEN
    RETURN sala_custom_payload(p_sala_id);
  END IF;

  v_por_time := v_sala.capacidade / 2;

  SELECT count(*) INTO v_count_destino
  FROM sala_custom_membros
  WHERE sala_id = p_sala_id AND time_letra = v_time;

  IF v_count_destino >= v_por_time THEN
    RAISE EXCEPTION 'Time % está cheio', v_time;
  END IF;

  UPDATE sala_custom_membros
  SET time_letra = v_time
  WHERE sala_id = p_sala_id AND profile_id = v_uid;

  RETURN sala_custom_payload(p_sala_id);
END;
$$;

GRANT EXECUTE ON FUNCTION public.trocar_time_sala_custom(UUID, TEXT) TO authenticated;
