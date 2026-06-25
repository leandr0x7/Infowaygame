-- Atividades da apostila 2026: múltiplas questões por aula, desbloqueio progressivo (sem semana letiva)

-- ---------------------------------------------------------------------------
-- Questões por atividade
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS atividade_questoes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  atividade_id UUID NOT NULL REFERENCES atividades(id) ON DELETE CASCADE,
  ordem INT NOT NULL DEFAULT 0,
  enunciado TEXT NOT NULL,
  UNIQUE (atividade_id, ordem)
);

CREATE INDEX IF NOT EXISTS idx_atividade_questoes_atividade
  ON atividade_questoes(atividade_id, ordem);

-- ---------------------------------------------------------------------------
-- Atividades: remover semana/prompt, adicionar ordem global e número da aula
-- ---------------------------------------------------------------------------
ALTER TABLE atividades
  ADD COLUMN IF NOT EXISTS ordem_global INT NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS aula_numero INT;

-- Migra respostas antigas (texto único) para JSON antes de remover coluna
ALTER TABLE atividade_respostas
  ADD COLUMN IF NOT EXISTS respostas_json JSONB;

UPDATE atividade_respostas
SET respostas_json = jsonb_build_object('legacy', resposta_texto)
WHERE respostas_json IS NULL AND resposta_texto IS NOT NULL;

ALTER TABLE atividade_respostas
  DROP COLUMN IF EXISTS resposta_texto;

ALTER TABLE atividade_respostas
  ALTER COLUMN respostas_json SET NOT NULL;

DROP INDEX IF EXISTS idx_atividades_semana;

ALTER TABLE atividades
  DROP COLUMN IF EXISTS semana,
  DROP COLUMN IF EXISTS prompt;

CREATE INDEX IF NOT EXISTS idx_atividades_ordem_global ON atividades(ordem_global);

-- ---------------------------------------------------------------------------
-- RLS: questões (leitura autenticada)
-- ---------------------------------------------------------------------------
ALTER TABLE atividade_questoes ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "atividade_questoes_select_authenticated" ON atividade_questoes;
CREATE POLICY "atividade_questoes_select_authenticated"
  ON atividade_questoes FOR SELECT
  TO authenticated
  USING (true);

DROP POLICY IF EXISTS "atividade_questoes_manage_teacher" ON atividade_questoes;
CREATE POLICY "atividade_questoes_manage_teacher"
  ON atividade_questoes FOR ALL
  USING (is_teacher_or_admin());
