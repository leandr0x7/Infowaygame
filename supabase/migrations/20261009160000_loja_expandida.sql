-- Loja expandida: banners de perfil, medalhas (nível/ofensiva/arena), efeitos de nome, títulos,
-- molduras animadas, baús de sorteio e boosts (multiplicador de PA por partidas, escudo de PA).

-- ── Esquema ─────────────────────────────────────────────────────────────────
ALTER TABLE public.loja_itens DROP CONSTRAINT IF EXISTS loja_itens_tipo_check;
ALTER TABLE public.loja_itens ADD CONSTRAINT loja_itens_tipo_check
  CHECK (tipo = ANY (ARRAY['consumivel','tag','moldura','medalha','efeito_nome','banner','boost','bau']));
ALTER TABLE public.loja_itens ADD COLUMN IF NOT EXISTS raridade TEXT NOT NULL DEFAULT 'comum'
  CHECK (raridade IN ('comum','raro','epico','lendario'));
ALTER TABLE public.loja_itens ADD COLUMN IF NOT EXISTS requisito JSONB;  -- {"nivel":10} | {"ofensiva":7} | {"arena_pa":1000}

ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS banner_equipado_id UUID REFERENCES public.loja_itens(id) ON DELETE SET NULL;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS efeito_nome_equipado_id UUID REFERENCES public.loja_itens(id) ON DELETE SET NULL;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS medalha_equipada_id UUID REFERENCES public.loja_itens(id) ON DELETE SET NULL;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS mult_pa_fator INT NOT NULL DEFAULT 1;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS mult_pa_partidas INT NOT NULL DEFAULT 0;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS escudo_pa_ate TIMESTAMPTZ;

CREATE TABLE IF NOT EXISTS public.loja_inventario (
  profile_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  item_id UUID NOT NULL REFERENCES public.loja_itens(id) ON DELETE CASCADE,
  quantidade INT NOT NULL DEFAULT 0 CHECK (quantidade >= 0),
  PRIMARY KEY (profile_id, item_id)
);
ALTER TABLE public.loja_inventario ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS loja_inventario_select_own ON public.loja_inventario;
CREATE POLICY loja_inventario_select_own ON public.loja_inventario FOR SELECT TO authenticated USING (auth.uid() = profile_id);

-- ── Progresso do aluno (para requisitos de medalhas e títulos) ───────────────
CREATE OR REPLACE FUNCTION public.loja_progresso(p_profile_id uuid)
RETURNS jsonb LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT jsonb_build_object(
    'nivel', 1 + floor(greatest(0, coalesce((SELECT xp_total FROM profiles WHERE id = p_profile_id), 0)) / 100.0)::int,
    'ofensiva', coalesce((SELECT greatest(coalesce(recorde_dias, 0), coalesce(dias_consecutivos, 0)) FROM streaks WHERE profile_id = p_profile_id), 0),
    'arena_pa', coalesce((
      SELECT greatest(0, ar.pontos_temporada) FROM arena_ranking ar
      JOIN arena_temporadas t ON t.id = ar.temporada_id AND t.ativa = true
      WHERE ar.profile_id = p_profile_id LIMIT 1), 0));
$$;

CREATE OR REPLACE FUNCTION public.loja_requisito_ok(p_profile_id uuid, p_req jsonb)
RETURNS boolean LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = public AS $$
DECLARE pr jsonb := public.loja_progresso(p_profile_id);
BEGIN
  IF p_req IS NULL OR p_req = '{}'::jsonb THEN RETURN true; END IF;
  RETURN coalesce((pr->>'nivel')::int >= (p_req->>'nivel')::int, p_req->>'nivel' IS NULL)
     AND coalesce((pr->>'ofensiva')::int >= (p_req->>'ofensiva')::int, p_req->>'ofensiva' IS NULL)
     AND coalesce((pr->>'arena_pa')::int >= (p_req->>'arena_pa')::int, p_req->>'arena_pa' IS NULL);
END;
$$;

