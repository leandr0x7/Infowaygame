-- Chat geral: o autor pode editar a própria mensagem (mesmo filtro de envio).

ALTER TABLE public.chat_geral
  ADD COLUMN IF NOT EXISTS editado_em TIMESTAMPTZ;

CREATE OR REPLACE FUNCTION public.editar_chat_geral(p_id uuid, p_texto text)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_uid UUID := auth.uid();
  v_texto TEXT := trim(regexp_replace(coalesce(p_texto, ''), '\s+', ' ', 'g'));
BEGIN
  IF v_uid IS NULL THEN RAISE EXCEPTION 'Não autenticado'; END IF;
  IF char_length(v_texto) < 1 THEN RAISE EXCEPTION 'Escreva uma mensagem'; END IF;
  IF char_length(v_texto) > 300 THEN RAISE EXCEPTION 'Máximo de 300 caracteres'; END IF;
  IF v_texto ~* '(https?://|www\.|\w\.(com|net|org|br|gov|io|me|ly|gg|xyz)\M|wa\.me|bit\.ly|t\.me|discord\.)' THEN
    RAISE EXCEPTION 'Links não são permitidos no chat';
  END IF;

  UPDATE chat_geral
  SET
    texto = public.chat_filtrar_texto(v_texto),
    editado_em = now()
  WHERE id = p_id
    AND profile_id = v_uid
    AND NOT apagada
    AND created_at > now() - interval '24 hours';

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Não foi possível editar esta mensagem';
  END IF;

  RETURN true;
END;
$$;

CREATE OR REPLACE FUNCTION public.listar_chat_geral(p_limite int DEFAULT 50)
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
    LIMIT greatest(1, least(coalesce(p_limite, 50), 100))
  ) x
$$;

REVOKE ALL ON FUNCTION public.editar_chat_geral(uuid, text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.editar_chat_geral(uuid, text) TO authenticated;
