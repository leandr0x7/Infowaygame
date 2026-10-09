-- Catálogo da loja expandida (idempotente: roda de novo sem duplicar; atualiza nome/preço/payload).
-- Colunas: slug, nome, descricao, tipo, preco_moedas, payload, ordem, raridade, requisito
INSERT INTO public.loja_itens (slug, nome, descricao, tipo, preco_moedas, payload, ordem, raridade, requisito) VALUES
-- ── Molduras do avatar ──
('moldura_neon_roxa','Neon Roxo','Anel roxo brilhante ao redor do avatar.','moldura',70,'{"cssClass":"moldura-neon-roxa"}',24,'raro',NULL),
('moldura_neon_rosa','Neon Rosa','Anel rosa neon ao redor do avatar.','moldura',70,'{"cssClass":"moldura-neon-rosa"}',25,'raro',NULL),
('moldura_gelo','Gelo','Anel azul gelado com brilho frio.','moldura',85,'{"cssClass":"moldura-gelo"}',26,'raro',NULL),
('moldura_fogo','Fogo (animada)','Chamas pulsando em volta do avatar.','moldura',130,'{"cssClass":"moldura-fogo"}',27,'epico',NULL),
('moldura_arco_iris','Arco-íris (animada)','Cores girando em volta da foto.','moldura',150,'{"cssClass":"moldura-arco-iris"}',28,'epico',NULL),
('moldura_raio','Raio (animada)','Descargas elétricas piscando no anel.','moldura',180,'{"cssClass":"moldura-raio"}',29,'epico',NULL),
('moldura_diamante','Diamante','Anel cristalino com reflexo.','moldura',220,'{"cssClass":"moldura-diamante"}',30,'epico',NULL),
('moldura_lendaria','Lendária (animada)','Anel dourado pulsando, só para quem joga muito.','moldura',320,'{"cssClass":"moldura-lendaria"}',31,'lendario',NULL),
-- ── Medalhas de nível ──
('medalha_nivel_5','Medalha Nível 5','Mostra que você chegou ao nível 5.','medalha',30,'{"icone":"🥉","cor":"#b45309","rotulo":"Nv 5"}',40,'comum','{"nivel":5}'),
('medalha_nivel_10','Medalha Nível 10','Mostra que você chegou ao nível 10.','medalha',60,'{"icone":"🥈","cor":"#cbd5e1","rotulo":"Nv 10"}',41,'raro','{"nivel":10}'),
('medalha_nivel_20','Medalha Nível 20','Mostra que você chegou ao nível 20.','medalha',120,'{"icone":"🥇","cor":"#facc15","rotulo":"Nv 20"}',42,'raro','{"nivel":20}'),
('medalha_nivel_30','Medalha Nível 30','Mostra que você chegou ao nível 30.','medalha',200,'{"icone":"💎","cor":"#67e8f9","rotulo":"Nv 30"}',43,'epico','{"nivel":30}'),
('medalha_nivel_40','Medalha Nível 40','Mostra que você chegou ao nível 40.','medalha',300,'{"icone":"👑","cor":"#fbbf24","rotulo":"Nv 40"}',44,'epico','{"nivel":40}'),
('medalha_nivel_50','Medalha Nível 50','Para poucos: nível 50.','medalha',400,'{"icone":"🏆","cor":"#f472b6","rotulo":"Nv 50"}',45,'lendario','{"nivel":50}'),
-- ── Medalhas de ofensiva ──
('medalha_ofensiva_3','Ofensiva 3 dias','3 dias seguidos estudando.','medalha',25,'{"icone":"🔥","cor":"#fb923c","rotulo":"3 dias"}',46,'comum','{"ofensiva":3}'),
('medalha_ofensiva_7','Ofensiva 7 dias','Uma semana inteira de ofensiva.','medalha',50,'{"icone":"🔥","cor":"#f97316","rotulo":"7 dias"}',47,'comum','{"ofensiva":7}'),
('medalha_ofensiva_14','Ofensiva 14 dias','Duas semanas sem falhar.','medalha',90,'{"icone":"⚡","cor":"#facc15","rotulo":"14 dias"}',48,'raro','{"ofensiva":14}'),
('medalha_ofensiva_30','Ofensiva 30 dias','Um mês de dedicação.','medalha',160,'{"icone":"🌋","cor":"#ef4444","rotulo":"30 dias"}',49,'raro','{"ofensiva":30}'),
('medalha_ofensiva_60','Ofensiva 60 dias','Dois meses sem parar.','medalha',260,'{"icone":"☄️","cor":"#a78bfa","rotulo":"60 dias"}',50,'epico','{"ofensiva":60}'),
('medalha_ofensiva_100','Ofensiva 100 dias','Lendário: 100 dias seguidos.','medalha',500,'{"icone":"🌟","cor":"#fde047","rotulo":"100 dias"}',51,'lendario','{"ofensiva":100}'),
-- ── Medalhas da Arena ──
('medalha_arena_1000','Guerreiro da Arena','Chegue a 1.000 PA na temporada.','medalha',150,'{"icone":"⚔️","cor":"#f87171","rotulo":"1.000 PA"}',52,'raro','{"arena_pa":1000}'),
('medalha_arena_2000','Elite da Arena','Chegue a 2.000 PA na temporada.','medalha',280,'{"icone":"🛡️","cor":"#c084fc","rotulo":"2.000 PA"}',53,'epico','{"arena_pa":2000}'),
-- ── Títulos (aparecem sob o nome) ──
('tag_top1_arena','Top 1 da Arena','Título para quem domina o ranking.','tag',250,'{"texto":"Top 1 da Arena","tone":"gold"}',14,'epico','{"arena_pa":2000}'),
('tag_lenda_trilhas','Lenda das Trilhas','Título de quem já rodou boa parte do curso.','tag',200,'{"texto":"Lenda das Trilhas","tone":"violet"}',15,'epico','{"nivel":15}'),
('tag_mestre_excel','Mestre do Excel','Fórmulas não têm segredo.','tag',70,'{"texto":"Mestre do Excel","tone":"green"}',16,'comum',NULL),
('tag_rei_word','Rei do Word','Parágrafos, estilos e sumários.','tag',70,'{"texto":"Rei do Word","tone":"sky"}',17,'comum',NULL),
('tag_mestre_slides','Mestre dos Slides','Apresentações impecáveis.','tag',70,'{"texto":"Mestre dos Slides","tone":"orange"}',18,'comum',NULL),
('tag_guardiao_digital','Guardião Digital','Segurança em primeiro lugar.','tag',70,'{"texto":"Guardião Digital","tone":"red"}',19,'comum',NULL),
('tag_campeao_copa','Campeão da Copa','Para quem venceu um campeonato.','tag',150,'{"texto":"Campeão da Copa","tone":"gold"}',20,'raro',NULL),
('tag_imbativel','Imbatível','Quem passa de 1.000 PA.','tag',120,'{"texto":"Imbatível","tone":"rose"}',21,'raro','{"arena_pa":1000}'),
('tag_relampago','Relâmpago','Respostas rápidas.','tag',60,'{"texto":"Relâmpago","tone":"sky"}',22,'comum',NULL),
('tag_sabio','Sábio','Quem estuda de verdade.','tag',60,'{"texto":"Sábio","tone":"violet"}',23,'comum',NULL),
('tag_fera_duelos','Fera dos Duelos','Ninguém ganha dele no 1x1.','tag',90,'{"texto":"Fera dos Duelos","tone":"red"}',24,'raro',NULL),
('tag_lenda_arena','Lenda da Arena','Reservado a quem passa de 5.000 PA.','tag',400,'{"texto":"Lenda da Arena","tone":"white"}',25,'lendario','{"arena_pa":5000}'),
-- ── Efeitos no nome ──
('nome_fogo','Nome em Chamas','Seu nome pegando fogo.','efeito_nome',100,'{"classe":"nome-fogo"}',70,'raro',NULL),
('nome_gelo','Nome Congelado','Brilho gelado no nome.','efeito_nome',90,'{"classe":"nome-gelo"}',71,'raro',NULL),
('nome_neon','Nome Neon','Letras neon pulsando.','efeito_nome',90,'{"classe":"nome-neon"}',72,'raro',NULL),
('nome_arco_iris','Nome Arco-íris','Cores deslizando pelo nome.','efeito_nome',140,'{"classe":"nome-arco-iris"}',73,'epico',NULL),
('nome_ouro','Nome de Ouro','Brilho dourado que passa pelo nome.','efeito_nome',120,'{"classe":"nome-ouro"}',74,'epico',NULL),
('nome_raio','Nome Elétrico','Faíscas piscando no nome.','efeito_nome',160,'{"classe":"nome-raio"}',75,'epico',NULL),
('nome_sombra','Nome Sombrio','Aura escura e misteriosa.','efeito_nome',80,'{"classe":"nome-sombra"}',76,'comum',NULL),
('nome_matrix','Nome Matrix','Verde digital.','efeito_nome',110,'{"classe":"nome-matrix"}',77,'raro',NULL),
-- ── Banners de perfil: estáticos ──
('banner_flores','Flores de Cerejeira','Banner com flores caindo suavemente.','banner',60,'{"estilo":"flores","animado":false}',80,'comum',NULL),
('banner_jardim','Jardim Colorido','Banner com flores coloridas.','banner',60,'{"estilo":"jardim","animado":false}',81,'comum',NULL),
('banner_teia','Teia Vermelha','Teia de aranha em vermelho e azul.','banner',90,'{"estilo":"teia","animado":false}',82,'raro',NULL),
('banner_metropole','Metrópole Noturna','Skyline de uma cidade de super-heróis.','banner',90,'{"estilo":"metropole","animado":false}',83,'raro',NULL),
('banner_galaxia','Galáxia','Céu cheio de estrelas e nebulosa.','banner',100,'{"estilo":"galaxia","animado":false}',84,'raro',NULL),
('banner_por_do_sol','Pôr do Sol','Horizonte laranja e roxo.','banner',70,'{"estilo":"por_do_sol","animado":false}',85,'comum',NULL),
('banner_floresta','Floresta Encantada','Árvores e névoa verde.','banner',70,'{"estilo":"floresta","animado":false}',86,'comum',NULL),
-- ── Banners de perfil: animados ──
('banner_raios','Tempestade de Raios','Raios realistas acendendo no banner.','banner',220,'{"estilo":"raios","animado":true}',87,'epico',NULL),
('banner_aurora','Aurora Boreal','Luzes verdes e roxas ondulando.','banner',180,'{"estilo":"aurora","animado":true}',88,'epico',NULL),
('banner_neon','Luzes Neon','Luzes coloridas se movendo e trocando.','banner',160,'{"estilo":"neon","animado":true}',89,'epico',NULL),
('banner_estrelas','Estrelas Cadentes','Estrelas riscando o céu.','banner',150,'{"estilo":"estrelas","animado":true}',90,'raro',NULL),
('banner_fogo','Fornalha','Brasas e chamas subindo.','banner',200,'{"estilo":"fogo","animado":true}',91,'epico',NULL),
('banner_ondas','Ondas do Mar','Ondas em movimento contínuo.','banner',140,'{"estilo":"ondas","animado":true}',92,'raro',NULL),
('banner_nebulosa','Nebulosa Viva','Cores mudando em transição suave.','banner',170,'{"estilo":"nebulosa","animado":true}',93,'epico',NULL),
-- ── Boosts ──
('boost_x2_3','Dobro de PA · 3 partidas','Os pontos que você GANHA na Ranqueada valem o dobro em 3 rodadas.','boost',90,'{"efeito":"mult_pa","fator":2,"partidas":3}',5,'raro',NULL),
('boost_x2_5','Dobro de PA · 5 partidas','Pontos ganhos valem o dobro em 5 rodadas.','boost',140,'{"efeito":"mult_pa","fator":2,"partidas":5}',6,'raro',NULL),
('boost_x3_3','Triplo de PA · 3 partidas','Pontos ganhos valem o triplo em 3 rodadas.','boost',220,'{"efeito":"mult_pa","fator":3,"partidas":3}',7,'epico',NULL),
('escudo_30','Escudo de PA · 30 min','Por 30 minutos, errar na Ranqueada não tira nenhum ponto.','boost',70,'{"efeito":"escudo_pa","minutos":30}',8,'raro',NULL),
('escudo_60','Escudo de PA · 1 hora','Por 1 hora, errar na Ranqueada não tira nenhum ponto.','boost',120,'{"efeito":"escudo_pa","minutos":60}',9,'epico',NULL),
-- ── Baús de sorteio ──
('bau_bronze','Baú de Bronze','Pode vir nada, suas moedas de volta, mais moedas ou um item.','bau',60,
 '{"premios":[{"peso":18,"tipo":"nada"},{"peso":22,"tipo":"moedas","x_preco":1},{"peso":14,"tipo":"moedas","min":70,"max":110},{"peso":28,"tipo":"item","raridade":"comum"},{"peso":9,"tipo":"item","raridade":"raro"},{"peso":9,"tipo":"boost","slug":"escudo_30"}]}',2,'comum',NULL),