-- ── Loja: leitura ───────────────────────────────────────────────────────────
CREATE OR REPLACE FUNCTION public.obter_loja()
RETURNS jsonb LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = public AS $$
DECLARE
  v_uid UUID := auth.uid(); v_p profiles%ROWTYPE; v_perdida INT := 0;
  v_itens JSONB; v_compras JSONB; v_inv JSONB;
BEGIN
  IF v_uid IS NULL THEN RAISE EXCEPTION 'Não autenticado'; END IF;
  SELECT * INTO v_p FROM profiles WHERE id = v_uid;
  SELECT coalesce(ofensiva_perdida_dias, 0) INTO v_perdida FROM streaks WHERE profile_id = v_uid;
  SELECT coalesce(jsonb_agg(jsonb_build_object(
    'id', i.id, 'slug', i.slug, 'nome', i.nome, 'descricao', i.descricao,
    'tipo', i.tipo, 'preco_moedas', i.preco_moedas, 'payload', i.payload, 'ordem', i.ordem,
    'raridade', i.raridade, 'requisito', i.requisito
  ) ORDER BY i.ordem, i.nome), '[]'::jsonb) INTO v_itens FROM loja_itens i WHERE i.ativo = true;
  SELECT coalesce(jsonb_agg(jsonb_build_object(
    'item_id', c.item_id, 'comprado_em', c.comprado_em, 'consumido_em', c.consumido_em,
    'slug', i.slug, 'tipo', i.tipo
  )), '[]'::jsonb) INTO v_compras
  FROM loja_compras c JOIN loja_itens i ON i.id = c.item_id WHERE c.profile_id = v_uid;
  SELECT coalesce(jsonb_agg(jsonb_build_object('item_id', n.item_id, 'quantidade', n.quantidade)), '[]'::jsonb) INTO v_inv
  FROM loja_inventario n WHERE n.profile_id = v_uid AND n.quantidade > 0;
  RETURN jsonb_build_object(
    'moedas', coalesce(v_p.moedas, 0),
    'tag_equipada_id', v_p.tag_equipada_id, 'moldura_equipada_id', v_p.moldura_equipada_id,
    'banner_equipado_id', v_p.banner_equipado_id, 'efeito_nome_equipado_id', v_p.efeito_nome_equipado_id,
    'medalha_equipada_id', v_p.medalha_equipada_id,
    'ofensiva_perdida_dias', coalesce(v_perdida, 0),
    'itens', v_itens, 'compras', v_compras, 'inventario', v_inv,
    'boosts', jsonb_build_object(
      'mult_fator', v_p.mult_pa_fator, 'mult_partidas', v_p.mult_pa_partidas,
      'escudo_ate', CASE WHEN v_p.escudo_pa_ate > now() THEN v_p.escudo_pa_ate END),
    'progresso', public.loja_progresso(v_uid)
  );
END;
$$;

-- ── Comprar ─────────────────────────────────────────────────────────────────
CREATE OR REPLACE FUNCTION public.comprar_item_loja(p_item_id uuid)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
  v_uid UUID := auth.uid(); v_item loja_itens%ROWTYPE; v_moedas INT; v_perdida INT; v_efeito TEXT; v_ja BOOLEAN; v_qtd INT;
