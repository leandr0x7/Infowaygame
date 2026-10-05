-- painel_enviar_aviso / painel_contar_destinatarios_aviso passam profiles.role (enum user_role)
-- para um filtro que só aceitava text → "function does not exist". Overload com cast.
CREATE OR REPLACE FUNCTION public.painel_aviso_filtro_publico(p_role public.user_role, p_publico text)
RETURNS boolean LANGUAGE sql IMMUTABLE AS $$
  SELECT public.painel_aviso_filtro_publico(p_role::text, p_publico);
$$;
