-- Chat geral: listar até 500 msgs das últimas 24 h (antes o teto era 100 e a UI pedia 60).

CREATE OR REPLACE FUNCTION public.listar_chat_geral(p_limite int DEFAULT 500)
RETURNS jsonb
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT coalesce(jsonb_agg(m ORDER BY m->>'created_at'), '[]'::jsonb)
  FROM (
    SELECT jsonb_build_object(
      'id', c.id,
      'profile_id', c.profile_id,
      'texto', c.texto,
      'created_at', c.created_at,
      'editado_em', c.editado_em,
      'nome', coalesce(nullif(trim(p.display_name), ''), p.username),
      'username', p.username,
      'avatar_url', p.avatar_url,
      'role', p.role
    ) AS m
    FROM chat_geral c
    JOIN profiles p ON p.id = c.profile_id
    WHERE NOT c.apagada AND c.created_at > now() - interval '24 hours'
    ORDER BY c.created_at DESC
    LIMIT greatest(1, least(coalesce(p_limite, 500), 500))
  ) x
$$;