('bau_prata','Baú de Prata','Chance maior de itens raros.','bau',150,
 '{"premios":[{"peso":10,"tipo":"nada"},{"peso":20,"tipo":"moedas","x_preco":1},{"peso":20,"tipo":"moedas","min":180,"max":300},{"peso":18,"tipo":"item","raridade":"comum"},{"peso":22,"tipo":"item","raridade":"raro"},{"peso":6,"tipo":"item","raridade":"epico"},{"peso":4,"tipo":"boost","slug":"boost_x2_3"}]}',3,'raro',NULL),
('bau_ouro','Baú de Ouro','Itens épicos e prêmios grandes.','bau',350,
 '{"premios":[{"peso":6,"tipo":"nada"},{"peso":14,"tipo":"moedas","x_preco":1},{"peso":20,"tipo":"moedas","min":400,"max":700},{"peso":28,"tipo":"item","raridade":"raro"},{"peso":24,"tipo":"item","raridade":"epico"},{"peso":3,"tipo":"item","raridade":"lendario"},{"peso":5,"tipo":"boost","slug":"boost_x2_5"}]}',4,'epico',NULL),
('bau_lendario','Baú Lendário','O melhor sorteio: itens épicos e lendários.','bau',800,
 '{"premios":[{"peso":3,"tipo":"nada"},{"peso":10,"tipo":"moedas","x_preco":1},{"peso":25,"tipo":"moedas","min":900,"max":1600},{"peso":40,"tipo":"item","raridade":"epico"},{"peso":17,"tipo":"item","raridade":"lendario"},{"peso":5,"tipo":"boost","slug":"boost_x3_3"}]}',5,'lendario',NULL)
ON CONFLICT (slug) DO UPDATE SET nome = EXCLUDED.nome, descricao = EXCLUDED.descricao, tipo = EXCLUDED.tipo,
  preco_moedas = EXCLUDED.preco_moedas, payload = EXCLUDED.payload, ordem = EXCLUDED.ordem,
  raridade = EXCLUDED.raridade, requisito = EXCLUDED.requisito;

-- Boosts ativos do aluno (para o aviso na Arena)
CREATE OR REPLACE FUNCTION public.meus_boosts_ativos()
RETURNS jsonb LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT jsonb_build_object(
    'mult_fator', CASE WHEN mult_pa_partidas > 0 THEN mult_pa_fator ELSE 1 END,
    'mult_partidas', mult_pa_partidas,
    'escudo_ate', CASE WHEN escudo_pa_ate > now() THEN escudo_pa_ate END)
  FROM profiles WHERE id = auth.uid()
$$;
REVOKE ALL ON FUNCTION public.meus_boosts_ativos() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.meus_boosts_ativos() TO authenticated;
