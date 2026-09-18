-- Competição: mais tempo para ler e pensar.
-- Curtas 25→35s (difícil 30→40s); checkbox 32→45s;
-- ordenação / enunciado longo / imagem / Excel de função → 60s.

CREATE OR REPLACE FUNCTION public.arena_enunciado_pede_excel(p_enunciado text)
RETURNS boolean
LANGUAGE sql
IMMUTABLE
AS $$
  SELECT coalesce(p_enunciado, '') ~*
    '(fun[cç][aã]o|\mSOMA(SE|SES)?\M|\mPROCV\M|\mPROCH\M|CONT\.SE|\mSE\s*\(|SEERRO|\m[ÍI]NDICE\M|\mCORRESP\M|\mM[EÉ]DIA\s*\(|#(NOME|VALOR|DIV|REF)|=SE\s*\(|\$[A-Z]+\$?[0-9]+)';
$$;

CREATE OR REPLACE FUNCTION public.arena_tempo_max_seg(
  p_dificuldade text,
  p_tipo text DEFAULT NULL,
  p_enunciado text DEFAULT NULL,
  p_tem_imagem boolean DEFAULT false
)
RETURNS integer
LANGUAGE sql
IMMUTABLE
AS $$
  SELECT CASE
    WHEN p_tipo = 'ordenacao_blocos' THEN 60
    WHEN p_tem_imagem THEN 60
    WHEN public.arena_enunciado_e_grande(p_enunciado) THEN 60
    WHEN public.arena_enunciado_pede_excel(p_enunciado) THEN 60
    WHEN p_tipo = 'multipla_selecao' THEN 45
    WHEN p_dificuldade = 'avancado' THEN 40
    ELSE 35
  END;
$$;

GRANT EXECUTE ON FUNCTION public.arena_enunciado_pede_excel(text) TO authenticated;
GRANT EXECUTE ON FUNCTION public.arena_tempo_max_seg(text, text, text, boolean) TO authenticated;
