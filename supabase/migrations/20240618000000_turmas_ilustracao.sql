-- Identificação de turmas (curso/turno/dia/professor) + colunas de ilustração
-- e dificuldade. Idempotente (IF NOT EXISTS).

-- ── Turmas: identificação curso · dia · turno · professor ──────────────
ALTER TABLE turmas ADD COLUMN IF NOT EXISTS curso TEXT NOT NULL DEFAULT 'Informática';
ALTER TABLE turmas ADD COLUMN IF NOT EXISTS turno TEXT;          -- 'manha' | 'tarde' | 'noite'
ALTER TABLE turmas ADD COLUMN IF NOT EXISTS dia_semana TEXT;     -- 'Seg' | 'Ter' | ...
ALTER TABLE turmas ADD COLUMN IF NOT EXISTS professor_nome TEXT; -- 'Leandro'

-- ── Ilustrações leves (emoji ou nome de ícone lucide) ──────────────────
ALTER TABLE trilhas  ADD COLUMN IF NOT EXISTS ilustracao TEXT;
ALTER TABLE modulos  ADD COLUMN IF NOT EXISTS ilustracao TEXT;
ALTER TABLE licoes   ADD COLUMN IF NOT EXISTS ilustracao TEXT;
ALTER TABLE questoes ADD COLUMN IF NOT EXISTS ilustracao TEXT;

-- ── Dificuldade das questões (para a Arena: básico → avançado) ─────────
ALTER TABLE questoes
  ADD COLUMN IF NOT EXISTS dificuldade TEXT NOT NULL DEFAULT 'basico';

-- Index para sortear questões da Arena por dificuldade
CREATE INDEX IF NOT EXISTS idx_questoes_dificuldade ON questoes(dificuldade);
