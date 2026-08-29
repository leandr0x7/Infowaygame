-- Busca de usuários para liberação de áreas (inclui admin, professor e aluno).

CREATE OR REPLACE FUNCTION public.painel_buscar_usuarios_liberacao(
  p_busca TEXT DEFAULT NULL,
  p_limit INT DEFAULT 20
)
RETURNS JSONB
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path TO 'public'
AS $$
BEGIN
  IF NOT public.is_painel_dev() THEN
    RAISE EXCEPTION 'Acesso negado';
  END IF;

  RETURN coalesce((
    SELECT jsonb_agg(row_to_json(x)::jsonb ORDER BY x.display_name)
    FROM (
      SELECT
        p.id,
        p.username,
        p.display_name,
        p.role
      FROM profiles p
      WHERE
        p_busca IS NULL OR length(trim(p_busca)) = 0
        OR p.display_name ILIKE '%' || trim(p_busca) || '%'
        OR p.username ILIKE '%' || trim(p_busca) || '%'
        OR p.nome_completo ILIKE '%' || trim(p_busca) || '%'
        OR p.id::text ILIKE '%' || trim(p_busca) || '%'
      ORDER BY p.display_name
      LIMIT greatest(1, least(coalesce(p_limit, 20), 50))
    ) x
  ), '[]'::jsonb);
END;
$$;

GRANT EXECUTE ON FUNCTION public.painel_buscar_usuarios_liberacao(text, int) TO authenticated;

COMMENT ON FUNCTION public.painel_buscar_usuarios_liberacao IS
  'Super Painel: busca qualquer perfil (aluno, professor, admin) para whitelist de areas_app.';
