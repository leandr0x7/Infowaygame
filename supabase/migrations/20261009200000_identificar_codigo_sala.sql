-- Diz se um código é de dinâmica, campeonato ou sala personalizada (campo "ID da sala" do Duelo).
-- Ignora espaços, traços e maiúsculas; com códigos repetidos, prefere o que está ativo e o mais recente.
CREATE OR REPLACE FUNCTION public.identificar_codigo_sala(p_codigo text)
RETURNS jsonb LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  WITH c AS (SELECT upper(regexp_replace(coalesce(p_codigo, ''), '[^A-Za-z0-9]', '', 'g')) AS cod),
  achados AS (
    SELECT 'dinamica' AS tipo, d.codigo, (d.status::text <> 'finalizada') AS ativo, d.created_at
      FROM dinamica d, c WHERE upper(replace(d.codigo, '-', '')) = c.cod
    UNION ALL
    SELECT 'campeonato', k.codigo, (k.status::text NOT IN ('finalizado', 'cancelado')), k.created_at
      FROM campeonato k, c WHERE upper(replace(k.codigo, '-', '')) = c.cod
    UNION ALL
    SELECT 'sala', s.codigo, (s.status::text NOT IN ('finalizado', 'cancelado')), s.created_at
      FROM sala_custom s, c WHERE upper(replace(s.codigo, '-', '')) IN (c.cod, 'SALA' || c.cod)
  )
  SELECT CASE WHEN auth.uid() IS NULL OR length((SELECT cod FROM c)) < 4 THEN NULL ELSE
    (SELECT jsonb_build_object('tipo', tipo, 'codigo', codigo, 'ativo', ativo)
     FROM achados ORDER BY ativo DESC, created_at DESC LIMIT 1) END
$$;
REVOKE ALL ON FUNCTION public.identificar_codigo_sala(text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.identificar_codigo_sala(text) TO authenticated;
