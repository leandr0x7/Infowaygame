-- Código de cadastro de professor: 03prof (além do PROF2026).

INSERT INTO public.invite_codes (turma_id, code, max_uses, universal, audience, ativo)
VALUES (NULL, '03prof', 200, true, 'teacher', true)
ON CONFLICT (code) DO UPDATE SET
  turma_id = NULL,
  universal = true,
  audience = 'teacher',
  ativo = true,
  max_uses = GREATEST(invite_codes.max_uses, 200);
