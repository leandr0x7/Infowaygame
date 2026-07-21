-- Permite painel-dev (leandrostfj@gmail.com) acessar RPCs do Gestor de Educação

CREATE OR REPLACE FUNCTION public.is_gestor_educacao()
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public, auth
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM auth.users u
    WHERE u.id = auth.uid()
      AND lower(u.email) = 'infowaypro@gmail.com'
  )
  OR public.is_painel_dev()
  OR EXISTS (
    SELECT 1
    FROM profiles p
    WHERE p.id = auth.uid()
      AND p.role = 'admin'
  );
$$;

COMMENT ON FUNCTION public.is_gestor_educacao() IS
  'True se o usuário é Gestor de Educação (email allowlist), painel-dev ou admin.';
