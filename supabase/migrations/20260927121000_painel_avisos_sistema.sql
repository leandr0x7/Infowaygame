-- Super Painel: envio de avisos (atualizações / novidades) para os usuários.

CREATE TABLE IF NOT EXISTS public.painel_avisos (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  titulo TEXT NOT NULL,
  mensagem TEXT NOT NULL,
  publico TEXT NOT NULL DEFAULT 'todos'
    CHECK (publico IN ('todos', 'alunos', 'professores')),
  href TEXT,
  enviados INT NOT NULL DEFAULT 0,
  enviado_por UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_painel_avisos_created
  ON public.painel_avisos (created_at DESC);

ALTER TABLE public.painel_avisos ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS painel_avisos_dev_select ON public.painel_avisos;
CREATE POLICY painel_avisos_dev_select ON public.painel_avisos
  FOR SELECT USING (public.is_painel_dev());

CREATE OR REPLACE FUNCTION public.painel_aviso_filtro_publico(
  p_role TEXT,
  p_publico TEXT
)
RETURNS BOOLEAN
LANGUAGE sql
IMMUTABLE
AS $$
  SELECT CASE p_publico
    WHEN 'todos' THEN true
    WHEN 'alunos' THEN p_role = 'student'
    WHEN 'professores' THEN p_role IN ('teacher', 'admin')
    ELSE false
  END;
$$;

CREATE OR REPLACE FUNCTION public.painel_contar_destinatarios_aviso(
  p_publico TEXT DEFAULT 'todos'
)
RETURNS INT
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
BEGIN
  IF NOT public.is_painel_dev() THEN
    RAISE EXCEPTION 'Acesso negado';
  END IF;

  IF p_publico IS NULL OR p_publico NOT IN ('todos', 'alunos', 'professores') THEN
    RAISE EXCEPTION 'Público inválido';
  END IF;

  RETURN (
    SELECT count(*)::int
    FROM public.profiles p
    WHERE public.painel_aviso_filtro_publico(p.role, p_publico)
  );
END;
$$;

CREATE OR REPLACE FUNCTION public.painel_enviar_aviso(
  p_titulo TEXT,
  p_mensagem TEXT,
  p_publico TEXT DEFAULT 'todos',
  p_href TEXT DEFAULT NULL
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  v_titulo TEXT := trim(coalesce(p_titulo, ''));
  v_mensagem TEXT := trim(coalesce(p_mensagem, ''));
  v_publico TEXT := coalesce(nullif(trim(p_publico), ''), 'todos');
  v_href TEXT := nullif(trim(coalesce(p_href, '')), '');
  v_id UUID;
  v_enviados INT := 0;
  v_recentes INT;
BEGIN
  IF NOT public.is_painel_dev() THEN
    RAISE EXCEPTION 'Acesso negado';
  END IF;

  IF v_publico NOT IN ('todos', 'alunos', 'professores') THEN
    RAISE EXCEPTION 'Público inválido';
  END IF;

  IF char_length(v_titulo) < 3 OR char_length(v_titulo) > 80 THEN
    RAISE EXCEPTION 'Título deve ter entre 3 e 80 caracteres';
  END IF;

  IF char_length(v_mensagem) < 8 OR char_length(v_mensagem) > 500 THEN
    RAISE EXCEPTION 'Mensagem deve ter entre 8 e 500 caracteres';
  END IF;

  IF v_href IS NOT NULL THEN
    IF v_href !~ '^/[A-Za-z0-9][A-Za-z0-9/_?#&=.%-]*$' OR v_href LIKE '//%' THEN
      RAISE EXCEPTION 'Link inválido. Use só um caminho interno, ex.: /aprender';
    END IF;
  END IF;

  SELECT count(*) INTO v_recentes
  FROM public.painel_avisos
  WHERE enviado_por = auth.uid()
    AND created_at >= now() - interval '1 hour';

  IF v_recentes >= 8 THEN
    RAISE EXCEPTION 'Limite de 8 avisos por hora. Aguarde um pouco.';
  END IF;

  IF EXISTS (
    SELECT 1 FROM public.painel_avisos
    WHERE enviado_por = auth.uid()
      AND created_at >= now() - interval '15 seconds'
  ) THEN
    RAISE EXCEPTION 'Aguarde alguns segundos antes de enviar outro aviso.';
  END IF;

  INSERT INTO public.painel_avisos (
    titulo, mensagem, publico, href, enviado_por
  ) VALUES (
    v_titulo, v_mensagem, v_publico, v_href, auth.uid()
  )
  RETURNING id INTO v_id;

  INSERT INTO public.notificacoes (
    profile_id, tipo, titulo, mensagem, icone, data
  )
  SELECT
    p.id,
    'sistema',
    v_titulo,
    v_mensagem,
    '📢',
    jsonb_build_object(
      'aviso_id', v_id,
      'href', coalesce(v_href, '/notificacoes'),
      'publico', v_publico
    )
  FROM public.profiles p
  WHERE public.painel_aviso_filtro_publico(p.role, v_publico);

  GET DIAGNOSTICS v_enviados = ROW_COUNT;

  UPDATE public.painel_avisos
  SET enviados = v_enviados
  WHERE id = v_id;

  RETURN jsonb_build_object(
    'aviso_id', v_id,
    'enviados', v_enviados,
    'publico', v_publico
  );
END;
$$;

CREATE OR REPLACE FUNCTION public.painel_listar_avisos(
  p_limit INT DEFAULT 40
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
BEGIN
  IF NOT public.is_painel_dev() THEN
    RAISE EXCEPTION 'Acesso negado';
  END IF;

  RETURN coalesce((
    SELECT jsonb_agg(row_to_json(x)::jsonb)
    FROM (
      SELECT
        a.id,
        a.titulo,
        a.mensagem,
        a.publico,
        a.href,
        a.enviados,
        a.created_at,
        p.display_name AS autor
      FROM public.painel_avisos a
      LEFT JOIN public.profiles p ON p.id = a.enviado_por
      ORDER BY a.created_at DESC
      LIMIT greatest(1, least(coalesce(p_limit, 40), 80))
    ) x
  ), '[]'::jsonb);
END;
$$;

REVOKE ALL ON FUNCTION public.painel_aviso_filtro_publico(TEXT, TEXT) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.painel_contar_destinatarios_aviso(TEXT) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.painel_enviar_aviso(TEXT, TEXT, TEXT, TEXT) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.painel_listar_avisos(INT) FROM PUBLIC;

GRANT EXECUTE ON FUNCTION public.painel_aviso_filtro_publico(TEXT, TEXT) TO authenticated;
GRANT EXECUTE ON FUNCTION public.painel_contar_destinatarios_aviso(TEXT) TO authenticated;
GRANT EXECUTE ON FUNCTION public.painel_enviar_aviso(TEXT, TEXT, TEXT, TEXT) TO authenticated;
GRANT EXECUTE ON FUNCTION public.painel_listar_avisos(INT) TO authenticated;
