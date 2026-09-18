-- Remove atribuição de professor nos títulos visíveis na trilha
-- (ex.: "5. Windows na prática (Hebert)" → "5. Windows na prática").

UPDATE public.modulos
SET titulo = trim(regexp_replace(
  titulo,
  '\s*\((Hebert|Herbert|Rayanne|Lucas|Leandro|Luis|Lailson|Milton|Makissuel|Jonas|Elielma)\)\s*$',
  '',
  'i'
))
WHERE titulo ~* '\((Hebert|Herbert|Rayanne|Lucas|Leandro|Luis|Lailson|Milton|Makissuel|Jonas|Elielma)\)\s*$';

UPDATE public.licoes
SET titulo = trim(regexp_replace(
  titulo,
  '\s*\((Hebert|Herbert|Rayanne|Lucas|Leandro|Luis|Lailson|Milton|Makissuel|Jonas|Elielma)\)\s*$',
  '',
  'i'
))
WHERE titulo ~* '\((Hebert|Herbert|Rayanne|Lucas|Leandro|Luis|Lailson|Milton|Makissuel|Jonas|Elielma)\)\s*$';

UPDATE public.atividades
SET titulo = trim(regexp_replace(
  titulo,
  '\s*\((Hebert|Herbert|Rayanne|Lucas|Leandro|Luis|Lailson|Milton|Makissuel|Jonas|Elielma)\)\s*$',
  '',
  'i'
))
WHERE titulo ~* '\((Hebert|Herbert|Rayanne|Lucas|Leandro|Luis|Lailson|Milton|Makissuel|Jonas|Elielma)\)\s*$';
