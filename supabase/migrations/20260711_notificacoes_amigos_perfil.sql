-- Excluir notificações, manter pedido aceito visível, listar amigos de perfil público

-- Apagar/dismiss notificação própria
CREATE OR REPLACE FUNCTION excluir_notificacao(p_id UUID)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF auth.uid() IS NULL THEN RAISE EXCEPTION 'Não autenticado'; END IF;

  DELETE FROM notificacoes
  WHERE id = p_id AND profile_id = auth.uid();
END;
$$;

GRANT EXECUTE ON FUNCTION excluir_notificacao(UUID) TO authenticated;

-- Ao aceitar pedido, mantém notificação (lida) com estado respondido
CREATE OR REPLACE FUNCTION responder_amizade(p_amizade_id UUID, p_aceitar BOOLEAN)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_amizade amizades%ROWTYPE;
BEGIN
  IF auth.uid() IS NULL THEN RAISE EXCEPTION 'Não autenticado'; END IF;

  SELECT * INTO v_amizade FROM amizades
  WHERE id = p_amizade_id AND usuario_recebe_id = auth.uid()
  FOR UPDATE;

  IF NOT FOUND THEN
    RETURN jsonb_build_object('success', false, 'error', 'Solicitação não encontrada');
  END IF;

  IF v_amizade.status <> 'pendente' THEN
    RETURN jsonb_build_object('success', false, 'error', 'Solicitação já respondida');
  END IF;

  UPDATE amizades
  SET status = CASE WHEN p_aceitar THEN 'aceito' ELSE 'recusado' END
  WHERE id = p_amizade_id;

  IF p_aceitar THEN
    UPDATE notificacoes
    SET
      lida = true,
      data = coalesce(data, '{}'::jsonb) || jsonb_build_object('respondido', 'aceito')
    WHERE profile_id = auth.uid()
      AND tipo = 'pedido_amizade'
      AND data->>'amizade_id' = p_amizade_id::text;
  ELSE
    DELETE FROM notificacoes
    WHERE profile_id = auth.uid()
      AND tipo = 'pedido_amizade'
      AND data->>'amizade_id' = p_amizade_id::text;
  END IF;

  RETURN jsonb_build_object(
    'success', true,
    'status', CASE WHEN p_aceitar THEN 'aceito' ELSE 'recusado' END
  );
END;
$$;

-- Amigos aceitos de um perfil (visível a alunos autenticados) + relação com viewer
CREATE OR REPLACE FUNCTION listar_amigos_perfil(p_profile_id UUID)
RETURNS JSONB
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_uid UUID;
  v_result JSONB;
BEGIN
  v_uid := auth.uid();
  IF v_uid IS NULL THEN RAISE EXCEPTION 'Não autenticado'; END IF;

  IF NOT EXISTS (SELECT 1 FROM profiles WHERE id = p_profile_id) THEN
    RETURN jsonb_build_object('amigos', '[]'::jsonb);
  END IF;

  SELECT coalesce(jsonb_agg(row_to_json(t)::jsonb ORDER BY t.username), '[]'::jsonb)
  INTO v_result
  FROM (
    SELECT
      p.id,
      p.username,
      p.avatar_url,
      p.codigo_aluno,
      CASE
        WHEN p.id = v_uid THEN 'self'
        WHEN amizade_aceita_entre(v_uid, p.id) THEN 'friends'
        WHEN EXISTS (
          SELECT 1 FROM amizades a
          WHERE a.usuario_envio_id = v_uid
            AND a.usuario_recebe_id = p.id
            AND a.status = 'pendente'
        ) THEN 'pending_sent'
        WHEN EXISTS (
          SELECT 1 FROM amizades a
          WHERE a.usuario_envio_id = p.id
            AND a.usuario_recebe_id = v_uid
            AND a.status = 'pendente'
        ) THEN 'pending_received'
        ELSE 'none'
      END AS relacao
    FROM amizades a
    JOIN profiles p ON p.id = CASE
      WHEN a.usuario_envio_id = p_profile_id THEN a.usuario_recebe_id
      ELSE a.usuario_envio_id
    END
    WHERE a.status = 'aceito'
      AND p_profile_id IN (a.usuario_envio_id, a.usuario_recebe_id)
  ) t;

  RETURN jsonb_build_object('amigos', v_result);
END;
$$;

GRANT EXECUTE ON FUNCTION listar_amigos_perfil(UUID) TO authenticated;
