-- Inbox de conversas entre amigos (última mensagem por par + não lidas)

CREATE OR REPLACE FUNCTION listar_conversas_amigos()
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

  SELECT coalesce(jsonb_agg(row_to_json(t)::jsonb ORDER BY t.last_at DESC), '[]'::jsonb)
  INTO v_result
  FROM (
    SELECT
      p.id AS friend_id,
      p.username,
      coalesce(p.nome_completo, p.display_name) AS display_name,
      p.avatar_url,
      lm.texto AS last_message,
      lm.created_at AS last_at,
      (lm.remetente_id = v_uid) AS sent_by_me,
      (
        SELECT count(*)::int
        FROM mensagens_amigos um
        WHERE um.remetente_id = p.id
          AND um.destinatario_id = v_uid
          AND NOT um.lida
      ) AS unread_count
    FROM (
      SELECT DISTINCT ON (par_id)
        par_id,
        texto,
        created_at,
        remetente_id
      FROM (
        SELECT
          CASE
            WHEN remetente_id = v_uid THEN destinatario_id
            ELSE remetente_id
          END AS par_id,
          texto,
          created_at,
          remetente_id
        FROM mensagens_amigos
        WHERE v_uid IN (remetente_id, destinatario_id)
      ) sub
      ORDER BY par_id, created_at DESC
    ) lm
    JOIN profiles p ON p.id = lm.par_id
    WHERE amizade_aceita_entre(v_uid, p.id)
  ) t;

  RETURN jsonb_build_object('conversas', v_result);
END;
$$;

GRANT EXECUTE ON FUNCTION listar_conversas_amigos() TO authenticated;
