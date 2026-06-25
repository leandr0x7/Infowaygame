-- Multi-trilha: cada trilha é um assunto independente (IPD, Word, Excel...).
-- A primeira lição de CADA trilha ativa fica 'available'; o desbloqueio
-- continua sequencial DENTRO de cada trilha (via finalizar_quiz).

CREATE OR REPLACE FUNCTION inicializar_progresso_aluno(p_profile_id UUID)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  WITH primeiras AS (
    SELECT DISTINCT ON (t.id) l.id AS licao_id
    FROM trilhas t
    JOIN modulos m ON m.trilha_id = t.id
    JOIN licoes l ON l.modulo_id = m.id
    WHERE t.ativo = true
    ORDER BY t.id, m.ordem, l.ordem
  )
  INSERT INTO progresso_licao (profile_id, licao_id, status)
  SELECT p_profile_id, l.id,
    CASE WHEN l.id IN (SELECT licao_id FROM primeiras)
      THEN 'available'::licao_status
      ELSE 'locked'::licao_status
    END
  FROM licoes l
  JOIN modulos m ON m.id = l.modulo_id
  JOIN trilhas t ON t.id = m.trilha_id
  WHERE t.ativo = true
  ON CONFLICT (profile_id, licao_id) DO NOTHING;
END;
$$;
