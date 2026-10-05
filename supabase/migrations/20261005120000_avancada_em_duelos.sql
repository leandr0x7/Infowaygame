-- Informática Avançada liberada em duelo, sala personalizada, dinâmica e campeonato.
-- A trilha continua `ativo = false` (não entra no cálculo da Fase 1 nem na lista
-- comum de trilhas), então as checagens de "assunto ativo" passam a aceitá-la.
-- Edita só os trechos das funções atuais (o resto fica idêntico).
DO $$
DECLARE
  d TEXT;
  antes TEXT;
BEGIN
  -- Duelo: aceita a avançada e tira a exigência de Fase 1 concluída
  d := pg_get_functiondef('public.criar_duelo(uuid,text,text,uuid)'::regprocedure);
  antes := d;
  d := replace(d, 'WHERE slug = p_trilha_slug AND ativo = true',
                  'WHERE slug = p_trilha_slug AND (ativo = true OR slug = ''informatica_avancada'')');
  -- Só quantificadores não gulosos (no Postgres o 1º quantificador define o regex todo)
  d := regexp_replace(d, '\n *?IF p_trilha_slug = ''informatica_avancada''.*?END IF;', '');
  IF d = antes OR d LIKE '%aluno_concluiu_fase1%' OR length(antes) - length(d) > 400 THEN
    RAISE EXCEPTION 'criar_duelo não mudou como esperado';
  END IF;
  EXECUTE d;

  -- Sala personalizada
  d := pg_get_functiondef('public.criar_sala_custom(text,text,text,text)'::regprocedure);
  antes := d;
  d := replace(d, 'WHERE slug = p_trilha_slug AND ativo = true',
                  'WHERE slug = p_trilha_slug AND (ativo = true OR slug = ''informatica_avancada'')');
  d := regexp_replace(d, '\n *?IF p_trilha_slug = ''informatica_avancada'' THEN.*?END IF;', '');
  IF d = antes OR d LIKE '%não está disponível em salas%' OR length(antes) - length(d) > 300 THEN
    RAISE EXCEPTION 'criar_sala_custom não mudou como esperado';
  END IF;
  EXECUTE d;

  -- Dinâmica e campeonato
  FOREACH d IN ARRAY ARRAY[
    pg_get_functiondef('public.criar_dinamica(text[],text,integer,text,integer,text,integer)'::regprocedure),
    pg_get_functiondef('public.criar_campeonato(text,text[],text,integer,text,integer,integer)'::regprocedure)
  ] LOOP
    antes := d;
    d := replace(d, 't.slug = s AND t.ativo)', 't.slug = s AND (t.ativo OR t.slug = ''informatica_avancada''))');
    IF d = antes THEN RAISE EXCEPTION 'checagem de matéria não encontrada'; END IF;
    EXECUTE d;
  END LOOP;
END $$;
