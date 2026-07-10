-- Presença online: janela 3 min (heartbeat cliente a cada 30s)

CREATE OR REPLACE FUNCTION listar_amigos()
RETURNS JSONB
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_uid UUID;
  v_temp arena_temporadas;
  v_result JSONB;
BEGIN
  v_uid := auth.uid();
  IF v_uid IS NULL THEN RAISE EXCEPTION 'Não autenticado'; END IF;

  SELECT * INTO v_temp FROM arena_temporada_ativa();

  SELECT coalesce(jsonb_agg(row_to_json(t)::jsonb ORDER BY t.display_name), '[]'::jsonb)
  INTO v_result
  FROM (
    SELECT
      p.id,
      coalesce(p.nome_completo, p.display_name) AS display_name,
      p.avatar_url,
      p.username,
      p.codigo_aluno,
      p.last_seen_at,
      (p.last_seen_at IS NOT NULL AND p.last_seen_at > now() - INTERVAL '3 minutes') AS online,
      coalesce(l.nome, 'Pedra') AS liga_nome,
      coalesce(l.slug, 'pedra') AS liga_slug,
      coalesce(ar.pontos_temporada, 0) AS pontos_temporada
    FROM amizades a
    JOIN profiles p ON p.id = CASE
      WHEN a.usuario_envio_id = v_uid THEN a.usuario_recebe_id
      ELSE a.usuario_envio_id
    END
    LEFT JOIN arena_ranking ar ON ar.profile_id = p.id
      AND ar.temporada_id = v_temp.id
    LEFT JOIN ligas l ON l.id = coalesce(ar.liga_id, p.liga_arena_id, arena_liga_pedra_id())
    WHERE a.status = 'aceito'
      AND v_uid IN (a.usuario_envio_id, a.usuario_recebe_id)
  ) t;

  RETURN jsonb_build_object('amigos', v_result);
END;
$$;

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
      p.last_seen_at,
      (p.last_seen_at IS NOT NULL AND p.last_seen_at > now() - INTERVAL '3 minutes') AS online,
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
