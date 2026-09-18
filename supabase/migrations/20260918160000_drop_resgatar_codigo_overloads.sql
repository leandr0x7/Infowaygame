-- Cadastro de professor manda só p_code. Havia 3 overloads e o PostgREST
-- não escolhia qual função chamar ("Could not choose the best candidate").
DROP FUNCTION IF EXISTS public.resgatar_codigo_convite(text);
DROP FUNCTION IF EXISTS public.resgatar_codigo_convite(text, uuid);

GRANT EXECUTE ON FUNCTION public.resgatar_codigo_convite(text, uuid, text, text, text) TO authenticated;
