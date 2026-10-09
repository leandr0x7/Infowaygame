-- Banner equipado aparece no ranking da Arena e em outras listas de perfis (amigos, duelos).
DO $$
DECLARE d TEXT; antes TEXT;
BEGIN
  d := pg_get_functiondef('public.listar_ranking_arena(text)'::regprocedure);
  IF position('AS banner,' IN d) = 0 THEN
    antes := d;
    d := replace(d, E'      (SELECT li.payload FROM loja_itens li WHERE li.id = p.medalha_equipada_id) AS medalha,\n',
      E'      (SELECT li.payload FROM loja_itens li WHERE li.id = p.medalha_equipada_id) AS medalha,\n      (SELECT li.payload->>''estilo'' FROM loja_itens li WHERE li.id = p.banner_equipado_id) AS banner,\n');
    IF d = antes THEN RAISE EXCEPTION 'listar_ranking_arena (banner) mudou'; END IF;
    EXECUTE d;
  END IF;
END $$;

-- Banner equipado de vários perfis de uma vez (amigos, duelos...)
CREATE OR REPLACE FUNCTION public.banners_perfis(p_ids uuid[])
RETURNS jsonb LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT coalesce(jsonb_object_agg(p.id, li.payload->>'estilo'), '{}'::jsonb)
  FROM profiles p JOIN loja_itens li ON li.id = p.banner_equipado_id
  WHERE p.id = ANY (p_ids[1:200]) AND auth.uid() IS NOT NULL
$$;
REVOKE ALL ON FUNCTION public.banners_perfis(uuid[]) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.banners_perfis(uuid[]) TO authenticated;