BEGIN
  IF v_uid IS NULL THEN RAISE EXCEPTION 'Não autenticado'; END IF;
  SELECT * INTO v_item FROM loja_itens WHERE id = p_item_id AND ativo = true FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'Item não encontrado'; END IF;
  SELECT moedas INTO v_moedas FROM profiles WHERE id = v_uid FOR UPDATE;
  IF coalesce(v_moedas, 0) < v_item.preco_moedas THEN RAISE EXCEPTION 'Moedas insuficientes'; END IF;
  IF NOT public.loja_requisito_ok(v_uid, v_item.requisito) THEN
    RAISE EXCEPTION 'Você ainda não cumpre o requisito deste item';
  END IF;

  -- Cosméticos: compra única
  IF v_item.tipo IN ('tag', 'moldura', 'medalha', 'efeito_nome', 'banner') THEN
    SELECT EXISTS (SELECT 1 FROM loja_compras WHERE profile_id = v_uid AND item_id = p_item_id) INTO v_ja;
    IF v_ja THEN RAISE EXCEPTION 'Você já possui este item'; END IF;
    UPDATE profiles SET moedas = moedas - v_item.preco_moedas WHERE id = v_uid;
    INSERT INTO loja_compras (profile_id, item_id) VALUES (v_uid, p_item_id);
    RETURN jsonb_build_object('ok', true, 'tipo', v_item.tipo, 'item_id', p_item_id,
      'moedas', (SELECT moedas FROM profiles WHERE id = v_uid));
  END IF;

  -- Boosts e baús: vão para o inventário (empilham)
  IF v_item.tipo IN ('boost', 'bau') THEN
    UPDATE profiles SET moedas = moedas - v_item.preco_moedas WHERE id = v_uid;
    INSERT INTO loja_inventario (profile_id, item_id, quantidade) VALUES (v_uid, p_item_id, 1)
    ON CONFLICT (profile_id, item_id) DO UPDATE SET quantidade = loja_inventario.quantidade + 1
    RETURNING quantidade INTO v_qtd;
    RETURN jsonb_build_object('ok', true, 'tipo', v_item.tipo, 'item_id', p_item_id, 'quantidade', v_qtd,
      'moedas', (SELECT moedas FROM profiles WHERE id = v_uid));
  END IF;

  v_efeito := coalesce(v_item.payload->>'efeito', '');
  IF v_efeito = 'restaurar_ofensiva' THEN
    SELECT coalesce(ofensiva_perdida_dias, 0) INTO v_perdida FROM streaks WHERE profile_id = v_uid FOR UPDATE;
    IF coalesce(v_perdida, 0) <= 0 THEN RAISE EXCEPTION 'Não há ofensiva perdida para recuperar'; END IF;
    UPDATE profiles SET moedas = moedas - v_item.preco_moedas WHERE id = v_uid;
    UPDATE streaks SET
      dias_consecutivos = v_perdida, ultimo_dia_ativo = app_hoje(), ultimo_gap_dias = 0,
      ofensiva_perdida_dias = 0, recorde_dias = GREATEST(coalesce(recorde_dias, 0), v_perdida),
      updated_at = now()
    WHERE profile_id = v_uid;
    INSERT INTO loja_compras (profile_id, item_id, consumido_em) VALUES (v_uid, p_item_id, now())
    ON CONFLICT (profile_id, item_id) DO UPDATE SET consumido_em = now(), comprado_em = now();
    RETURN jsonb_build_object('ok', true, 'tipo', 'consumivel', 'efeito', 'restaurar_ofensiva',
      'dias_restaurados', v_perdida, 'moedas', (SELECT moedas FROM profiles WHERE id = v_uid));
  END IF;
  RAISE EXCEPTION 'Item consumível não suportado';
END;
$$;

-- ── Equipar / desequipar ────────────────────────────────────────────────────
CREATE OR REPLACE FUNCTION public.equipar_item_loja(p_item_id uuid)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE v_uid UUID := auth.uid(); v_item loja_itens%ROWTYPE;
BEGIN
  IF v_uid IS NULL THEN RAISE EXCEPTION 'Não autenticado'; END IF;
  SELECT * INTO v_item FROM loja_itens WHERE id = p_item_id AND ativo = true;
  IF NOT FOUND THEN RAISE EXCEPTION 'Item não encontrado'; END IF;
  IF v_item.tipo NOT IN ('tag', 'moldura', 'medalha', 'efeito_nome', 'banner') THEN
    RAISE EXCEPTION 'Este item não pode ser equipado';
  END IF;
  IF NOT EXISTS (SELECT 1 FROM loja_compras WHERE profile_id = v_uid AND item_id = p_item_id) THEN
    RAISE EXCEPTION 'Você não possui este item';
  END IF;
  CASE v_item.tipo
    WHEN 'tag' THEN UPDATE profiles SET tag_equipada_id = p_item_id WHERE id = v_uid;
    WHEN 'moldura' THEN UPDATE profiles SET moldura_equipada_id = p_item_id WHERE id = v_uid;
    WHEN 'medalha' THEN UPDATE profiles SET medalha_equipada_id = p_item_id WHERE id = v_uid;
    WHEN 'efeito_nome' THEN UPDATE profiles SET efeito_nome_equipado_id = p_item_id WHERE id = v_uid;
    WHEN 'banner' THEN UPDATE profiles SET banner_equipado_id = p_item_id WHERE id = v_uid;
  END CASE;
  RETURN jsonb_build_object('ok', true, 'tipo', v_item.tipo, 'item_id', p_item_id);
