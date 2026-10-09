-- Teto diário de aposta de PA no duelo: 100 → 600.
CREATE OR REPLACE FUNCTION public.duelo_aposta_limite_dia()
RETURNS INTEGER
LANGUAGE sql
IMMUTABLE
AS $$
  SELECT 600;
$$;
