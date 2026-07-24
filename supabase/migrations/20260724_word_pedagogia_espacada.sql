-- Word pedagogia: redistribuir + titulos amplos + qualidade
UPDATE licoes SET titulo = v.t FROM (VALUES
  ('a3a3a3a3-0000-4000-8000-000000000021'::uuid, 'Conhecendo o Word'),
  ('a3a3a3a3-0000-4000-8000-000000000022'::uuid, 'Interface e visualização'),
  ('a3a3a3a3-0000-4000-8000-000000000023'::uuid, 'Documentos e arquivos'),
  ('a3a3a3a3-0000-4000-8000-000000000024'::uuid, 'Formatação de texto I'),
  ('a3a3a3a3-0000-4000-8000-000000000025'::uuid, 'Formatação de texto II'),
  ('a3a3a3a3-0000-4000-8000-000000000026'::uuid, 'Estilos e atalhos I'),
  ('a3a3a3a3-0000-4000-8000-000000000027'::uuid, 'Estilos e atalhos II'),
  ('a3a3a3a3-0000-4000-8000-000000000400'::uuid, 'Parágrafo e tipografia I'),
  ('a3a3a3a3-0000-4000-8000-000000000401'::uuid, 'Parágrafo e tipografia II'),
  ('a3a3a3a3-0000-4000-8000-000000000402'::uuid, 'Revisão rápida — módulo 1'),
  ('a3a3a3a3-0000-4000-8000-000000000403'::uuid, 'Página e layout I'),
  ('a3a3a3a3-0000-4000-8000-000000000404'::uuid, 'Página e layout II'),
  ('a3a3a3a3-0000-4000-8000-000000000405'::uuid, 'Estrutura do documento I'),
  ('a3a3a3a3-0000-4000-8000-000000000406'::uuid, 'Estrutura do documento II'),
  ('a3a3a3a3-0000-4000-8000-000000000407'::uuid, 'Elementos visuais I'),
  ('a3a3a3a3-0000-4000-8000-000000000408'::uuid, 'Elementos visuais II'),
  ('a3a3a3a3-0000-4000-8000-000000000409'::uuid, 'Tabelas e dados'),
  ('a3a3a3a3-0000-4000-8000-000000000410'::uuid, 'Modelos e padrões'),
  ('a3a3a3a3-0000-4000-8000-000000000411'::uuid, 'Ferramentas de edição'),
  ('a3a3a3a3-0000-4000-8000-000000000412'::uuid, 'Revisão rápida — módulo 2'),
  ('a3a3a3a3-0000-4000-8000-000000000413'::uuid, 'Revisão e segurança I'),
  ('a3a3a3a3-0000-4000-8000-000000000414'::uuid, 'Revisão e segurança II'),
  ('a3a3a3a3-0000-4000-8000-000000000415'::uuid, 'Referências e navegação I'),
  ('a3a3a3a3-0000-4000-8000-000000000416'::uuid, 'Referências e navegação II'),
  ('a3a3a3a3-0000-4000-8000-000000000417'::uuid, 'Colaboração no documento'),
  ('a3a3a3a3-0000-4000-8000-000000000418'::uuid, 'Verificação e proteção'),
  ('a3a3a3a3-0000-4000-8000-000000000419'::uuid, 'Campos e atualização'),
  ('a3a3a3a3-0000-4000-8000-000000000420'::uuid, 'Consolidação'),
  ('a3a3a3a3-0000-4000-8000-000000000421'::uuid, 'Desafio Final: Word e ABNT')
) AS v(id, t) WHERE licoes.id = v.id;
UPDATE questoes q SET quiz_id = v.quiz_id, ordem = v.ord FROM (VALUES
  ('e8e8e8e8-0000-4000-8000-000000200061'::uuid, 'a4a4a4a4-0000-4000-8000-000000000021'::uuid, 0),
  ('e8e8e8e8-0000-4000-8000-000000200101'::uuid, 'a4a4a4a4-0000-4000-8000-000000000021'::uuid, 1),
  ('e8e8e8e8-0000-4000-8000-000000200111'::uuid, 'a4a4a4a4-0000-4000-8000-000000000021'::uuid, 2),
  ('e8e8e8e8-0000-4000-8000-000000200121'::uuid, 'a4a4a4a4-0000-4000-8000-000000000021'::uuid, 3),
  ('e8e8e8e8-0000-4000-8000-000000200131'::uuid, 'a4a4a4a4-0000-4000-8000-000000000021'::uuid, 4),
  ('e8e8e8e8-0000-4000-8000-000000200171'::uuid, 'a4a4a4a4-0000-4000-8000-000000000022'::uuid, 0),
  ('e8e8e8e8-0000-4000-8000-000000200181'::uuid, 'a4a4a4a4-0000-4000-8000-000000000022'::uuid, 1),
  ('e8e8e8e8-0000-4000-8000-000000200211'::uuid, 'a4a4a4a4-0000-4000-8000-000000000022'::uuid, 2),
  ('e8e8e8e8-0000-4000-8000-000000200221'::uuid, 'a4a4a4a4-0000-4000-8000-000000000022'::uuid, 3),
  ('e8e8e8e8-0000-4000-8000-000000200231'::uuid, 'a4a4a4a4-0000-4000-8000-000000000022'::uuid, 4),
  ('e8e8e8e8-0000-4000-8000-000000200241'::uuid, 'a4a4a4a4-0000-4000-8000-000000000023'::uuid, 0),
  ('e8e8e8e8-0000-4000-8000-000000200251'::uuid, 'a4a4a4a4-0000-4000-8000-000000000023'::uuid, 1),
  ('e8e8e8e8-0000-4000-8000-000000200261'::uuid, 'a4a4a4a4-0000-4000-8000-000000000023'::uuid, 2),
  ('e8e8e8e8-0000-4000-8000-000000200271'::uuid, 'a4a4a4a4-0000-4000-8000-000000000023'::uuid, 3),
  ('e8e8e8e8-0000-4000-8000-000000200281'::uuid, 'a4a4a4a4-0000-4000-8000-000000000023'::uuid, 4),
  ('e8e8e8e8-0000-4000-8000-000000200062'::uuid, 'a4a4a4a4-0000-4000-8000-000000000024'::uuid, 0),
  ('e8e8e8e8-0000-4000-8000-000000200102'::uuid, 'a4a4a4a4-0000-4000-8000-000000000024'::uuid, 1),
  ('e8e8e8e8-0000-4000-8000-000000200112'::uuid, 'a4a4a4a4-0000-4000-8000-000000000024'::uuid, 2),
  ('e8e8e8e8-0000-4000-8000-000000200122'::uuid, 'a4a4a4a4-0000-4000-8000-000000000024'::uuid, 3),
  ('e8e8e8e8-0000-4000-8000-000000200132'::uuid, 'a4a4a4a4-0000-4000-8000-000000000024'::uuid, 4),
  ('e8e8e8e8-0000-4000-8000-000000200172'::uuid, 'a4a4a4a4-0000-4000-8000-000000000025'::uuid, 0),
  ('e8e8e8e8-0000-4000-8000-000000200182'::uuid, 'a4a4a4a4-0000-4000-8000-000000000025'::uuid, 1),
  ('e8e8e8e8-0000-4000-8000-000000200212'::uuid, 'a4a4a4a4-0000-4000-8000-000000000025'::uuid, 2),
  ('e8e8e8e8-0000-4000-8000-000000200222'::uuid, 'a4a4a4a4-0000-4000-8000-000000000025'::uuid, 3),
  ('e8e8e8e8-0000-4000-8000-000000200232'::uuid, 'a4a4a4a4-0000-4000-8000-000000000025'::uuid, 4),
  ('e8e8e8e8-0000-4000-8000-000000200242'::uuid, 'a4a4a4a4-0000-4000-8000-000000000026'::uuid, 0),
  ('e8e8e8e8-0000-4000-8000-000000200252'::uuid, 'a4a4a4a4-0000-4000-8000-000000000026'::uuid, 1),
  ('e8e8e8e8-0000-4000-8000-000000200262'::uuid, 'a4a4a4a4-0000-4000-8000-000000000026'::uuid, 2),
  ('e8e8e8e8-0000-4000-8000-000000200272'::uuid, 'a4a4a4a4-0000-4000-8000-000000000026'::uuid, 3),
  ('e8e8e8e8-0000-4000-8000-000000200282'::uuid, 'a4a4a4a4-0000-4000-8000-000000000026'::uuid, 4),
  ('e8e8e8e8-0000-4000-8000-000000200063'::uuid, 'a4a4a4a4-0000-4000-8000-000000000027'::uuid, 0),
  ('e8e8e8e8-0000-4000-8000-000000200103'::uuid, 'a4a4a4a4-0000-4000-8000-000000000027'::uuid, 1),
  ('e8e8e8e8-0000-4000-8000-000000200113'::uuid, 'a4a4a4a4-0000-4000-8000-000000000027'::uuid, 2),
  ('e8e8e8e8-0000-4000-8000-000000200123'::uuid, 'a4a4a4a4-0000-4000-8000-000000000027'::uuid, 3),
  ('e8e8e8e8-0000-4000-8000-000000200133'::uuid, 'a4a4a4a4-0000-4000-8000-000000000027'::uuid, 4),
  ('e8e8e8e8-0000-4000-8000-000000200173'::uuid, 'a4a4a4a4-0000-4000-8000-000000000400'::uuid, 0),
  ('e8e8e8e8-0000-4000-8000-000000200183'::uuid, 'a4a4a4a4-0000-4000-8000-000000000400'::uuid, 1),
  ('e8e8e8e8-0000-4000-8000-000000200213'::uuid, 'a4a4a4a4-0000-4000-8000-000000000400'::uuid, 2),
  ('e8e8e8e8-0000-4000-8000-000000200223'::uuid, 'a4a4a4a4-0000-4000-8000-000000000400'::uuid, 3),
  ('e8e8e8e8-0000-4000-8000-000000200233'::uuid, 'a4a4a4a4-0000-4000-8000-000000000400'::uuid, 4),
  ('e8e8e8e8-0000-4000-8000-000000200243'::uuid, 'a4a4a4a4-0000-4000-8000-000000000401'::uuid, 0),
  ('e8e8e8e8-0000-4000-8000-000000200253'::uuid, 'a4a4a4a4-0000-4000-8000-000000000401'::uuid, 1),
  ('e8e8e8e8-0000-4000-8000-000000200263'::uuid, 'a4a4a4a4-0000-4000-8000-000000000401'::uuid, 2),
  ('e8e8e8e8-0000-4000-8000-000000200273'::uuid, 'a4a4a4a4-0000-4000-8000-000000000401'::uuid, 3),
  ('e8e8e8e8-0000-4000-8000-000000200283'::uuid, 'a4a4a4a4-0000-4000-8000-000000000401'::uuid, 4),
  ('e8e8e8e8-0000-4000-8000-000000200291'::uuid, 'a4a4a4a4-0000-4000-8000-000000000402'::uuid, 0),
  ('e8e8e8e8-0000-4000-8000-000000200301'::uuid, 'a4a4a4a4-0000-4000-8000-000000000402'::uuid, 1),
  ('e8e8e8e8-0000-4000-8000-000000200311'::uuid, 'a4a4a4a4-0000-4000-8000-000000000402'::uuid, 2),
  ('e8e8e8e8-0000-4000-8000-000000200331'::uuid, 'a4a4a4a4-0000-4000-8000-000000000402'::uuid, 3),
  ('e8e8e8e8-0000-4000-8000-000000200341'::uuid, 'a4a4a4a4-0000-4000-8000-000000000402'::uuid, 4),
  ('e8e8e8e8-0000-4000-8000-000000200351'::uuid, 'a4a4a4a4-0000-4000-8000-000000000403'::uuid, 0),
  ('e8e8e8e8-0000-4000-8000-000000200371'::uuid, 'a4a4a4a4-0000-4000-8000-000000000403'::uuid, 1),
  ('e8e8e8e8-0000-4000-8000-000000200381'::uuid, 'a4a4a4a4-0000-4000-8000-000000000403'::uuid, 2),
  ('e8e8e8e8-0000-4000-8000-000000200391'::uuid, 'a4a4a4a4-0000-4000-8000-000000000403'::uuid, 3),
  ('e8e8e8e8-0000-4000-8000-000000200401'::uuid, 'a4a4a4a4-0000-4000-8000-000000000403'::uuid, 4),
  ('e8e8e8e8-0000-4000-8000-000000200411'::uuid, 'a4a4a4a4-0000-4000-8000-000000000404'::uuid, 0),
  ('e8e8e8e8-0000-4000-8000-000000200421'::uuid, 'a4a4a4a4-0000-4000-8000-000000000404'::uuid, 1),
  ('e8e8e8e8-0000-4000-8000-000000200431'::uuid, 'a4a4a4a4-0000-4000-8000-000000000404'::uuid, 2),
  ('e8e8e8e8-0000-4000-8000-000000200441'::uuid, 'a4a4a4a4-0000-4000-8000-000000000404'::uuid, 3),
  ('e8e8e8e8-0000-4000-8000-000000200451'::uuid, 'a4a4a4a4-0000-4000-8000-000000000404'::uuid, 4),
  ('e8e8e8e8-0000-4000-8000-000000200292'::uuid, 'a4a4a4a4-0000-4000-8000-000000000405'::uuid, 0),
  ('e8e8e8e8-0000-4000-8000-000000200302'::uuid, 'a4a4a4a4-0000-4000-8000-000000000405'::uuid, 1),
  ('e8e8e8e8-0000-4000-8000-000000200312'::uuid, 'a4a4a4a4-0000-4000-8000-000000000405'::uuid, 2),
  ('e8e8e8e8-0000-4000-8000-000000200332'::uuid, 'a4a4a4a4-0000-4000-8000-000000000405'::uuid, 3),
  ('e8e8e8e8-0000-4000-8000-000000200342'::uuid, 'a4a4a4a4-0000-4000-8000-000000000405'::uuid, 4),
  ('e8e8e8e8-0000-4000-8000-000000200352'::uuid, 'a4a4a4a4-0000-4000-8000-000000000406'::uuid, 0),
  ('e8e8e8e8-0000-4000-8000-000000200372'::uuid, 'a4a4a4a4-0000-4000-8000-000000000406'::uuid, 1),
  ('e8e8e8e8-0000-4000-8000-000000200382'::uuid, 'a4a4a4a4-0000-4000-8000-000000000406'::uuid, 2),
  ('e8e8e8e8-0000-4000-8000-000000200392'::uuid, 'a4a4a4a4-0000-4000-8000-000000000406'::uuid, 3),
  ('e8e8e8e8-0000-4000-8000-000000200402'::uuid, 'a4a4a4a4-0000-4000-8000-000000000406'::uuid, 4),
  ('e8e8e8e8-0000-4000-8000-000000200412'::uuid, 'a4a4a4a4-0000-4000-8000-000000000407'::uuid, 0),
  ('e8e8e8e8-0000-4000-8000-000000200422'::uuid, 'a4a4a4a4-0000-4000-8000-000000000407'::uuid, 1),
  ('e8e8e8e8-0000-4000-8000-000000200432'::uuid, 'a4a4a4a4-0000-4000-8000-000000000407'::uuid, 2),
  ('e8e8e8e8-0000-4000-8000-000000200442'::uuid, 'a4a4a4a4-0000-4000-8000-000000000407'::uuid, 3),
  ('e8e8e8e8-0000-4000-8000-000000200452'::uuid, 'a4a4a4a4-0000-4000-8000-000000000407'::uuid, 4),
  ('e8e8e8e8-0000-4000-8000-000000200293'::uuid, 'a4a4a4a4-0000-4000-8000-000000000408'::uuid, 0),
  ('e8e8e8e8-0000-4000-8000-000000200303'::uuid, 'a4a4a4a4-0000-4000-8000-000000000408'::uuid, 1),
  ('e8e8e8e8-0000-4000-8000-000000200313'::uuid, 'a4a4a4a4-0000-4000-8000-000000000408'::uuid, 2),
  ('e8e8e8e8-0000-4000-8000-000000200333'::uuid, 'a4a4a4a4-0000-4000-8000-000000000408'::uuid, 3),
  ('e8e8e8e8-0000-4000-8000-000000200343'::uuid, 'a4a4a4a4-0000-4000-8000-000000000408'::uuid, 4),
  ('e8e8e8e8-0000-4000-8000-000000200353'::uuid, 'a4a4a4a4-0000-4000-8000-000000000409'::uuid, 0),
  ('e8e8e8e8-0000-4000-8000-000000200373'::uuid, 'a4a4a4a4-0000-4000-8000-000000000409'::uuid, 1),
  ('e8e8e8e8-0000-4000-8000-000000200383'::uuid, 'a4a4a4a4-0000-4000-8000-000000000409'::uuid, 2),
  ('e8e8e8e8-0000-4000-8000-000000200393'::uuid, 'a4a4a4a4-0000-4000-8000-000000000409'::uuid, 3),
  ('e8e8e8e8-0000-4000-8000-000000200403'::uuid, 'a4a4a4a4-0000-4000-8000-000000000409'::uuid, 4),
  ('e8e8e8e8-0000-4000-8000-000000200413'::uuid, 'a4a4a4a4-0000-4000-8000-000000000410'::uuid, 0),
  ('e8e8e8e8-0000-4000-8000-000000200423'::uuid, 'a4a4a4a4-0000-4000-8000-000000000410'::uuid, 1),
  ('e8e8e8e8-0000-4000-8000-000000200433'::uuid, 'a4a4a4a4-0000-4000-8000-000000000410'::uuid, 2),
  ('e8e8e8e8-0000-4000-8000-000000200443'::uuid, 'a4a4a4a4-0000-4000-8000-000000000410'::uuid, 3),
  ('e8e8e8e8-0000-4000-8000-000000200453'::uuid, 'a4a4a4a4-0000-4000-8000-000000000410'::uuid, 4),
  ('e8e8e8e8-0000-4000-8000-000000200461'::uuid, 'a4a4a4a4-0000-4000-8000-000000000411'::uuid, 0),
  ('e8e8e8e8-0000-4000-8000-000000200471'::uuid, 'a4a4a4a4-0000-4000-8000-000000000411'::uuid, 1),
  ('e8e8e8e8-0000-4000-8000-000000200481'::uuid, 'a4a4a4a4-0000-4000-8000-000000000411'::uuid, 2),
  ('e8e8e8e8-0000-4000-8000-000000200491'::uuid, 'a4a4a4a4-0000-4000-8000-000000000411'::uuid, 3),
  ('e8e8e8e8-0000-4000-8000-000000200501'::uuid, 'a4a4a4a4-0000-4000-8000-000000000411'::uuid, 4),
  ('a5a5a5a5-0000-4000-8000-000000000107'::uuid, 'a4a4a4a4-0000-4000-8000-000000000412'::uuid, 0),
  ('a5a5a5a5-0000-4000-8000-000000000108'::uuid, 'a4a4a4a4-0000-4000-8000-000000000412'::uuid, 1),
  ('a5a5a5a5-0000-4000-8000-000000000109'::uuid, 'a4a4a4a4-0000-4000-8000-000000000412'::uuid, 2),
  ('a5a5a5a5-0000-4000-8000-000000000110'::uuid, 'a4a4a4a4-0000-4000-8000-000000000412'::uuid, 3),
  ('a5a5a5a5-0000-4000-8000-000000000111'::uuid, 'a4a4a4a4-0000-4000-8000-000000000412'::uuid, 4),
  ('c7c7c7c7-0000-4000-8000-000000000007'::uuid, 'a4a4a4a4-0000-4000-8000-000000000413'::uuid, 0),
  ('c7c7c7c7-0000-4000-8000-000000000008'::uuid, 'a4a4a4a4-0000-4000-8000-000000000413'::uuid, 1),
  ('a5a5a5a5-0000-4000-8000-000000000112'::uuid, 'a4a4a4a4-0000-4000-8000-000000000413'::uuid, 2),
  ('a5a5a5a5-0000-4000-8000-000000000113'::uuid, 'a4a4a4a4-0000-4000-8000-000000000413'::uuid, 3),
  ('a5a5a5a5-0000-4000-8000-000000000114'::uuid, 'a4a4a4a4-0000-4000-8000-000000000413'::uuid, 4),
  ('e8e8e8e8-0000-4000-8000-000000200462'::uuid, 'a4a4a4a4-0000-4000-8000-000000000414'::uuid, 0),
  ('e8e8e8e8-0000-4000-8000-000000200472'::uuid, 'a4a4a4a4-0000-4000-8000-000000000414'::uuid, 1),
  ('e8e8e8e8-0000-4000-8000-000000200482'::uuid, 'a4a4a4a4-0000-4000-8000-000000000414'::uuid, 2),
  ('e8e8e8e8-0000-4000-8000-000000200492'::uuid, 'a4a4a4a4-0000-4000-8000-000000000414'::uuid, 3),
  ('e8e8e8e8-0000-4000-8000-000000200502'::uuid, 'a4a4a4a4-0000-4000-8000-000000000414'::uuid, 4),
  ('a5a5a5a5-0000-4000-8000-000000000115'::uuid, 'a4a4a4a4-0000-4000-8000-000000000415'::uuid, 0),
  ('a5a5a5a5-0000-4000-8000-000000000116'::uuid, 'a4a4a4a4-0000-4000-8000-000000000415'::uuid, 1),
  ('a5a5a5a5-0000-4000-8000-000000000117'::uuid, 'a4a4a4a4-0000-4000-8000-000000000415'::uuid, 2),
  ('a5a5a5a5-0000-4000-8000-000000000118'::uuid, 'a4a4a4a4-0000-4000-8000-000000000415'::uuid, 3),
  ('a5a5a5a5-0000-4000-8000-000000000119'::uuid, 'a4a4a4a4-0000-4000-8000-000000000415'::uuid, 4),
  ('a5a5a5a5-0000-4000-8000-000000000120'::uuid, 'a4a4a4a4-0000-4000-8000-000000000416'::uuid, 0),
  ('a5a5a5a5-0000-4000-8000-000000000121'::uuid, 'a4a4a4a4-0000-4000-8000-000000000416'::uuid, 1),
  ('a5a5a5a5-0000-4000-8000-000000000122'::uuid, 'a4a4a4a4-0000-4000-8000-000000000416'::uuid, 2),
  ('a5a5a5a5-0000-4000-8000-000000000123'::uuid, 'a4a4a4a4-0000-4000-8000-000000000416'::uuid, 3),
  ('a5a5a5a5-0000-4000-8000-000000000124'::uuid, 'a4a4a4a4-0000-4000-8000-000000000416'::uuid, 4),
  ('e8e8e8e8-0000-4000-8000-000000200463'::uuid, 'a4a4a4a4-0000-4000-8000-000000000417'::uuid, 0),
  ('e8e8e8e8-0000-4000-8000-000000200473'::uuid, 'a4a4a4a4-0000-4000-8000-000000000417'::uuid, 1),
  ('e8e8e8e8-0000-4000-8000-000000200483'::uuid, 'a4a4a4a4-0000-4000-8000-000000000417'::uuid, 2),
  ('e8e8e8e8-0000-4000-8000-000000200493'::uuid, 'a4a4a4a4-0000-4000-8000-000000000417'::uuid, 3),
  ('e8e8e8e8-0000-4000-8000-000000200503'::uuid, 'a4a4a4a4-0000-4000-8000-000000000417'::uuid, 4),
  ('a5a5a5a5-0000-4000-8000-000000000125'::uuid, 'a4a4a4a4-0000-4000-8000-000000000418'::uuid, 0),
  ('a5a5a5a5-0000-4000-8000-000000000126'::uuid, 'a4a4a4a4-0000-4000-8000-000000000418'::uuid, 1),
  ('a5a5a5a5-0000-4000-8000-000000000127'::uuid, 'a4a4a4a4-0000-4000-8000-000000000418'::uuid, 2),
  ('a5a5a5a5-0000-4000-8000-000000000128'::uuid, 'a4a4a4a4-0000-4000-8000-000000000418'::uuid, 3),
  ('a5a5a5a5-0000-4000-8000-000000000129'::uuid, 'a4a4a4a4-0000-4000-8000-000000000418'::uuid, 4),
  ('a5a5a5a5-0000-4000-8000-000000000130'::uuid, 'a4a4a4a4-0000-4000-8000-000000000419'::uuid, 0),
  ('a5a5a5a5-0000-4000-8000-000000000131'::uuid, 'a4a4a4a4-0000-4000-8000-000000000419'::uuid, 1),
  ('a5a5a5a5-0000-4000-8000-000000000132'::uuid, 'a4a4a4a4-0000-4000-8000-000000000419'::uuid, 2),
  ('a5a5a5a5-0000-4000-8000-000000000133'::uuid, 'a4a4a4a4-0000-4000-8000-000000000419'::uuid, 3),
  ('a5a5a5a5-0000-4000-8000-000000000134'::uuid, 'a4a4a4a4-0000-4000-8000-000000000419'::uuid, 4),
  ('a5a5a5a5-0000-4000-8000-000000000135'::uuid, 'a4a4a4a4-0000-4000-8000-000000000420'::uuid, 0),
  ('a5a5a5a5-0000-4000-8000-000000000136'::uuid, 'a4a4a4a4-0000-4000-8000-000000000420'::uuid, 1),
  ('c7c7c7c7-0000-4000-8000-000000000009'::uuid, 'a4a4a4a4-0000-4000-8000-000000000420'::uuid, 2),
  ('a5a5a5a5-0000-4000-8000-000000000137'::uuid, 'a4a4a4a4-0000-4000-8000-000000000420'::uuid, 3),
  ('a5a5a5a5-0000-4000-8000-000000000138'::uuid, 'a4a4a4a4-0000-4000-8000-000000000420'::uuid, 4),
  ('a5a5a5a5-0000-4000-8000-000000000139'::uuid, 'a4a4a4a4-0000-4000-8000-000000000421'::uuid, 0),
  ('a5a5a5a5-0000-4000-8000-000000000140'::uuid, 'a4a4a4a4-0000-4000-8000-000000000421'::uuid, 1),
  ('a5a5a5a5-0000-4000-8000-000000000141'::uuid, 'a4a4a4a4-0000-4000-8000-000000000421'::uuid, 2),
  ('a5a5a5a5-0000-4000-8000-000000000142'::uuid, 'a4a4a4a4-0000-4000-8000-000000000421'::uuid, 3),
  ('a5a5a5a5-0000-4000-8000-000000000143'::uuid, 'a4a4a4a4-0000-4000-8000-000000000421'::uuid, 4)
) AS v(qid, quiz_id, ord) WHERE q.id = v.qid;
UPDATE questoes SET tipo='resposta_digitada', dificuldade='basico', enunciado='Qual o nome do equivalente ao Word no LibreOffice?' WHERE id='e8e8e8e8-0000-4000-8000-000000200063';
DELETE FROM alternativas WHERE questao_id='e8e8e8e8-0000-4000-8000-000000200063';
INSERT INTO alternativas (id,questao_id,texto,correta,ordem) VALUES (gen_random_uuid(),'e8e8e8e8-0000-4000-8000-000000200063','Writer',true,0);
UPDATE questoes SET tipo='resposta_digitada', dificuldade='basico', enunciado='Cite um tipo de ambiente em que o Word e muito usado (ex.: escritorio).' WHERE id='e8e8e8e8-0000-4000-8000-000000200453';
DELETE FROM alternativas WHERE questao_id='e8e8e8e8-0000-4000-8000-000000200453';
INSERT INTO alternativas (id,questao_id,texto,correta,ordem) VALUES (gen_random_uuid(),'e8e8e8e8-0000-4000-8000-000000200453','escritorio',true,0);
UPDATE questoes SET tipo='resposta_digitada', dificuldade='basico', enunciado='O Word e o software mais popular de edicao de qual tipo de conteudo?' WHERE id='e8e8e8e8-0000-4000-8000-000000200463';
DELETE FROM alternativas WHERE questao_id='e8e8e8e8-0000-4000-8000-000000200463';
INSERT INTO alternativas (id,questao_id,texto,correta,ordem) VALUES (gen_random_uuid(),'e8e8e8e8-0000-4000-8000-000000200463','texto',true,0);
UPDATE questoes SET tipo='resposta_digitada', dificuldade='basico', enunciado='Qual a extensao padrao dos documentos atuais do Word?' WHERE id='e8e8e8e8-0000-4000-8000-000000200473';
DELETE FROM alternativas WHERE questao_id='e8e8e8e8-0000-4000-8000-000000200473';
INSERT INTO alternativas (id,questao_id,texto,correta,ordem) VALUES (gen_random_uuid(),'e8e8e8e8-0000-4000-8000-000000200473','.docx',true,0);
UPDATE questoes SET tipo='resposta_digitada', dificuldade='basico', enunciado='Qual o atalho de teclado para negrito no Word?' WHERE id='e8e8e8e8-0000-4000-8000-000000200173';
DELETE FROM alternativas WHERE questao_id='e8e8e8e8-0000-4000-8000-000000200173';
INSERT INTO alternativas (id,questao_id,texto,correta,ordem) VALUES (gen_random_uuid(),'e8e8e8e8-0000-4000-8000-000000200173','Ctrl+B',true,0);
INSERT INTO alternativas (id,questao_id,texto,correta,ordem) VALUES (gen_random_uuid(),'e8e8e8e8-0000-4000-8000-000000200173','Ctrl + B',true,1),(gen_random_uuid(),'e8e8e8e8-0000-4000-8000-000000200173','B',true,2);
UPDATE questoes SET tipo='resposta_digitada', dificuldade='basico', enunciado='Qual o atalho padrao de negrito na maioria dos editores?' WHERE id='e8e8e8e8-0000-4000-8000-000000200183';
DELETE FROM alternativas WHERE questao_id='e8e8e8e8-0000-4000-8000-000000200183';
INSERT INTO alternativas (id,questao_id,texto,correta,ordem) VALUES (gen_random_uuid(),'e8e8e8e8-0000-4000-8000-000000200183','Ctrl+B',true,0);
INSERT INTO alternativas (id,questao_id,texto,correta,ordem) VALUES (gen_random_uuid(),'e8e8e8e8-0000-4000-8000-000000200183','Ctrl + B',true,1),(gen_random_uuid(),'e8e8e8e8-0000-4000-8000-000000200183','B',true,2);
UPDATE questoes SET tipo='resposta_digitada', dificuldade='basico', enunciado='Kerning no Word ajusta o espaco entre o que?' WHERE id='e8e8e8e8-0000-4000-8000-000000200413';
DELETE FROM alternativas WHERE questao_id='e8e8e8e8-0000-4000-8000-000000200413';
INSERT INTO alternativas (id,questao_id,texto,correta,ordem) VALUES (gen_random_uuid(),'e8e8e8e8-0000-4000-8000-000000200413','caracteres',true,0);
UPDATE questoes SET tipo='resposta_digitada', dificuldade='basico', enunciado='Vincular ao Anterior no cabecalho liga a secao atual a qual secao?' WHERE id='e8e8e8e8-0000-4000-8000-000000200423';
DELETE FROM alternativas WHERE questao_id='e8e8e8e8-0000-4000-8000-000000200423';
INSERT INTO alternativas (id,questao_id,texto,correta,ordem) VALUES (gen_random_uuid(),'e8e8e8e8-0000-4000-8000-000000200423','anterior',true,0);
UPDATE questoes SET tipo='resposta_digitada', dificuldade='basico', enunciado='Cite um exemplo de propriedade do documento (ex.: autor).' WHERE id='e8e8e8e8-0000-4000-8000-000000200343';
DELETE FROM alternativas WHERE questao_id='e8e8e8e8-0000-4000-8000-000000200343';
INSERT INTO alternativas (id,questao_id,texto,correta,ordem) VALUES (gen_random_uuid(),'e8e8e8e8-0000-4000-8000-000000200343','autor',true,0);
UPDATE questoes SET tipo='resposta_digitada', dificuldade='basico' WHERE id='e8e8e8e8-0000-4000-8000-000000200062' AND tipo IN ('complete_lacuna','resposta_digitada');
DELETE FROM alternativas WHERE questao_id='e8e8e8e8-0000-4000-8000-000000200062' AND correta=false;
UPDATE questoes SET tipo='resposta_digitada', dificuldade='basico' WHERE id='e8e8e8e8-0000-4000-8000-000000200172' AND tipo IN ('complete_lacuna','resposta_digitada');
DELETE FROM alternativas WHERE questao_id='e8e8e8e8-0000-4000-8000-000000200172' AND correta=false;
UPDATE questoes SET tipo='resposta_digitada', dificuldade='basico' WHERE id='e8e8e8e8-0000-4000-8000-000000200182' AND tipo IN ('complete_lacuna','resposta_digitada');
DELETE FROM alternativas WHERE questao_id='e8e8e8e8-0000-4000-8000-000000200182' AND correta=false;
UPDATE questoes SET tipo='resposta_digitada', dificuldade='basico' WHERE id='e8e8e8e8-0000-4000-8000-000000200472' AND tipo IN ('complete_lacuna','resposta_digitada');
DELETE FROM alternativas WHERE questao_id='e8e8e8e8-0000-4000-8000-000000200472' AND correta=false;
UPDATE questoes SET tipo='resposta_digitada', dificuldade='basico' WHERE id='e8e8e8e8-0000-4000-8000-000000200132' AND tipo IN ('complete_lacuna','resposta_digitada');
DELETE FROM alternativas WHERE questao_id='e8e8e8e8-0000-4000-8000-000000200132' AND correta=false;
UPDATE questoes SET tipo='resposta_digitada', dificuldade='basico' WHERE id='e8e8e8e8-0000-4000-8000-000000200212' AND tipo IN ('complete_lacuna','resposta_digitada');
DELETE FROM alternativas WHERE questao_id='e8e8e8e8-0000-4000-8000-000000200212' AND correta=false;
UPDATE questoes SET tipo='resposta_digitada', dificuldade='basico' WHERE id='e8e8e8e8-0000-4000-8000-000000200402' AND tipo IN ('complete_lacuna','resposta_digitada');
DELETE FROM alternativas WHERE questao_id='e8e8e8e8-0000-4000-8000-000000200402' AND correta=false;
UPDATE questoes SET tipo='resposta_digitada', dificuldade='basico' WHERE id='c7c7c7c7-0000-4000-8000-000000000007' AND tipo IN ('complete_lacuna','resposta_digitada');
DELETE FROM alternativas WHERE questao_id='c7c7c7c7-0000-4000-8000-000000000007' AND correta=false;
UPDATE questoes SET tipo='resposta_digitada', dificuldade='basico' WHERE id='e8e8e8e8-0000-4000-8000-000000200452' AND tipo IN ('complete_lacuna','resposta_digitada');
DELETE FROM alternativas WHERE questao_id='e8e8e8e8-0000-4000-8000-000000200452' AND correta=false;
UPDATE questoes SET tipo='resposta_digitada', dificuldade='basico' WHERE id='e8e8e8e8-0000-4000-8000-000000200122' AND tipo IN ('complete_lacuna','resposta_digitada');
DELETE FROM alternativas WHERE questao_id='e8e8e8e8-0000-4000-8000-000000200122' AND correta=false;
UPDATE questoes SET tipo='resposta_digitada', dificuldade='basico' WHERE id='e8e8e8e8-0000-4000-8000-000000200232' AND tipo IN ('complete_lacuna','resposta_digitada');
DELETE FROM alternativas WHERE questao_id='e8e8e8e8-0000-4000-8000-000000200232' AND correta=false;
UPDATE questoes SET tipo='resposta_digitada', dificuldade='basico' WHERE id='e8e8e8e8-0000-4000-8000-000000200482' AND tipo IN ('complete_lacuna','resposta_digitada');
DELETE FROM alternativas WHERE questao_id='e8e8e8e8-0000-4000-8000-000000200482' AND correta=false;

