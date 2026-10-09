-- Loja por mérito: medalhas/títulos só para quem conquistou (trilhas concluídas, patente Lendário,
-- Top 1 da Arena, campeonatos, duelos), preços mais altos, molduras com formas, 20 banners animados
-- e baús mostrando a quantidade de moedas na roleta.

-- ── Marcos históricos da Arena (ficam gravados mesmo se a pessoa cair depois) ─
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS lendario_alcancado_em TIMESTAMPTZ;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS top1_arena_em TIMESTAMPTZ;

CREATE OR REPLACE FUNCTION public.arena_registrar_marcos()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  -- 1º lugar da temporada com pelo menos 1.000 PA = Top 1; com 10.000 PA = patente Lendário
  IF NOT EXISTS (
    SELECT 1 FROM arena_ranking ar JOIN profiles p ON p.id = ar.profile_id
    WHERE ar.temporada_id = NEW.temporada_id AND ar.profile_id <> NEW.profile_id
      AND ar.pontos_temporada > NEW.pontos_temporada AND p.role IN ('student', 'teacher', 'admin')
  ) THEN
    UPDATE profiles SET
      top1_arena_em = coalesce(top1_arena_em, now()),
      lendario_alcancado_em = CASE WHEN NEW.pontos_temporada >= 10000 THEN coalesce(lendario_alcancado_em, now()) ELSE lendario_alcancado_em END
    WHERE id = NEW.profile_id
      AND (top1_arena_em IS NULL OR (NEW.pontos_temporada >= 10000 AND lendario_alcancado_em IS NULL));
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_arena_registrar_marcos ON public.arena_ranking;
CREATE TRIGGER trg_arena_registrar_marcos
  AFTER INSERT OR UPDATE OF pontos_temporada ON public.arena_ranking
  FOR EACH ROW WHEN (NEW.pontos_temporada >= 1000)
  EXECUTE FUNCTION public.arena_registrar_marcos();

-- Quem já foi 1º (ou Lendário) em alguma temporada
UPDATE public.profiles p SET
  top1_arena_em = coalesce(p.top1_arena_em, now()),
  lendario_alcancado_em = CASE WHEN x.pts >= 10000 THEN coalesce(p.lendario_alcancado_em, now()) ELSE p.lendario_alcancado_em END
FROM (
  SELECT DISTINCT ON (ar.temporada_id) ar.profile_id, ar.pontos_temporada AS pts
  FROM public.arena_ranking ar JOIN public.profiles pp ON pp.id = ar.profile_id
  WHERE pp.role IN ('student', 'teacher', 'admin')
  ORDER BY ar.temporada_id, ar.pontos_temporada DESC
) x
WHERE p.id = x.profile_id AND x.pts >= 1000;

-- ── Progresso / requisitos ──────────────────────────────────────────────────
CREATE OR REPLACE FUNCTION public.loja_progresso(p_profile_id uuid)
RETURNS jsonb LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  WITH tr AS (
    SELECT coalesce(jsonb_agg(DISTINCT pt.slug), '[]'::jsonb) AS slugs, count(DISTINCT pt.slug)::int AS n
    FROM progresso_trilhas pt JOIN trilhas t ON t.id = pt.trilha_id AND t.ativo = true
    WHERE pt.profile_id = p_profile_id AND pt.total_licoes > 0 AND pt.percentual >= 100
  )
  SELECT jsonb_build_object(
    'nivel', 1 + floor(greatest(0, coalesce(p.xp_total, 0)) / 100.0)::int,
    'ofensiva', coalesce((SELECT greatest(coalesce(recorde_dias, 0), coalesce(dias_consecutivos, 0)) FROM streaks WHERE profile_id = p_profile_id), 0),
    'arena_pa', coalesce((
      SELECT greatest(0, ar.pontos_temporada) FROM arena_ranking ar
      JOIN arena_temporadas t ON t.id = ar.temporada_id AND t.ativa = true
      WHERE ar.profile_id = p_profile_id LIMIT 1), 0),
    'trilhas', (SELECT slugs FROM tr),
    'trilhas_concluidas', (SELECT n FROM tr),
    'lendario', p.lendario_alcancado_em IS NOT NULL,
    'top1_arena', p.top1_arena_em IS NOT NULL,
    'campeao', (SELECT count(DISTINCT c.id)::int FROM campeonato c
                JOIN campeonato_inscritos i ON i.campeonato_id = c.id AND i.entrada_id = c.campeao
                WHERE i.profile_id = p_profile_id),
    'duelos_vencidos', (SELECT count(*)::int FROM duelo_salas WHERE vencedor_id = p_profile_id))
  FROM profiles p WHERE p.id = p_profile_id;
