-- Revisões pendentes só da trilha atual (IPD não recebe Word/Excel no início).

DROP FUNCTION IF EXISTS public.revisoes_pendentes(integer);
DROP FUNCTION IF EXISTS public.revisoes_pendentes(integer, text);

CREATE FUNCTION public.revisoes_pendentes(
  p_limit integer DEFAULT 3,
  p_trilha_slug text DEFAULT NULL
)
RETURNS TABLE (
  revisao_id uuid,
  questao_origem_id uuid,
  variante_id uuid,
  formato questao_tipo,
  enunciado text,
  explicacao text,
  dificuldade text,
  alternativas jsonb,
  trilha_slug text,
  imagem_url text,
  imagem_legenda text
)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT
    r.id AS revisao_id,
    r.questao_origem_id,
    r.variante_id,
    coalesce(v.formato, q.tipo) AS formato,
    coalesce(v.enunciado, q.enunciado) AS enunciado,
    coalesce(v.explicacao, q.explicacao) AS explicacao,
    q.dificuldade,
    CASE
      WHEN v.id IS NOT NULL AND EXISTS (
        SELECT 1 FROM variante_alternativas va WHERE va.variante_id = v.id
      ) THEN (
        SELECT jsonb_agg(jsonb_build_object(
          'id', va.id, 'texto', va.texto, 'correta', va.correta, 'ordem', va.ordem
        ) ORDER BY va.ordem)
        FROM variante_alternativas va WHERE va.variante_id = v.id
      )
      ELSE (
        SELECT jsonb_agg(jsonb_build_object(
          'id', a.id, 'texto', a.texto, 'correta', a.correta, 'ordem', a.ordem
        ) ORDER BY a.ordem)
        FROM alternativas a WHERE a.questao_id = q.id
      )
    END AS alternativas,
    q.trilha_slug,
    q.imagem_url,
    q.imagem_legenda
  FROM revisao_agendada r
  JOIN questoes q ON q.id = r.questao_origem_id
  LEFT JOIN questao_variantes v ON v.id = r.variante_id
  WHERE r.profile_id = auth.uid()
    AND r.concluida_em IS NULL
    AND r.agendada_para <= current_date
    AND (
      p_trilha_slug IS NULL
      OR nullif(trim(p_trilha_slug), '') IS NULL
      OR q.trilha_slug = p_trilha_slug
    )
  ORDER BY r.agendada_para, r.created_at
  LIMIT greatest(p_limit, 1);
$$;

GRANT EXECUTE ON FUNCTION public.revisoes_pendentes(integer, text) TO authenticated;
