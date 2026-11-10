-- 1) Emblema "Primeiro a chegar a 30.000 pontos" (Andressa, temporada set–out/2026).
-- 2) Recorde de pontos de todas as temporadas (área de patentes).
-- 3) Presentes do painel: itens da loja + moedas + mensagem via notificação.
-- 4) Salva-ofensiva: se a pessoa já estudou hoje/ontem, soma os dias recuperados à ofensiva atual.
-- 5) Presente de dedicação para a Andressa: 3 salva-ofensivas para retomar a ofensiva de 42 dias.

-- ── 1) Emblema 30k ──────────────────────────────────────────────────────────
INSERT INTO public.emblemas_marco (slug, nome, descricao, pa_marco, icone_path, ordem) VALUES (
  'primeiro_30k',
  'Primeiro jogador a chegar a 30.000 pontos',
  'Primeiro jogador a chegar a 30.000 pontos de Arena na temporada.',
  30000,
  '/badges/emblema-30k.png',
  4
)
ON CONFLICT (slug) DO UPDATE SET
  nome = EXCLUDED.nome, descricao = EXCLUDED.descricao, pa_marco = EXCLUDED.pa_marco,
  icone_path = EXCLUDED.icone_path, ordem = EXCLUDED.ordem;

DO $$
DECLARE
  v_andressa uuid := '1ad58b83-ab21-4ac9-bf2b-8504b00966e2';
  v_emb uuid;
  v_quando timestamptz;
BEGIN
  SELECT id INTO v_emb FROM emblemas_marco WHERE slug = 'primeiro_30k';
  IF EXISTS (SELECT 1 FROM emblemas_marco_usuario WHERE emblema_id = v_emb) THEN RETURN; END IF;

  -- quando cruzou 30k na temporada de lançamento (soma acumulada das partidas)
  SELECT min(finalizada_em) INTO v_quando FROM (
    SELECT ap.finalizada_em,
      sum(ap.pontos_total) OVER (ORDER BY ap.finalizada_em, ap.iniciada_em ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW) AS acc
    FROM arena_partidas ap
    WHERE ap.profile_id = v_andressa AND ap.finalizada_em IS NOT NULL
      AND ap.temporada_id = (SELECT id FROM arena_temporadas WHERE slug = '2026-09-lancamento')
  ) x WHERE acc >= 30000;

  -- passa a mostrar o 30k ao lado do nome
  UPDATE emblemas_marco_usuario SET ativo_nome = false WHERE profile_id = v_andressa;
  INSERT INTO emblemas_marco_usuario (profile_id, emblema_id, automatico, visivel_perfil, ativo_nome, marco_em)
  VALUES (v_andressa, v_emb, false, true, true, coalesce(v_quando, now()));
END $$;

-- ── 2) Recorde de pontos ────────────────────────────────────────────────────
CREATE OR REPLACE FUNCTION public.arena_recorde_pontos()
RETURNS jsonb LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO 'public' AS $$
  SELECT jsonb_build_object(
    'profile_id', p.id,
    'username', p.username,
    'display_name', coalesce(nullif(trim(p.display_name), ''), p.username),
    'avatar_url', p.avatar_url,
    'pontos', ar.pontos_temporada,
    'temporada_slug', t.slug,
    'inicio', t.inicio,
    'fim', t.fim,
    'ativa', t.ativa
  )
  FROM arena_ranking ar
  JOIN arena_temporadas t ON t.id = ar.temporada_id
  JOIN profiles p ON p.id = ar.profile_id
  WHERE ar.pontos_temporada > 0
  ORDER BY ar.pontos_temporada DESC, t.inicio
  LIMIT 1;
$$;
REVOKE EXECUTE ON FUNCTION public.arena_recorde_pontos() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.arena_recorde_pontos() TO authenticated;

-- ── 3) Presentes ────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.presentes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  profile_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  enviado_por uuid REFERENCES public.profiles(id) ON DELETE SET NULL,
  titulo text NOT NULL,
  mensagem text NOT NULL,
  itens jsonb NOT NULL DEFAULT '[]'::jsonb,
  moedas int NOT NULL DEFAULT 0,
  criado_em timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS presentes_profile_idx ON public.presentes (profile_id, criado_em DESC);
ALTER TABLE public.presentes ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS presentes_select_own ON public.presentes;
CREATE POLICY presentes_select_own ON public.presentes FOR SELECT TO authenticated USING (profile_id = auth.uid());
REVOKE INSERT, UPDATE, DELETE ON public.presentes FROM anon, authenticated;

-- Entrega direto na mochila (itens empilháveis) ou na coleção (cosméticos) + notificação.
CREATE OR REPLACE FUNCTION public.presente_entregar(
  p_profile_id uuid, p_por uuid, p_titulo text, p_mensagem text, p_itens jsonb, p_moedas int
)
RETURNS uuid LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $$
DECLARE
  r record;
  v_item loja_itens%ROWTYPE;
  v_qtd int;
  v_itens jsonb := '[]'::jsonb;
  v_lista text := '';
  v_moedas int := greatest(0, coalesce(p_moedas, 0));
  v_id uuid;