$$;

CREATE OR REPLACE FUNCTION public.loja_requisito_ok(p_profile_id uuid, p_req jsonb)
RETURNS boolean LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = public AS $$
DECLARE pr jsonb;
BEGIN
  IF p_req IS NULL OR p_req = '{}'::jsonb THEN RETURN true; END IF;
  pr := coalesce(public.loja_progresso(p_profile_id), '{}'::jsonb);
  RETURN (p_req->>'nivel' IS NULL OR coalesce((pr->>'nivel')::int, 0) >= (p_req->>'nivel')::int)
     AND (p_req->>'ofensiva' IS NULL OR coalesce((pr->>'ofensiva')::int, 0) >= (p_req->>'ofensiva')::int)
     AND (p_req->>'arena_pa' IS NULL OR coalesce((pr->>'arena_pa')::int, 0) >= (p_req->>'arena_pa')::int)
     AND (p_req->>'trilhas_concluidas' IS NULL OR coalesce((pr->>'trilhas_concluidas')::int, 0) >= (p_req->>'trilhas_concluidas')::int)
     AND (p_req->>'trilha' IS NULL OR coalesce(pr->'trilhas', '[]'::jsonb) ? (p_req->>'trilha'))
     AND (coalesce((p_req->>'lendario')::boolean, false) = false OR coalesce((pr->>'lendario')::boolean, false))
     AND (coalesce((p_req->>'top1_arena')::boolean, false) = false OR coalesce((pr->>'top1_arena')::boolean, false))
     AND (p_req->>'campeao' IS NULL OR coalesce((pr->>'campeao')::int, 0) >= (p_req->>'campeao')::int)
     AND (p_req->>'duelos_vencidos' IS NULL OR coalesce((pr->>'duelos_vencidos')::int, 0) >= (p_req->>'duelos_vencidos')::int);
END;
$$;

-- ── Baú: itens de mérito não saem no sorteio; a roleta mostra quantas moedas ─
CREATE OR REPLACE FUNCTION public.abrir_bau(p_item_id uuid)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
  v_uid UUID := auth.uid(); v_bau loja_itens%ROWTYPE;
  v_premios jsonb; v_total numeric := 0; v_r numeric; v_acum numeric := 0; v_e jsonb; v_sel jsonb;
  v_it loja_itens%ROWTYPE; v_valor int; v_res jsonb; v_tira jsonb := '[]'::jsonb; v_i int; v_x jsonb; v_x2 loja_itens%ROWTYPE;
