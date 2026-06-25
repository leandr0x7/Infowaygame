-- Questões práticas com simulador Windows 11
ALTER TYPE questao_tipo ADD VALUE IF NOT EXISTS 'pratica_windows';

ALTER TABLE questoes
  ADD COLUMN IF NOT EXISTS configuracao_pratica JSONB;

COMMENT ON COLUMN questoes.configuracao_pratica IS
  'Config JSON do simulador (PracticeConfig): scenarioId, mission, hint, initialState, victory';
