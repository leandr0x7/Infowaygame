-- Remover amizade aceita (qualquer lado) ou cancelar pedido pendente enviado.

CREATE OR REPLACE FUNCTION public.remover_amizade(p_amigo_id UUID)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_uid UUID := auth.uid();
  v_deleted INT;
BEGIN
  IF v_uid IS NULL THEN
    RETURN jsonb_build_object('success', false, 'error', 'Não autenticado');
  END IF;

  IF p_amigo_id IS NULL OR p_amigo_id = v_uid THEN
    RETURN jsonb_build_object('success', false, 'error', 'Amigo inválido');
  END IF;

  DELETE FROM amizades a
  WHERE (
    a.status = 'aceito'
    AND (
      (a.usuario_envio_id = v_uid AND a.usuario_recebe_id = p_amigo_id)
      OR (a.usuario_envio_id = p_amigo_id AND a.usuario_recebe_id = v_uid)
    )
  )
  OR (
    a.status = 'pendente'
    AND a.usuario_envio_id = v_uid
    AND a.usuario_recebe_id = p_amigo_id
  );

  GET DIAGNOSTICS v_deleted = ROW_COUNT;

  IF v_deleted = 0 THEN
    RETURN jsonb_build_object('success', false, 'error', 'Amizade não encontrada');
  END IF;

  RETURN jsonb_build_object('success', true);
END;
$$;

GRANT EXECUTE ON FUNCTION public.remover_amizade(UUID) TO authenticated;

COMMENT ON FUNCTION public.remover_amizade(UUID) IS
  'Remove amizade aceita entre o usuário e o amigo, ou cancela pedido pendente enviado.';