BEGIN
  IF v_uid IS NULL THEN RAISE EXCEPTION 'Não autenticado'; END IF;
  SELECT * INTO v_bau FROM loja_itens WHERE id = p_item_id AND tipo = 'bau';
  IF NOT FOUND THEN RAISE EXCEPTION 'Baú não encontrado'; END IF;
  v_premios := v_bau.payload->'premios';

  UPDATE loja_inventario SET quantidade = quantidade - 1
  WHERE profile_id = v_uid AND item_id = p_item_id AND quantidade > 0;
  IF NOT FOUND THEN RAISE EXCEPTION 'Você não tem este baú'; END IF;

  FOR v_e IN SELECT * FROM jsonb_array_elements(v_premios) LOOP v_total := v_total + (v_e->>'peso')::numeric; END LOOP;
  v_r := random() * v_total;
  FOR v_e IN SELECT * FROM jsonb_array_elements(v_premios) LOOP
    v_acum := v_acum + (v_e->>'peso')::numeric;
    IF v_r <= v_acum THEN v_sel := v_e; EXIT; END IF;
  END LOOP;
  v_sel := coalesce(v_sel, v_premios->0);

  IF v_sel->>'tipo' = 'nada' THEN
    v_res := jsonb_build_object('tipo', 'nada', 'rotulo', 'O baú estava vazio…', 'icone', '💨');
  ELSIF v_sel->>'tipo' = 'moedas' THEN
    IF v_sel ? 'x_preco' THEN v_valor := round(v_bau.preco_moedas * (v_sel->>'x_preco')::numeric)::int;
    ELSE v_valor := (v_sel->>'min')::int + floor(random() * ((v_sel->>'max')::int - (v_sel->>'min')::int + 1))::int; END IF;
    UPDATE profiles SET moedas = moedas + v_valor WHERE id = v_uid;
    v_res := jsonb_build_object('tipo', 'moedas', 'valor', v_valor, 'rotulo', '+' || v_valor || ' moedas', 'icone', '🪙',
      'devolveu', v_sel ? 'x_preco');
  ELSIF v_sel->>'tipo' = 'boost' THEN
    SELECT * INTO v_it FROM loja_itens WHERE slug = v_sel->>'slug' AND tipo = 'boost';
    IF FOUND THEN
      INSERT INTO loja_inventario (profile_id, item_id, quantidade) VALUES (v_uid, v_it.id, 1)
      ON CONFLICT (profile_id, item_id) DO UPDATE SET quantidade = loja_inventario.quantidade + 1;
      v_res := jsonb_build_object('tipo', 'boost', 'item_id', v_it.id, 'rotulo', v_it.nome,
        'icone', CASE WHEN v_it.payload->>'efeito' = 'escudo_pa' THEN '🛡️' ELSE '⚡' END, 'raridade', v_it.raridade);
    ELSE
      v_valor := greatest(50, round(v_bau.preco_moedas * 0.5)::int);
      UPDATE profiles SET moedas = moedas + v_valor WHERE id = v_uid;
      v_res := jsonb_build_object('tipo', 'moedas', 'valor', v_valor, 'rotulo', '+' || v_valor || ' moedas', 'icone', '🪙');
    END IF;
  ELSE -- item cosmético por raridade, que o aluno ainda não tenha e que não seja de mérito
    SELECT * INTO v_it FROM loja_itens i
    WHERE i.ativo AND i.tipo IN ('tag','moldura','medalha','efeito_nome','banner') AND i.requisito IS NULL
      AND i.raridade = coalesce(v_sel->>'raridade', 'comum')
      AND NOT EXISTS (SELECT 1 FROM loja_compras c WHERE c.profile_id = v_uid AND c.item_id = i.id)
    ORDER BY random() LIMIT 1;
    IF FOUND THEN
      INSERT INTO loja_compras (profile_id, item_id) VALUES (v_uid, v_it.id) ON CONFLICT DO NOTHING;
      v_res := jsonb_build_object('tipo', 'item', 'item_id', v_it.id, 'item_tipo', v_it.tipo, 'rotulo', v_it.nome,
        'icone', '🎁', 'raridade', v_it.raridade, 'payload', v_it.payload);
    ELSE
      v_valor := greatest(50, round(v_bau.preco_moedas * 0.6)::int);
      UPDATE profiles SET moedas = moedas + v_valor WHERE id = v_uid;
      v_res := jsonb_build_object('tipo', 'moedas', 'valor', v_valor, 'rotulo', '+' || v_valor || ' moedas (você já tem tudo dessa raridade!)', 'icone', '🪙');
    END IF;
  END IF;

  -- Fita da roleta: 30 casas sorteadas (moedas com a quantidade), o prêmio real fica na casa 24
  FOR v_i IN 0 .. 29 LOOP
    IF v_i = 24 THEN v_tira := v_tira || jsonb_build_array(v_res); CONTINUE; END IF;
    v_e := v_premios -> floor(random() * jsonb_array_length(v_premios))::int;
    IF v_e->>'tipo' = 'nada' THEN v_x := jsonb_build_object('tipo','nada','rotulo','Nada','icone','💨');
    ELSIF v_e->>'tipo' = 'moedas' THEN
      IF v_e ? 'x_preco' THEN v_valor := round(v_bau.preco_moedas * (v_e->>'x_preco')::numeric)::int;
      ELSE v_valor := (v_e->>'min')::int + floor(random() * ((v_e->>'max')::int - (v_e->>'min')::int + 1))::int; END IF;
      v_x := jsonb_build_object('tipo','moedas','rotulo', '+' || v_valor || ' moedas','icone','🪙','valor', v_valor);
    ELSIF v_e->>'tipo' = 'boost' THEN
      SELECT * INTO v_x2 FROM loja_itens WHERE slug = v_e->>'slug';
      v_x := jsonb_build_object('tipo','boost','rotulo', coalesce(v_x2.nome, 'Boost'),'icone','⚡','raridade', coalesce(v_x2.raridade, 'raro'));
    ELSE
      SELECT * INTO v_x2 FROM loja_itens WHERE ativo AND tipo IN ('tag','moldura','medalha','efeito_nome','banner')
        AND requisito IS NULL AND raridade = coalesce(v_e->>'raridade','comum') ORDER BY random() LIMIT 1;
      v_x := jsonb_build_object('tipo','item','rotulo', coalesce(v_x2.nome, 'Item'), 'icone','🎁', 'raridade', coalesce(v_e->>'raridade','comum'));
    END IF;
    v_tira := v_tira || jsonb_build_array(v_x);
  END LOOP;

  RETURN jsonb_build_object('ok', true, 'premio', v_res, 'tira', v_tira, 'indice', 24,
    'moedas', (SELECT moedas FROM profiles WHERE id = v_uid));