BEGIN
  FOR r IN
    SELECT (x->>'item_id')::uuid AS item_id, coalesce((x->>'quantidade')::int, 1) AS qtd
    FROM jsonb_array_elements(coalesce(p_itens, '[]'::jsonb)) x
  LOOP
    SELECT * INTO v_item FROM loja_itens WHERE id = r.item_id;
    CONTINUE WHEN NOT FOUND;
    v_qtd := greatest(1, least(99, r.qtd));
    IF v_item.tipo IN ('tag', 'moldura', 'medalha', 'efeito_nome', 'banner') THEN
      v_qtd := 1;
      INSERT INTO loja_compras (profile_id, item_id)
      SELECT p_profile_id, v_item.id
      WHERE NOT EXISTS (SELECT 1 FROM loja_compras WHERE profile_id = p_profile_id AND item_id = v_item.id);
    ELSE
      INSERT INTO loja_inventario (profile_id, item_id, quantidade) VALUES (p_profile_id, v_item.id, v_qtd)
      ON CONFLICT (profile_id, item_id) DO UPDATE SET quantidade = loja_inventario.quantidade + EXCLUDED.quantidade;
    END IF;
    v_itens := v_itens || jsonb_build_array(jsonb_build_object(
      'item_id', v_item.id, 'nome', v_item.nome, 'tipo', v_item.tipo, 'quantidade', v_qtd));
    v_lista := v_lista || CASE WHEN v_lista = '' THEN '' ELSE ', ' END || v_qtd || '× ' || v_item.nome;
  END LOOP;

  IF v_moedas > 0 THEN
    UPDATE profiles SET moedas = coalesce(moedas, 0) + v_moedas WHERE id = p_profile_id;
    v_lista := v_lista || CASE WHEN v_lista = '' THEN '' ELSE ', ' END || v_moedas || ' moedas';
  END IF;

  INSERT INTO presentes (profile_id, enviado_por, titulo, mensagem, itens, moedas)
  VALUES (p_profile_id, p_por, p_titulo, p_mensagem, v_itens, v_moedas)
  RETURNING id INTO v_id;

  INSERT INTO notificacoes (profile_id, tipo, titulo, mensagem, icone, data)
  VALUES (
    p_profile_id, 'sistema', p_titulo,
    p_mensagem || CASE WHEN v_lista <> '' THEN E'\n🎁 Você recebeu: ' || v_lista || '.' ELSE '' END,
    '🎁',
    jsonb_build_object('href', '/perfil', 'presente_id', v_id, 'itens', v_itens, 'moedas', v_moedas)
  );
  RETURN v_id;
END;
$$;
REVOKE EXECUTE ON FUNCTION public.presente_entregar(uuid, uuid, text, text, jsonb, int) FROM PUBLIC, anon, authenticated;

CREATE OR REPLACE FUNCTION public.painel_enviar_presente(
  p_profile_ids uuid[], p_titulo text, p_mensagem text, p_itens jsonb, p_moedas int DEFAULT 0
)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $$
DECLARE
  v_pid uuid;
  v_n int := 0;
  v_titulo text := left(nullif(trim(p_titulo), ''), 80);
  v_msg text := left(nullif(trim(p_mensagem), ''), 600);
BEGIN
  IF NOT public.is_painel_dev() THEN RAISE EXCEPTION 'Acesso negado'; END IF;
  IF v_titulo IS NULL OR v_msg IS NULL THEN RAISE EXCEPTION 'Preencha título e mensagem'; END IF;
  IF coalesce(array_length(p_profile_ids, 1), 0) = 0 THEN RAISE EXCEPTION 'Escolha pelo menos um jogador'; END IF;
  IF coalesce(p_moedas, 0) < 0 OR coalesce(p_moedas, 0) > 100000 THEN RAISE EXCEPTION 'Moedas inválidas (0 a 100.000)'; END IF;
  IF jsonb_array_length(coalesce(p_itens, '[]'::jsonb)) = 0 AND coalesce(p_moedas, 0) = 0 THEN
    RAISE EXCEPTION 'Escolha pelo menos um item ou moedas';
  END IF;

  FOREACH v_pid IN ARRAY (SELECT array_agg(DISTINCT x) FROM unnest(p_profile_ids) x) LOOP
    CONTINUE WHEN NOT EXISTS (SELECT 1 FROM profiles WHERE id = v_pid);
    PERFORM public.presente_entregar(v_pid, auth.uid(), v_titulo, v_msg, p_itens, p_moedas);
    v_n := v_n + 1;
  END LOOP;

  PERFORM public.painel_audit('enviar_presente', 'presentes', NULL,
    jsonb_build_object('destinatarios', to_jsonb(p_profile_ids), 'titulo', v_titulo, 'itens', p_itens, 'moedas', p_moedas));
  RETURN jsonb_build_object('ok', true, 'enviados', v_n);
END;
$$;

