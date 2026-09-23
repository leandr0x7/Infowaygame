-- @67 (britoleandro820@gmail.com) entra em Super Painel, Professor e Gestor.

CREATE OR REPLACE FUNCTION public.is_painel_dev()
RETURNS boolean
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  v_email text;
BEGIN
  SELECT lower(email) INTO v_email
  FROM auth.users
  WHERE id = auth.uid();

  RETURN coalesce(v_email, '') IN (
    'leandrostfj@gmail.com',
    'britoleandro820@gmail.com'
  );
END;
$$;

UPDATE public.profiles
SET role = 'admin'
WHERE username = '67'
  AND id = '89fb8a00-59e1-48f3-99a9-22c53be0a403';