END;
$$;

REVOKE ALL ON FUNCTION public.arena_registrar_marcos() FROM PUBLIC;
REVOKE ALL ON FUNCTION public.loja_progresso(uuid), public.loja_requisito_ok(uuid, jsonb) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.abrir_bau(uuid) TO authenticated;

-- ── Preços mais altos e requisitos de mérito nos itens que já existiam ──────
UPDATE public.loja_itens i SET
  preco_moedas = v.preco,
  requisito = v.req::jsonb,
  raridade = coalesce(v.rar, i.raridade)
FROM (VALUES
  ('restaurar_ofensiva', 200, NULL::text, NULL::text),
  -- molduras redondas
  ('moldura_verde', 150, NULL, NULL), ('moldura_laranja', 150, NULL, NULL), ('moldura_sky', 150, NULL, NULL),
  ('moldura_ouro', 250, NULL, 'raro'),
  ('moldura_neon_roxa', 280, NULL, NULL), ('moldura_neon_rosa', 280, NULL, NULL), ('moldura_gelo', 320, NULL, NULL),
  ('moldura_fogo', 650, NULL, NULL), ('moldura_arco_iris', 700, NULL, NULL), ('moldura_diamante', 900, NULL, NULL),
  ('moldura_raio', 1500, NULL, 'lendario'),
  ('moldura_lendaria', 2500, '{"lendario":true}', 'lendario'),
  -- medalhas de nível e ofensiva
  ('medalha_nivel_5', 80, '{"nivel":5}', NULL), ('medalha_nivel_10', 150, '{"nivel":10}', NULL),
  ('medalha_nivel_20', 300, '{"nivel":20}', NULL), ('medalha_nivel_30', 500, '{"nivel":30}', NULL),
  ('medalha_nivel_40', 750, '{"nivel":40}', NULL), ('medalha_nivel_50', 1000, '{"nivel":50}', NULL),
  ('medalha_ofensiva_3', 60, '{"ofensiva":3}', NULL), ('medalha_ofensiva_7', 120, '{"ofensiva":7}', NULL),
  ('medalha_ofensiva_14', 220, '{"ofensiva":14}', NULL), ('medalha_ofensiva_30', 400, '{"ofensiva":30}', NULL),
  ('medalha_ofensiva_60', 650, '{"ofensiva":60}', NULL), ('medalha_ofensiva_100', 1200, '{"ofensiva":100}', NULL),
  ('medalha_arena_1000', 400, '{"arena_pa":1000}', NULL), ('medalha_arena_2000', 700, '{"arena_pa":2000}', NULL),
  -- títulos: só quem conquistou
  ('tag_lenda', 400, '{"nivel":25}', 'raro'), ('tag_focado', 150, '{"ofensiva":7}', NULL),
  ('tag_arena', 150, '{"arena_pa":300}', NULL), ('tag_streak', 120, '{"ofensiva":3}', NULL),
  ('tag_top1_arena', 1500, '{"top1_arena":true}', 'lendario'),
  ('tag_lenda_trilhas', 1200, '{"trilhas_concluidas":5}', 'lendario'),
  ('tag_mestre_excel', 350, '{"trilha":"excel"}', 'raro'),
  ('tag_rei_word', 350, '{"trilha":"word"}', 'raro'),
  ('tag_mestre_slides', 350, '{"trilha":"powerpoint"}', 'raro'),
  ('tag_guardiao_digital', 350, '{"trilha":"seguranca_informacao"}', 'raro'),
  ('tag_campeao_copa', 900, '{"campeao":1}', 'epico'),
  ('tag_imbativel', 500, '{"arena_pa":1000}', NULL),
  ('tag_relampago', 200, '{"nivel":5}', NULL), ('tag_sabio', 300, '{"nivel":15}', 'raro'),
  ('tag_fera_duelos', 500, '{"duelos_vencidos":10}', NULL),
  ('tag_lenda_arena', 2000, '{"arena_pa":5000}', NULL),
  -- efeitos de nome
  ('nome_fogo', 350, NULL, NULL), ('nome_gelo', 300, NULL, NULL), ('nome_neon', 300, NULL, NULL),
  ('nome_arco_iris', 500, NULL, NULL), ('nome_ouro', 450, NULL, NULL), ('nome_raio', 600, NULL, NULL),
  ('nome_sombra', 250, NULL, NULL), ('nome_matrix', 350, NULL, NULL),
  -- banners antigos
  ('banner_flores', 200, NULL, NULL), ('banner_jardim', 200, NULL, NULL), ('banner_teia', 300, NULL, NULL),
  ('banner_metropole', 300, NULL, NULL), ('banner_galaxia', 320, NULL, NULL), ('banner_por_do_sol', 220, NULL, NULL),
  ('banner_floresta', 220, NULL, NULL),
  ('banner_raios', 2500, '{"lendario":true}', 'lendario'),
  ('banner_aurora', 600, NULL, NULL), ('banner_neon', 550, NULL, NULL), ('banner_estrelas', 450, NULL, NULL),
  ('banner_fogo', 650, NULL, NULL), ('banner_ondas', 450, NULL, NULL), ('banner_nebulosa', 600, NULL, NULL),
  -- boosts
  ('boost_x2_3', 250, NULL, NULL), ('boost_x2_5', 400, NULL, NULL), ('boost_x3_3', 650, NULL, NULL),
  ('escudo_30', 200, NULL, NULL), ('escudo_60', 350, NULL, NULL),
  -- baús
  ('bau_bronze', 150, NULL, NULL), ('bau_prata', 400, NULL, NULL), ('bau_ouro', 900, NULL, NULL), ('bau_lendario', 2000, NULL, NULL)
) AS v(slug, preco, req, rar)
WHERE i.slug = v.slug;