UPDATE alternativas SET texto = 'Apenas cria slides e animacoes, como o PowerPoint'
WHERE questao_id = 'a5a5a5a5-0000-4000-8000-000000000107' AND correta = false AND ordem = 1;
UPDATE alternativas SET texto = 'Serve so para editar planilhas e graficos financeiros'
WHERE questao_id = 'a5a5a5a5-0000-4000-8000-000000000107' AND correta = false AND ordem = 2;
UPDATE alternativas SET texto = 'E um antivirus que protege arquivos .docx'
WHERE questao_id = 'a5a5a5a5-0000-4000-8000-000000000107' AND correta = false AND ordem = 3;
UPDATE alternativas SET texto = 'Ctrl + N'
WHERE questao_id = 'a5a5a5a5-0000-4000-8000-000000000112' AND correta = false AND ordem = 1;
UPDATE alternativas SET texto = 'Ctrl + I'
WHERE questao_id = 'a5a5a5a5-0000-4000-8000-000000000112' AND correta = false AND ordem = 2;
UPDATE alternativas SET texto = 'Alt + B'
WHERE questao_id = 'a5a5a5a5-0000-4000-8000-000000000112' AND correta = false AND ordem = 3;
UPDATE alternativas SET texto = 'Ctrl + Shift + S'
WHERE questao_id = 'e8e8e8e8-0000-4000-8000-000000200171' AND correta = false AND ordem = 1;
UPDATE alternativas SET texto = 'Ctrl + N'
WHERE questao_id = 'e8e8e8e8-0000-4000-8000-000000200171' AND correta = false AND ordem = 2;
UPDATE alternativas SET texto = 'Ctrl + Shift + B'
WHERE questao_id = 'e8e8e8e8-0000-4000-8000-000000200171' AND correta = false AND ordem = 3;
