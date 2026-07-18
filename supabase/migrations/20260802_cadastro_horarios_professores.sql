-- Cadastro: limpar professores teste/renomear nomes + reatribuir alunos VerifyProf → Leandro

-- 1) Alunos e turmas de VerifyProf passam para Leandro
UPDATE turmas
SET
  professor_nome = 'Leandro',
  nome = regexp_replace(nome, 'Prof\.?\s*VerifyProf', 'Prof. Leandro', 'gi')
WHERE lower(trim(professor_nome)) = 'verifyprof';

UPDATE profiles
SET professor_nome = 'Leandro'
WHERE lower(trim(coalesce(professor_nome, ''))) = 'verifyprof';

-- 2) Luiz → Luis
UPDATE turmas
SET
  professor_nome = 'Luis',
  nome = regexp_replace(
    regexp_replace(nome, 'Prof\.?\s*Luiz', 'Prof. Luis', 'gi'),
    '\yLuiz\y',
    'Luis',
    'gi'
  )
WHERE lower(trim(professor_nome)) = 'luiz';

UPDATE profiles
SET professor_nome = 'Luis'
WHERE lower(trim(coalesce(professor_nome, ''))) = 'luiz';

-- 3) Rayane → Rayanne
UPDATE turmas
SET
  professor_nome = 'Rayanne',
  nome = regexp_replace(nome, 'Prof\.?\s*Rayane', 'Prof. Rayanne', 'gi')
WHERE lower(trim(professor_nome)) = 'rayane';

UPDATE profiles
SET professor_nome = 'Rayanne'
WHERE lower(trim(coalesce(professor_nome, ''))) = 'rayane';

-- 4) Remover turmas da professora Maria (sem alunos ativos, se houver alunos → Leandro)
UPDATE profiles p
SET
  turma_id = NULL,
  professor_nome = 'Leandro'
WHERE p.turma_id IN (
  SELECT id FROM turmas WHERE lower(trim(professor_nome)) = 'maria'
);

-- Reatribuir alunos que ainda apontam professor Maria no perfil
UPDATE profiles
SET professor_nome = 'Leandro'
WHERE lower(trim(coalesce(professor_nome, ''))) = 'maria';

DELETE FROM turmas
WHERE lower(trim(professor_nome)) = 'maria';

-- Turmas VerifyProf órfãs já renomeadas; garantir que não reste o nome
DELETE FROM turmas
WHERE lower(trim(professor_nome)) = 'verifyprof';