UPDATE public.loja_itens SET descricao = 'Raios realistas acendendo no banner. Só para quem já chegou à patente Lendário.' WHERE slug = 'banner_raios';
UPDATE public.loja_itens SET descricao = 'Anel dourado pulsando. Só para quem já chegou à patente Lendário.' WHERE slug = 'moldura_lendaria';
UPDATE public.loja_itens SET descricao = 'Só para quem já foi o 1º do ranking da Arena (com 1.000 PA ou mais).' WHERE slug = 'tag_top1_arena';
UPDATE public.loja_itens SET descricao = 'Para quem concluiu 5 trilhas inteiras.' WHERE slug = 'tag_lenda_trilhas';
UPDATE public.loja_itens SET descricao = 'Para quem concluiu a trilha de Excel.' WHERE slug = 'tag_mestre_excel';
UPDATE public.loja_itens SET descricao = 'Para quem concluiu a trilha de Word.' WHERE slug = 'tag_rei_word';
UPDATE public.loja_itens SET descricao = 'Para quem concluiu a trilha de PowerPoint.' WHERE slug = 'tag_mestre_slides';
UPDATE public.loja_itens SET descricao = 'Para quem concluiu a trilha de Segurança Digital.' WHERE slug = 'tag_guardiao_digital';
UPDATE public.loja_itens SET descricao = 'Para quem venceu um campeonato.' WHERE slug = 'tag_campeao_copa';
UPDATE public.loja_itens SET descricao = 'Para quem venceu 10 duelos.' WHERE slug = 'tag_fera_duelos';

-- Categoria dos banners antigos (filtro na loja)
UPDATE public.loja_itens SET payload = payload || '{"categoria":"feminino"}'::jsonb WHERE slug IN ('banner_flores', 'banner_jardim');
UPDATE public.loja_itens SET payload = payload || '{"categoria":"masculino"}'::jsonb WHERE slug IN ('banner_teia', 'banner_metropole');
UPDATE public.loja_itens SET payload = payload || '{"categoria":"paisagem"}'::jsonb
WHERE tipo = 'banner' AND slug IN ('banner_galaxia','banner_por_do_sol','banner_floresta','banner_raios','banner_aurora','banner_neon','banner_estrelas','banner_fogo','banner_ondas','banner_nebulosa');