END;
$$;

CREATE OR REPLACE FUNCTION public.desequipar_item_loja(p_tipo text)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE v_uid UUID := auth.uid(); v_tipo TEXT := lower(trim(p_tipo));
BEGIN
  IF v_uid IS NULL THEN RAISE EXCEPTION 'Não autenticado'; END IF;
  CASE v_tipo
    WHEN 'tag' THEN UPDATE profiles SET tag_equipada_id = NULL WHERE id = v_uid;
    WHEN 'moldura' THEN UPDATE profiles SET moldura_equipada_id = NULL WHERE id = v_uid;
    WHEN 'medalha' THEN UPDATE profiles SET medalha_equipada_id = NULL WHERE id = v_uid;
    WHEN 'efeito_nome' THEN UPDATE profiles SET efeito_nome_equipado_id = NULL WHERE id = v_uid;
    WHEN 'banner' THEN UPDATE profiles SET banner_equipado_id = NULL WHERE id = v_uid;
    ELSE RAISE EXCEPTION 'Tipo inválido';
  END CASE;
  RETURN jsonb_build_object('ok', true, 'tipo', v_tipo);
END;
$$;

-- ── Usar boost (multiplicador de PA / escudo de PA) ─────────────────────────
CREATE OR REPLACE FUNCTION public.usar_boost_loja(p_item_id uuid)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE v_uid UUID := auth.uid(); v_item loja_itens%ROWTYPE; v_ef TEXT; v_p profiles%ROWTYPE;
BEGIN
  IF v_uid IS NULL THEN RAISE EXCEPTION 'Não autenticado'; END IF;
  SELECT * INTO v_item FROM loja_itens WHERE id = p_item_id AND tipo = 'boost';
  IF NOT FOUND THEN RAISE EXCEPTION 'Item não encontrado'; END IF;
  v_ef := v_item.payload->>'efeito';
  SELECT * INTO v_p FROM profiles WHERE id = v_uid FOR UPDATE;

  IF v_ef = 'mult_pa' AND v_p.mult_pa_partidas > 0 AND v_p.mult_pa_fator > (v_item.payload->>'fator')::int THEN
    RAISE EXCEPTION 'Você já tem um multiplicador maior ativo';
  END IF;

  UPDATE loja_inventario SET quantidade = quantidade - 1
  WHERE profile_id = v_uid AND item_id = p_item_id AND quantidade > 0;
  IF NOT FOUND THEN RAISE EXCEPTION 'Você não tem este item'; END IF;

  IF v_ef = 'mult_pa' THEN
    UPDATE profiles SET
      mult_pa_fator = greatest((v_item.payload->>'fator')::int, CASE WHEN mult_pa_partidas > 0 THEN mult_pa_fator ELSE 1 END),
      mult_pa_partidas = mult_pa_partidas + (v_item.payload->>'partidas')::int
    WHERE id = v_uid;
  ELSIF v_ef = 'escudo_pa' THEN
    UPDATE profiles SET escudo_pa_ate = greatest(now(), coalesce(escudo_pa_ate, now()))
      + make_interval(mins => (v_item.payload->>'minutos')::int)
    WHERE id = v_uid;
  ELSE
    RAISE EXCEPTION 'Boost não suportado';
  END IF;
  RETURN jsonb_build_object('ok', true, 'efeito', v_ef);
END;
$$;