CREATE OR REPLACE FUNCTION public.painel_listar_presentes(p_limit int DEFAULT 50)
RETURNS jsonb LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path TO 'public' AS $$
BEGIN
  IF NOT public.is_painel_dev() THEN RAISE EXCEPTION 'Acesso negado'; END IF;
  RETURN coalesce((
    SELECT jsonb_agg(jsonb_build_object(
      'id', x.id, 'titulo', x.titulo, 'mensagem', x.mensagem, 'itens', x.itens, 'moedas', x.moedas,
      'criado_em', x.criado_em,
      'destinatario', coalesce(nullif(trim(d.display_name), ''), d.username),
      'destinatario_username', d.username,
      'enviado_por', coalesce(nullif(trim(e.display_name), ''), e.username)
    ) ORDER BY x.criado_em DESC)
    FROM (SELECT * FROM presentes ORDER BY criado_em DESC LIMIT greatest(1, least(200, p_limit))) x
    JOIN profiles d ON d.id = x.profile_id
    LEFT JOIN profiles e ON e.id = x.enviado_por
  ), '[]'::jsonb);
END;
$$;

REVOKE EXECUTE ON FUNCTION public.painel_enviar_presente(uuid[], text, text, jsonb, int), public.painel_listar_presentes(int) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.painel_enviar_presente(uuid[], text, text, jsonb, int), public.painel_listar_presentes(int) TO authenticated;

-- ── 4) Salva-ofensiva: soma com a ofensiva atual se ela ainda está viva ─────
CREATE OR REPLACE FUNCTION public.usar_salva_ofensiva()
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE v_uid UUID := auth.uid(); v_item UUID; v_perdida INT; v_st streaks%ROWTYPE; v_total INT;
BEGIN
  IF v_uid IS NULL THEN RAISE EXCEPTION 'Não autenticado'; END IF;
  PERFORM public.sincronizar_ofensiva();
  SELECT * INTO v_st FROM streaks WHERE profile_id = v_uid FOR UPDATE;
  v_perdida := coalesce(v_st.ofensiva_perdida_dias, 0);
  IF v_perdida <= 0 THEN RAISE EXCEPTION 'Você não tem ofensiva perdida para recuperar'; END IF;
  SELECT id INTO v_item FROM loja_itens WHERE slug = 'restaurar_ofensiva';
  UPDATE loja_inventario SET quantidade = quantidade - 1
  WHERE profile_id = v_uid AND item_id = v_item AND quantidade > 0;
  IF NOT FOUND THEN RAISE EXCEPTION 'Você não tem salva-ofensiva guardado'; END IF;

  IF v_st.ultimo_dia_ativo >= app_hoje() - 1 AND coalesce(v_st.dias_consecutivos, 0) > 0 THEN
    -- já voltou a estudar: os dias recuperados somam com a ofensiva nova
    v_total := v_perdida + v_st.dias_consecutivos;
    UPDATE streaks SET
      dias_consecutivos = v_total, ultimo_gap_dias = 0, ofensiva_perdida_dias = 0,
      recorde_dias = GREATEST(coalesce(recorde_dias, 0), v_total), updated_at = now()
    WHERE profile_id = v_uid;
  ELSE
    -- volta como se tivesse estudado ontem: estudando hoje, a ofensiva continua subindo
    v_total := v_perdida;
    UPDATE streaks SET
      dias_consecutivos = v_perdida, ultimo_dia_ativo = app_hoje() - 1, ultimo_gap_dias = 0,
      ofensiva_perdida_dias = 0, recorde_dias = GREATEST(coalesce(recorde_dias, 0), v_perdida), updated_at = now()
    WHERE profile_id = v_uid;
  END IF;
  RETURN jsonb_build_object('ok', true, 'dias_restaurados', v_perdida, 'dias_total', v_total,
    'restantes', (SELECT quantidade FROM loja_inventario WHERE profile_id = v_uid AND item_id = v_item));
END;
$$;

-- ── 5) Presente de dedicação: Andressa ──────────────────────────────────────
DO $$
DECLARE
  v_andressa uuid := '1ad58b83-ab21-4ac9-bf2b-8504b00966e2';
  v_salva uuid;
BEGIN
  IF EXISTS (SELECT 1 FROM presentes WHERE profile_id = v_andressa AND titulo = 'Presente de dedicação 🏆') THEN RETURN; END IF;
  SELECT id INTO v_salva FROM loja_itens WHERE slug = 'restaurar_ofensiva';

  -- a ofensiva grande que ela tinha (recorde) fica disponível para recuperar
  UPDATE streaks SET ofensiva_perdida_dias = GREATEST(coalesce(ofensiva_perdida_dias, 0), coalesce(recorde_dias, 0))
  WHERE profile_id = v_andressa;

  PERFORM public.presente_entregar(
    v_andressa, NULL,
    'Presente de dedicação 🏆',
    'Andressa, você foi a primeira a passar de 30.000 pontos na Arena! Pela sua dedicação, ganhou a medalha exclusiva de 30 mil pontos e Salva-ofensivas: ao abrir o app, toque em recuperar para retomar a sua ofensiva de '
      || coalesce((SELECT recorde_dias FROM streaks WHERE profile_id = v_andressa), 0) || ' dias. 🔥',
    jsonb_build_array(jsonb_build_object('item_id', v_salva, 'quantidade', 3)),
    0
  );
END $$;