-- Baús: prêmios em moedas acompanham o preço novo
UPDATE public.loja_itens SET payload = '{"premios":[{"peso":18,"tipo":"nada"},{"peso":22,"tipo":"moedas","x_preco":1},{"peso":14,"tipo":"moedas","min":180,"max":280},{"peso":28,"tipo":"item","raridade":"comum"},{"peso":9,"tipo":"item","raridade":"raro"},{"peso":9,"tipo":"boost","slug":"escudo_30"}]}'::jsonb WHERE slug = 'bau_bronze';
UPDATE public.loja_itens SET payload = '{"premios":[{"peso":10,"tipo":"nada"},{"peso":20,"tipo":"moedas","x_preco":1},{"peso":20,"tipo":"moedas","min":480,"max":800},{"peso":18,"tipo":"item","raridade":"comum"},{"peso":22,"tipo":"item","raridade":"raro"},{"peso":6,"tipo":"item","raridade":"epico"},{"peso":4,"tipo":"boost","slug":"boost_x2_3"}]}'::jsonb WHERE slug = 'bau_prata';
UPDATE public.loja_itens SET payload = '{"premios":[{"peso":6,"tipo":"nada"},{"peso":14,"tipo":"moedas","x_preco":1},{"peso":20,"tipo":"moedas","min":1100,"max":1800},{"peso":28,"tipo":"item","raridade":"raro"},{"peso":24,"tipo":"item","raridade":"epico"},{"peso":3,"tipo":"item","raridade":"lendario"},{"peso":5,"tipo":"boost","slug":"boost_x2_5"}]}'::jsonb WHERE slug = 'bau_ouro';
UPDATE public.loja_itens SET payload = '{"premios":[{"peso":3,"tipo":"nada"},{"peso":10,"tipo":"moedas","x_preco":1},{"peso":25,"tipo":"moedas","min":2400,"max":4000},{"peso":40,"tipo":"item","raridade":"epico"},{"peso":17,"tipo":"item","raridade":"lendario"},{"peso":5,"tipo":"boost","slug":"boost_x3_3"}]}'::jsonb WHERE slug = 'bau_lendario';