-- ── Abrir baú: sorteio ponderado (nada, moedas de volta, mais moedas, itens, boosts) ─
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
      v_res := jsonb_build_object('tipo', 'boost', 'item_id', v_it.id, 'rotulo', v_it.nome, 'icone', '⚡', 'raridade', v_it.raridade);
    ELSE
      UPDATE profiles SET moedas = moedas + 50 WHERE id = v_uid;
      v_res := jsonb_build_object('tipo', 'moedas', 'valor', 50, 'rotulo', '+50 moedas', 'icone', '🪙');
    END IF;
  ELSE -- item cosmético por raridade (que o aluno ainda não tenha)
    SELECT * INTO v_it FROM loja_itens i
    WHERE i.ativo AND i.tipo IN ('tag','moldura','medalha','efeito_nome','banner')
      AND i.raridade = coalesce(v_sel->>'raridade', 'comum')
      AND NOT EXISTS (SELECT 1 FROM loja_compras c WHERE c.profile_id = v_uid AND c.item_id = i.id)
    ORDER BY random() LIMIT 1;
    IF FOUND THEN
      INSERT INTO loja_compras (profile_id, item_id) VALUES (v_uid, v_it.id) ON CONFLICT DO NOTHING;
      v_res := jsonb_build_object('tipo', 'item', 'item_id', v_it.id, 'item_tipo', v_it.tipo, 'rotulo', v_it.nome,
        'icone', '🎁', 'raridade', v_it.raridade, 'payload', v_it.payload);
    ELSE
      v_valor := greatest(30, round(v_bau.preco_moedas * 0.6)::int);
      UPDATE profiles SET moedas = moedas + v_valor WHERE id = v_uid;
      v_res := jsonb_build_object('tipo', 'moedas', 'valor', v_valor, 'rotulo', '+' || v_valor || ' moedas (você já tem tudo dessa raridade!)', 'icone', '🪙');
    END IF;
  END IF;

  -- Fita da roleta: 30 casas sorteadas, o prêmio real fica na casa 24
  FOR v_i IN 0 .. 29 LOOP
    IF v_i = 24 THEN v_tira := v_tira || jsonb_build_array(v_res); CONTINUE; END IF;
    v_e := v_premios -> floor(random() * jsonb_array_length(v_premios))::int;
    IF v_e->>'tipo' = 'nada' THEN v_x := jsonb_build_object('tipo','nada','rotulo','Nada','icone','💨');
    ELSIF v_e->>'tipo' = 'moedas' THEN v_x := jsonb_build_object('tipo','moedas','rotulo','Moedas','icone','🪙');
    ELSIF v_e->>'tipo' = 'boost' THEN v_x := jsonb_build_object('tipo','boost','rotulo','Boost','icone','⚡');
    ELSE
      SELECT * INTO v_x2 FROM loja_itens WHERE ativo AND tipo IN ('tag','moldura','medalha','efeito_nome','banner')
        AND raridade = coalesce(v_e->>'raridade','comum') ORDER BY random() LIMIT 1;
      v_x := jsonb_build_object('tipo','item','rotulo', coalesce(v_x2.nome, 'Item'), 'icone','🎁', 'raridade', coalesce(v_e->>'raridade','comum'));
    END IF;
    v_tira := v_tira || jsonb_build_array(v_x);
  END LOOP;

  RETURN jsonb_build_object('ok', true, 'premio', v_res, 'tira', v_tira, 'indice', 24,
    'moedas', (SELECT moedas FROM profiles WHERE id = v_uid));
END;
$$;

-- ── Boosts valendo na Ranqueada ─────────────────────────────────────────────
DO $$
DECLARE d TEXT;
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_proc WHERE proname = 'arena_calc_pontos_base') THEN
    d := pg_get_functiondef('public.arena_calc_pontos(text,integer,boolean)'::regprocedure);
    d := replace(d, 'public.arena_calc_pontos(', 'public.arena_calc_pontos_base(');
    EXECUTE d;
  END IF;
END $$;

