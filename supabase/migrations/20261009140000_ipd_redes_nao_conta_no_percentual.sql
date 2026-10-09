-- O módulo de Redes já fica escondido do Aprender; desativado, deixa de contar no % do IPD
-- (quem concluía todo o resto ficava travado abaixo de 100%). As questões seguem na Ranqueada.
UPDATE public.licoes l
SET ativo = false
FROM public.modulos m, public.trilhas t
WHERE m.id = l.modulo_id AND t.id = m.trilha_id AND t.slug = 'ipd'
  AND m.titulo ILIKE '%Rede%' AND l.ativo;