-- ── Itens novos ─────────────────────────────────────────────────────────────
INSERT INTO public.loja_itens (slug, nome, descricao, tipo, preco_moedas, payload, ordem, raridade, requisito) VALUES
-- Molduras com formas (não redondas)
('moldura_forma_flor','Pétalas de Flor','Pétalas cor-de-rosa abrindo em volta do avatar.','moldura',350,'{"cssClass":"moldura-forma-flor"}',32,'raro',NULL),
('moldura_forma_girassol','Girassol','Pétalas amarelas e miolo de sementes.','moldura',380,'{"cssClass":"moldura-forma-girassol"}',33,'raro',NULL),
('moldura_forma_coracao','Coração','Seu avatar dentro de um coração que pulsa.','moldura',350,'{"cssClass":"moldura-forma-coracao"}',34,'raro',NULL),
('moldura_forma_estrela','Estrela Dourada','Uma estrela de cinco pontas atrás do avatar.','moldura',400,'{"cssClass":"moldura-forma-estrela"}',35,'raro',NULL),
('moldura_forma_engrenagem','Engrenagem (animada)','Engrenagem de metal girando.','moldura',600,'{"cssClass":"moldura-forma-engrenagem"}',36,'epico',NULL),
('moldura_forma_espinhos','Coroa de Espinhos','Espinhos escuros com pontas vermelhas.','moldura',700,'{"cssClass":"moldura-forma-espinhos"}',37,'epico',NULL),
('moldura_forma_sol','Sol Radiante (animada)','Raios de sol girando devagar.','moldura',750,'{"cssClass":"moldura-forma-sol"}',38,'epico',NULL),
('moldura_forma_cristal','Cristais de Gelo','Lascas de gelo saindo do anel.','moldura',750,'{"cssClass":"moldura-forma-cristal"}',39,'epico',NULL),
('moldura_forma_arvore','Árvore da Vida','Galhos, folhas e raízes abraçando o avatar.','moldura',800,'{"cssClass":"moldura-forma-arvore"}',40,'epico',NULL),
('moldura_forma_hexagono','Circuito Hex (animada)','Hexágono tecnológico com energia correndo.','moldura',850,'{"cssClass":"moldura-forma-hexagono"}',41,'epico',NULL),
('moldura_forma_chamas','Chamas Vivas (animada)','Labaredas dançando em volta.','moldura',950,'{"cssClass":"moldura-forma-chamas"}',42,'epico',NULL),
('moldura_forma_louros','Coroa de Louros','Ramos dourados de vencedor.','moldura',1300,'{"cssClass":"moldura-forma-louros"}',43,'lendario',NULL),
('moldura_forma_coroa','Coroa Real','Uma coroa cravejada de joias.','moldura',1800,'{"cssClass":"moldura-forma-coroa"}',44,'lendario',NULL),
('moldura_forma_asas','Asas de Anjo (animada)','Asas batendo e auréola dourada.','moldura',2200,'{"cssClass":"moldura-forma-asas"}',45,'lendario',NULL),
-- Medalhas de mérito
('medalha_lendario','Medalha Lendária','Só para quem já chegou à patente Lendário.','medalha',3000,'{"icone":"⚡","cor":"#f8fafc","rotulo":"Lendário"}',54,'lendario','{"lendario":true}'),
('medalha_top1','Rei da Arena','Só para quem já foi o 1º do ranking da Arena.','medalha',2000,'{"icone":"👑","cor":"#fbbf24","rotulo":"Top 1"}',55,'lendario','{"top1_arena":true}'),
('medalha_campeao','Campeão da Copa','Para quem venceu um campeonato.','medalha',1000,'{"icone":"🏆","cor":"#f59e0b","rotulo":"Campeão"}',56,'epico','{"campeao":1}'),
('medalha_trilhas_3','Explorador de Trilhas','Para quem concluiu 3 trilhas inteiras.','medalha',600,'{"icone":"📚","cor":"#60a5fa","rotulo":"3 trilhas"}',57,'epico','{"trilhas_concluidas":3}'),
('medalha_trilhas_todas','Mestre de Todas as Trilhas','Para quem concluiu as 7 trilhas.','medalha',2500,'{"icone":"🎓","cor":"#c084fc","rotulo":"7 trilhas"}',58,'lendario','{"trilhas_concluidas":7}'),
('medalha_trilha_ipd','Medalha IPD','Concluiu a trilha de IPD.','medalha',250,'{"icone":"🖥️","cor":"#38bdf8","rotulo":"IPD"}',59,'raro','{"trilha":"ipd"}'),
('medalha_trilha_windows','Medalha Windows','Concluiu a trilha de Windows 11.','medalha',250,'{"icone":"🪟","cor":"#60a5fa","rotulo":"Windows"}',60,'raro','{"trilha":"windows"}'),
('medalha_trilha_seguranca','Medalha Segurança','Concluiu a trilha de Segurança Digital.','medalha',250,'{"icone":"🔒","cor":"#f87171","rotulo":"Segurança"}',61,'raro','{"trilha":"seguranca_informacao"}'),
('medalha_trilha_word','Medalha Word','Concluiu a trilha de Word.','medalha',250,'{"icone":"📝","cor":"#3b82f6","rotulo":"Word"}',62,'raro','{"trilha":"word"}'),
('medalha_trilha_excel','Medalha Excel','Concluiu a trilha de Excel.','medalha',250,'{"icone":"📊","cor":"#22c55e","rotulo":"Excel"}',63,'raro','{"trilha":"excel"}'),
('medalha_trilha_powerpoint','Medalha PowerPoint','Concluiu a trilha de PowerPoint.','medalha',250,'{"icone":"📽️","cor":"#f97316","rotulo":"PowerPoint"}',64,'raro','{"trilha":"powerpoint"}'),
('medalha_trilha_workspace','Medalha Workspace','Concluiu a trilha de Google Workspace.','medalha',250,'{"icone":"☁️","cor":"#facc15","rotulo":"Workspace"}',65,'raro','{"trilha":"workspace"}'),
('medalha_duelos_10','Duelista','Venceu 10 duelos.','medalha',400,'{"icone":"🤺","cor":"#fb7185","rotulo":"10 vitórias"}',66,'raro','{"duelos_vencidos":10}'),
('medalha_duelos_50','Mestre dos Duelos','Venceu 50 duelos.','medalha',1200,'{"icone":"⚔️","cor":"#e11d48","rotulo":"50 vitórias"}',67,'epico','{"duelos_vencidos":50}'),
-- Títulos de mérito
('tag_mestre_trilhas','Mestre das Trilhas','Para quem concluiu 3 trilhas inteiras.','tag',700,'{"texto":"Mestre das Trilhas","tone":"violet"}',26,'epico','{"trilhas_concluidas":3}'),
('tag_rei_windows','Rei do Windows','Para quem concluiu a trilha de Windows 11.','tag',350,'{"texto":"Rei do Windows","tone":"sky"}',27,'raro','{"trilha":"windows"}'),
('tag_mestre_nuvem','Mestre da Nuvem','Para quem concluiu a trilha de Google Workspace.','tag',350,'{"texto":"Mestre da Nuvem","tone":"violet"}',28,'raro','{"trilha":"workspace"}'),
('tag_cerebro_hardware','Cérebro do Hardware','Para quem concluiu a trilha de IPD.','tag',350,'{"texto":"Cérebro do Hardware","tone":"green"}',29,'raro','{"trilha":"ipd"}'),
('tag_duelista','Duelista','Para quem venceu 3 duelos.','tag',250,'{"texto":"Duelista","tone":"red"}',30,'comum','{"duelos_vencidos":3}'),
('tag_lendario','Lendário','Só para quem já chegou à patente Lendário.','tag',3000,'{"texto":"Lendário","tone":"white"}',31,'lendario','{"lendario":true}'),
-- Banners animados: femininos
('banner_borboletas','Borboletas Encantadas','Borboletas batendo as asas entre flores.','banner',550,'{"estilo":"borboletas","animado":true,"categoria":"feminino"}',94,'epico',NULL),
('banner_castelo','Castelo Encantado','Lanternas subindo e fogos sobre o castelo.','banner',650,'{"estilo":"castelo","animado":true,"categoria":"feminino"}',95,'epico',NULL),
('banner_sereia','Sereia do Oceano','Uma sereia nadando entre bolhas e algas.','banner',900,'{"estilo":"sereia","animado":true,"categoria":"feminino"}',96,'lendario',NULL),
('banner_coracoes','Chuva de Corações','Corações caindo e um coração batendo.','banner',500,'{"estilo":"coracoes","animado":true,"categoria":"feminino"}',97,'epico',NULL),
('banner_unicornio','Unicórnio Arco-íris','Um unicórnio galopando nas nuvens deixando arco-íris.','banner',1000,'{"estilo":"unicornio","animado":true,"categoria":"feminino"}',98,'lendario',NULL),
('banner_fada','Jardim das Fadas','Uma fada voando e deixando um rastro de brilho.','banner',950,'{"estilo":"fada","animado":true,"categoria":"feminino"}',99,'lendario',NULL),
('banner_gata_lua','Gatinha Lunar','Uma gatinha no telhado balançando o rabo sob a lua.','banner',600,'{"estilo":"gata_lua","animado":true,"categoria":"feminino"}',100,'epico',NULL),
('banner_sakura','Sakura ao Vento','Pétalas de cerejeira voando e uma menina de sombrinha.','banner',650,'{"estilo":"sakura","animado":true,"categoria":"feminino"}',101,'epico',NULL),
('banner_bailarina','Bailarina no Palco','Uma bailarina girando sob o holofote.','banner',700,'{"estilo":"bailarina","animado":true,"categoria":"feminino"}',102,'epico',NULL),
('banner_show_pop','Estrela Pop','Show com luzes, plateia e notas musicais.','banner',900,'{"estilo":"show_pop","animado":true,"categoria":"feminino"}',103,'lendario',NULL),
-- Banners animados: masculinos
('banner_heroi_teia','Herói da Teia','Um herói balançando na teia pela cidade.','banner',1000,'{"estilo":"heroi_teia","animado":true,"categoria":"masculino"}',104,'lendario',NULL),
('banner_corrida','Racha na Pista','Carro de corrida acelerando ao pôr do sol.','banner',700,'{"estilo":"corrida","animado":true,"categoria":"masculino"}',105,'epico',NULL),
('banner_futebol','Golaço','Chute, bola na rede e GOL!','banner',650,'{"estilo":"futebol","animado":true,"categoria":"masculino"}',106,'epico',NULL),
('banner_ninja','Ninja da Lua Vermelha','Um ninja saltando pelos telhados.','banner',750,'{"estilo":"ninja","animado":true,"categoria":"masculino"}',107,'epico',NULL),
('banner_dragao','Dragão Ancestral','Um dragão voando e soltando fogo.','banner',1100,'{"estilo":"dragao","animado":true,"categoria":"masculino"}',108,'lendario',NULL),
('banner_astronauta','Astronauta','Um astronauta flutuando no espaço.','banner',650,'{"estilo":"astronauta","animado":true,"categoria":"masculino"}',109,'epico',NULL),
('banner_hacker','Hacker Matrix','Código caindo e um hacker no notebook.','banner',700,'{"estilo":"hacker","animado":true,"categoria":"masculino"}',110,'epico',NULL),
('banner_skate','Skate Radical','Skatista dando ollie pela cidade.','banner',600,'{"estilo":"skate","animado":true,"categoria":"masculino"}',111,'epico',NULL),
('banner_arcade','Invasores Pixel','Nave atirando em invasores de pixel.','banner',650,'{"estilo":"arcade","animado":true,"categoria":"masculino"}',112,'epico',NULL),
('banner_aura','Aura de Poder','Um lutador liberando sua aura de energia.','banner',1200,'{"estilo":"aura","animado":true,"categoria":"masculino"}',113,'lendario',NULL)
ON CONFLICT (slug) DO UPDATE SET nome = EXCLUDED.nome, descricao = EXCLUDED.descricao, tipo = EXCLUDED.tipo,
  preco_moedas = EXCLUDED.preco_moedas, payload = EXCLUDED.payload, ordem = EXCLUDED.ordem,
  raridade = EXCLUDED.raridade, requisito = EXCLUDED.requisito;