CREATE OR REPLACE FUNCTION public.arena_calc_pontos(p_dificuldade TEXT, p_tempo_ms INT, p_correta BOOLEAN)
RETURNS INT LANGUAGE plpgsql STABLE SET search_path TO 'public' AS $$
DECLARE
  v_base INT := public.arena_calc_pontos_base(p_dificuldade, p_tempo_ms, p_correta);
  v_fator INT; v_partidas INT; v_escudo TIMESTAMPTZ;
BEGIN
  SELECT mult_pa_fator, mult_pa_partidas, escudo_pa_ate INTO v_fator, v_partidas, v_escudo
  FROM profiles WHERE id = auth.uid();
  IF v_base > 0 AND coalesce(v_partidas, 0) > 0 THEN RETURN v_base * greatest(1, v_fator); END IF;
  IF v_base < 0 AND v_escudo IS NOT NULL AND v_escudo > now() THEN RETURN 0; END IF;
  RETURN v_base;
END;
$$;

DO $$
DECLARE d TEXT; antes TEXT;
BEGIN
  d := pg_get_functiondef('public.finalizar_arena_competitiva(uuid)'::regprocedure);
  IF position('mult_pa_partidas' IN d) = 0 THEN
    antes := d;
    d := replace(d, E'  PERFORM touch_last_seen(v_uid);\n',
      E'  -- cada rodada finalizada gasta 1 partida do multiplicador de PA\n  UPDATE profiles SET mult_pa_partidas = greatest(0, mult_pa_partidas - 1),\n    mult_pa_fator = CASE WHEN mult_pa_partidas - 1 <= 0 THEN 1 ELSE mult_pa_fator END\n  WHERE id = v_uid AND mult_pa_partidas > 0;\n  PERFORM touch_last_seen(v_uid);\n');
    IF d = antes THEN RAISE EXCEPTION 'finalizar_arena_competitiva mudou'; END IF;
    EXECUTE d;
  END IF;
END $$;

-- ── Ranking e chat mostram efeito de nome e medalha ─────────────────────────
DO $$
DECLARE d TEXT; antes TEXT;
BEGIN
  d := pg_get_functiondef('public.listar_ranking_arena(text)'::regprocedure);
  IF position('efeito_nome' IN d) = 0 THEN
    antes := d;
    d := replace(d, E'      p.role,\n      p.turma_id,',
      E'      p.role,\n      (SELECT li.payload->>''classe'' FROM loja_itens li WHERE li.id = p.efeito_nome_equipado_id) AS efeito_nome,\n      (SELECT li.payload FROM loja_itens li WHERE li.id = p.medalha_equipada_id) AS medalha,\n      p.turma_id,');
    IF d = antes THEN RAISE EXCEPTION 'listar_ranking_arena (cosmeticos) mudou'; END IF;
    EXECUTE d;
  END IF;
END $$;

CREATE OR REPLACE FUNCTION public.listar_chat_geral(p_limite int DEFAULT 50)
RETURNS jsonb LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT coalesce(jsonb_agg(m ORDER BY m->>'created_at'), '[]'::jsonb)
  FROM (
    SELECT jsonb_build_object(
      'id', c.id, 'profile_id', c.profile_id, 'texto', c.texto, 'created_at', c.created_at,
      'nome', coalesce(nullif(trim(p.display_name), ''), p.username), 'username', p.username,
      'avatar_url', p.avatar_url, 'role', p.role,
      'efeito_nome', (SELECT li.payload->>'classe' FROM loja_itens li WHERE li.id = p.efeito_nome_equipado_id),
      'medalha', (SELECT li.payload FROM loja_itens li WHERE li.id = p.medalha_equipada_id)) AS m
    FROM chat_geral c JOIN profiles p ON p.id = c.profile_id
    WHERE NOT c.apagada AND c.created_at > now() - interval '24 hours'
    ORDER BY c.created_at DESC
    LIMIT greatest(1, least(coalesce(p_limite, 50), 100))
  ) x
$$;

REVOKE ALL ON FUNCTION public.usar_boost_loja(uuid), public.abrir_bau(uuid), public.loja_progresso(uuid), public.loja_requisito_ok(uuid, jsonb) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.usar_boost_loja(uuid), public.abrir_bau(uuid) TO authenticated;
