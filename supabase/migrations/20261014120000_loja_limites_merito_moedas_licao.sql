-- Loja: Baú Lendário sem "nada", limite semanal de impulsos (4 por semana em dobro, triplo e escudo),
-- 20 moedas por lição de trilha concluída, medalhas de nível até 300, Rei da Arena só para o Top 1 atual,
-- 20 banners e 20 molduras novos.

-- ── Baú Lendário: sem a casa "nada" ─────────────────────────────────────────
UPDATE public.loja_itens
SET payload = jsonb_set(payload, '{premios}',
  (SELECT coalesce(jsonb_agg(e), '[]'::jsonb) FROM jsonb_array_elements(payload->'premios') e WHERE e->>'tipo' <> 'nada'))
WHERE slug = 'bau_lendario';

-- ── Limite semanal de impulsos ──────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.loja_compras_log (
  id BIGSERIAL PRIMARY KEY,
  profile_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  item_id UUID NOT NULL REFERENCES public.loja_itens(id) ON DELETE CASCADE,
  comprado_em TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS loja_compras_log_profile_em ON public.loja_compras_log (profile_id, comprado_em);
ALTER TABLE public.loja_compras_log ENABLE ROW LEVEL SECURITY;

UPDATE public.loja_itens SET payload = payload || '{"grupo_semanal":"dobro"}'::jsonb WHERE slug IN ('boost_x2_3', 'boost_x2_5');
UPDATE public.loja_itens SET payload = payload || '{"grupo_semanal":"triplo"}'::jsonb WHERE slug = 'boost_x3_3';
UPDATE public.loja_itens SET payload = payload || '{"grupo_semanal":"escudo"}'::jsonb WHERE slug IN ('escudo_30', 'escudo_60');

-- Segunda-feira 00:00 (horário de Brasília) da semana atual
CREATE OR REPLACE FUNCTION public.loja_inicio_semana()
RETURNS timestamptz LANGUAGE sql STABLE SET search_path = public AS $$
  SELECT date_trunc('week', public.app_hoje()::timestamp) AT TIME ZONE 'America/Sao_Paulo';
$$;

CREATE OR REPLACE FUNCTION public.loja_compras_semana(p_profile_id uuid)
RETURNS jsonb LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT coalesce(jsonb_object_agg(g, n), '{}'::jsonb) FROM (
    SELECT i.payload->>'grupo_semanal' AS g, count(*)::int AS n
    FROM loja_compras_log l JOIN loja_itens i ON i.id = l.item_id
    WHERE l.profile_id = p_profile_id AND l.comprado_em >= public.loja_inicio_semana()
      AND i.payload ? 'grupo_semanal'
    GROUP BY 1
  ) x;
$$;

-- ── Rei da Arena: só o 1º lugar ATUAL ───────────────────────────────────────
CREATE OR REPLACE FUNCTION public.arena_top1_atual()
RETURNS uuid LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT ar.profile_id
  FROM arena_ranking ar
  JOIN arena_temporadas t ON t.id = ar.temporada_id AND t.ativa = true
  JOIN profiles p ON p.id = ar.profile_id AND p.role IN ('student', 'teacher', 'admin')
  WHERE ar.pontos_temporada > 0
  ORDER BY ar.pontos_temporada DESC,
    coalesce(ar.tempo_total_melhor_ms, 999999999) ASC,
    coalesce(ar.melhor_rodada_pontos, 0) DESC,
    p.display_name ASC
  LIMIT 1;
$$;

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
    'top1_atual', public.arena_top1_atual() IS NOT DISTINCT FROM p_profile_id,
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
     AND (coalesce((p_req->>'top1_atual')::boolean, false) = false OR coalesce((pr->>'top1_atual')::boolean, false))
     AND (p_req->>'campeao' IS NULL OR coalesce((pr->>'campeao')::int, 0) >= (p_req->>'campeao')::int)
     AND (p_req->>'duelos_vencidos' IS NULL OR coalesce((pr->>'duelos_vencidos')::int, 0) >= (p_req->>'duelos_vencidos')::int);
END;
$$;

UPDATE public.loja_itens SET
  requisito = '{"top1_atual":true}'::jsonb,
  descricao = 'Só para quem é o 1º do ranking da Arena agora. Se alguém passar você, ela sai do seu perfil até você voltar ao topo.'
WHERE slug = 'medalha_top1';

-- Quem perdeu o topo perde a medalha equipada (vale também na troca de temporada)
CREATE OR REPLACE FUNCTION public.loja_revogar_rei_arena()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE v_rei uuid := public.arena_top1_atual();
BEGIN
  UPDATE profiles SET medalha_equipada_id = NULL
  WHERE medalha_equipada_id = (SELECT id FROM loja_itens WHERE slug = 'medalha_top1')
    AND id IS DISTINCT FROM v_rei;
  RETURN NULL;
END;
$$;

DROP TRIGGER IF EXISTS trg_loja_revogar_rei_ranking ON public.arena_ranking;
CREATE TRIGGER trg_loja_revogar_rei_ranking
  AFTER INSERT OR UPDATE OR DELETE ON public.arena_ranking
  FOR EACH STATEMENT EXECUTE FUNCTION public.loja_revogar_rei_arena();
DROP TRIGGER IF EXISTS trg_loja_revogar_rei_temporada ON public.arena_temporadas;
CREATE TRIGGER trg_loja_revogar_rei_temporada
  AFTER INSERT OR UPDATE ON public.arena_temporadas
  FOR EACH STATEMENT EXECUTE FUNCTION public.loja_revogar_rei_arena();

-- Já aplica para quem está com ela agora
UPDATE public.profiles SET medalha_equipada_id = NULL
WHERE medalha_equipada_id = (SELECT id FROM public.loja_itens WHERE slug = 'medalha_top1')
  AND id IS DISTINCT FROM public.arena_top1_atual();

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
  IF coalesce((v_item.requisito->>'top1_atual')::boolean, false) AND NOT public.loja_requisito_ok(v_uid, v_item.requisito) THEN
    RAISE EXCEPTION 'Só o 1º lugar atual do ranking da Arena pode usar esta medalha';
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

-- ── Comprar (com limite semanal dos impulsos) ───────────────────────────────
CREATE OR REPLACE FUNCTION public.comprar_item_loja(p_item_id uuid)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
  v_uid UUID := auth.uid(); v_item loja_itens%ROWTYPE; v_moedas INT; v_efeito TEXT; v_ja BOOLEAN; v_qtd INT;
  v_grupo TEXT; v_semana INT;
BEGIN
  IF v_uid IS NULL THEN RAISE EXCEPTION 'Não autenticado'; END IF;

  IF public.area_bloqueada_para('loja', v_uid) THEN
    RAISE EXCEPTION 'As compras da loja ainda não estão liberadas para a sua conta. Você pode olhar os itens; em breve poderá comprar.';
  END IF;

  SELECT * INTO v_item FROM loja_itens WHERE id = p_item_id AND ativo = true FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'Item não encontrado'; END IF;
  SELECT moedas INTO v_moedas FROM profiles WHERE id = v_uid FOR UPDATE;
  IF coalesce(v_moedas, 0) < v_item.preco_moedas THEN RAISE EXCEPTION 'Moedas insuficientes'; END IF;
  IF NOT public.loja_requisito_ok(v_uid, v_item.requisito) THEN
    RAISE EXCEPTION 'Você ainda não cumpre o requisito deste item';
  END IF;
  v_efeito := coalesce(v_item.payload->>'efeito', '');

  IF v_item.tipo IN ('tag', 'moldura', 'medalha', 'efeito_nome', 'banner') THEN
    SELECT EXISTS (SELECT 1 FROM loja_compras WHERE profile_id = v_uid AND item_id = p_item_id) INTO v_ja;
    IF v_ja THEN RAISE EXCEPTION 'Você já possui este item'; END IF;
    UPDATE profiles SET moedas = moedas - v_item.preco_moedas WHERE id = v_uid;
    INSERT INTO loja_compras (profile_id, item_id) VALUES (v_uid, p_item_id);
    RETURN jsonb_build_object('ok', true, 'tipo', v_item.tipo, 'item_id', p_item_id,
      'moedas', (SELECT moedas FROM profiles WHERE id = v_uid));
  END IF;

  IF v_item.tipo IN ('boost', 'bau') OR v_efeito = 'restaurar_ofensiva' THEN
    IF v_efeito = 'restaurar_ofensiva' AND coalesce((SELECT quantidade FROM loja_inventario
        WHERE profile_id = v_uid AND item_id = p_item_id), 0) >= 5 THEN
      RAISE EXCEPTION 'Você já tem 5 salva-ofensivas guardados (o máximo)';
    END IF;
    v_grupo := v_item.payload->>'grupo_semanal';
    IF v_grupo IS NOT NULL THEN
      v_semana := coalesce((public.loja_compras_semana(v_uid)->>v_grupo)::int, 0);
      IF v_semana >= 4 THEN
        RAISE EXCEPTION 'Limite da semana: você já comprou 4 deste impulso. Libera de novo na segunda-feira.';
      END IF;
      INSERT INTO loja_compras_log (profile_id, item_id) VALUES (v_uid, p_item_id);
    END IF;
    UPDATE profiles SET moedas = moedas - v_item.preco_moedas WHERE id = v_uid;
    INSERT INTO loja_inventario (profile_id, item_id, quantidade) VALUES (v_uid, p_item_id, 1)
    ON CONFLICT (profile_id, item_id) DO UPDATE SET quantidade = loja_inventario.quantidade + 1
    RETURNING quantidade INTO v_qtd;
    RETURN jsonb_build_object('ok', true, 'tipo', v_item.tipo, 'item_id', p_item_id, 'quantidade', v_qtd,
      'moedas', (SELECT moedas FROM profiles WHERE id = v_uid));
  END IF;

  RAISE EXCEPTION 'Item não suportado';
END;
$$;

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
    'compras_semana', public.loja_compras_semana(v_uid),
    'limite_semanal', 4,
    'progresso', public.loja_progresso(v_uid)
  );
END;
$$;

-- ── 20 moedas por lição de trilha concluída (só na 1ª vez; revisão não paga) ─
CREATE OR REPLACE FUNCTION public.finalizar_quiz(p_tentativa_id uuid)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
  v_tentativa tentativas_quiz%ROWTYPE;
  v_quiz quizzes%ROWTYPE;
  v_licao licoes%ROWTYPE;
  v_acertos INT;
  v_total INT;
  v_xp INT;
  v_nota NUMERIC;
  v_next_licao UUID;
  v_ja_concluida BOOLEAN := false;
  v_ofensiva_contou BOOLEAN := false;
  v_dias INT := 0;
  v_moedas INT := 0;
BEGIN
  IF auth.uid() IS NULL THEN
    RAISE EXCEPTION 'Não autenticado';
  END IF;

  SELECT * INTO v_tentativa FROM tentativas_quiz
  WHERE id = p_tentativa_id AND profile_id = auth.uid()
  FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Tentativa não encontrada';
  END IF;

  IF v_tentativa.finalizado_em IS NOT NULL THEN
    SELECT dias_consecutivos INTO v_dias FROM streaks WHERE profile_id = auth.uid();
    RETURN jsonb_build_object(
      'xp_ganho', v_tentativa.xp_ganho,
      'already_finished', true,
      'ofensiva_contou', false,
      'dias_consecutivos', coalesce(v_dias, 0),
      'revisao', false,
      'moedas_ganhas', 0
    );
  END IF;

  SELECT count(*) FILTER (WHERE correta), count(*)
  INTO v_acertos, v_total
  FROM respostas_aluno WHERE tentativa_id = p_tentativa_id;

  SELECT * INTO v_quiz FROM quizzes WHERE id = v_tentativa.quiz_id;
  SELECT * INTO v_licao FROM licoes WHERE id = v_quiz.licao_id;

  SELECT coalesce(status = 'completed', false) INTO v_ja_concluida
  FROM progresso_licao
  WHERE profile_id = auth.uid() AND licao_id = v_licao.id;

  v_nota := CASE WHEN v_total > 0 THEN round(100.0 * v_acertos / v_total, 2) ELSE 0 END;

  IF coalesce(v_ja_concluida, false) THEN
    v_xp := 0;
  ELSE
    v_xp := calcular_xp_quiz(v_acertos, v_total, v_quiz.xp_base);
    v_moedas := 20;
  END IF;

  UPDATE tentativas_quiz SET
    finalizado_em = now(),
    acertos = v_acertos,
    total = v_total,
    xp_ganho = v_xp
  WHERE id = p_tentativa_id;

  IF v_xp > 0 THEN
    INSERT INTO xp_eventos (profile_id, fonte, referencia_id, xp)
    VALUES (auth.uid(), 'quiz', p_tentativa_id, v_xp);
    UPDATE profiles SET xp_total = xp_total + v_xp WHERE id = auth.uid();
  END IF;

  IF v_moedas > 0 THEN
    UPDATE profiles SET moedas = coalesce(moedas, 0) + v_moedas WHERE id = auth.uid();
  END IF;

  v_ofensiva_contou := atualizar_streak(auth.uid());

  UPDATE progresso_licao SET
    status = 'completed',
    melhor_nota = GREATEST(coalesce(melhor_nota, 0), v_nota),
    tentativas = tentativas + 1,
    updated_at = now()
  WHERE profile_id = auth.uid() AND licao_id = v_licao.id;

  IF NOT FOUND THEN
    INSERT INTO progresso_licao (profile_id, licao_id, status, melhor_nota, tentativas)
    VALUES (auth.uid(), v_licao.id, 'completed', v_nota, 1);
  END IF;

  v_next_licao := public.proxima_licao_aprender(v_licao.id);

  IF v_next_licao IS NOT NULL THEN
    INSERT INTO progresso_licao (profile_id, licao_id, status)
    VALUES (auth.uid(), v_next_licao, 'available')
    ON CONFLICT (profile_id, licao_id)
    DO UPDATE SET status = 'available', updated_at = now()
    WHERE progresso_licao.status = 'locked';
  END IF;

  IF v_xp > 0 THEN
    PERFORM processar_ranking_apos_xp(auth.uid(), v_xp);
  END IF;
  PERFORM conceder_badges(auth.uid());
  PERFORM agendar_revisoes_tentativa(p_tentativa_id);

  SELECT dias_consecutivos INTO v_dias FROM streaks WHERE profile_id = auth.uid();

  RETURN jsonb_build_object(
    'xp_ganho', v_xp,
    'acertos', v_acertos,
    'total', v_total,
    'nota', v_nota,
    'ofensiva_contou', v_ofensiva_contou,
    'dias_consecutivos', coalesce(v_dias, 0),
    'revisao', coalesce(v_ja_concluida, false),
    'moedas_ganhas', v_moedas
  );
END;
$$;

-- ── Medalhas de nível até o 300 ─────────────────────────────────────────────
UPDATE public.loja_itens SET ordem = ordem + 13
WHERE tipo = 'medalha' AND slug NOT LIKE 'medalha\_nivel\_%' AND ordem >= 46;

INSERT INTO public.loja_itens (slug, nome, descricao, tipo, preco_moedas, payload, ordem, raridade, requisito)
SELECT 'medalha_nivel_' || n, 'Medalha Nível ' || n, 'Para quem chegou ao nível ' || n || '.', 'medalha', preco,
  jsonb_build_object('icone', icone, 'cor', cor, 'rotulo', 'Nv ' || n), ordem, raridade, jsonb_build_object('nivel', n)
FROM (VALUES
  (60, 1200, '🎖️', '#34d399', 46, 'lendario'),
  (70, 1400, '🏅', '#38bdf8', 47, 'lendario'),
  (80, 1600, '🌠', '#818cf8', 48, 'lendario'),
  (90, 1800, '🔱', '#2dd4bf', 49, 'lendario'),
  (100, 2000, '💯', '#ef4444', 50, 'lendario'),
  (125, 2400, '🦅', '#f59e0b', 51, 'lendario'),
  (150, 2800, '🐉', '#22c55e', 52, 'lendario'),
  (175, 3200, '☄️', '#fb923c', 53, 'lendario'),
  (200, 3600, '🌌', '#a78bfa', 54, 'lendario'),
  (225, 4000, '🪐', '#f472b6', 55, 'lendario'),
  (250, 4500, '⚜️', '#fde047', 56, 'lendario'),
  (275, 5000, '🗡️', '#e2e8f0', 57, 'lendario'),
  (300, 6000, '💠', '#67e8f9', 58, 'lendario')
) AS v(n, preco, icone, cor, ordem, raridade)
ON CONFLICT (slug) DO UPDATE SET nome = EXCLUDED.nome, descricao = EXCLUDED.descricao, preco_moedas = EXCLUDED.preco_moedas,
  payload = EXCLUDED.payload, ordem = EXCLUDED.ordem, raridade = EXCLUDED.raridade, requisito = EXCLUDED.requisito;

-- ── 20 banners novos ────────────────────────────────────────────────────────
INSERT INTO public.loja_itens (slug, nome, descricao, tipo, preco_moedas, payload, ordem, raridade, requisito) VALUES
('banner_cachoeira','Cachoeira na Floresta','Água caindo entre as pedras e névoa subindo.','banner',550,'{"estilo":"cachoeira","animado":true,"categoria":"paisagem"}',114,'epico',NULL),
('banner_vulcao','Vulcão em Erupção','Lava jorrando e cinzas no céu vermelho.','banner',950,'{"estilo":"vulcao","animado":true,"categoria":"paisagem"}',115,'lendario',NULL),
('banner_praia_lua','Praia ao Luar','Ondas calmas e a lua refletindo no mar.','banner',500,'{"estilo":"praia_lua","animado":true,"categoria":"paisagem"}',116,'epico',NULL),
('banner_pico_nevado','Pico Nevado','Neve caindo sobre as montanhas.','banner',500,'{"estilo":"pico_nevado","animado":true,"categoria":"paisagem"}',117,'epico',NULL),
('banner_deserto','Dunas do Deserto','Uma caravana de camelos cruzando as dunas.','banner',550,'{"estilo":"deserto","animado":true,"categoria":"paisagem"}',118,'epico',NULL),
('banner_cidade_chuva','Cidade na Chuva','Chuva caindo e letreiros neon refletindo.','banner',600,'{"estilo":"cidade_chuva","animado":true,"categoria":"paisagem"}',119,'epico',NULL),
('banner_vagalumes','Campo de Vaga-lumes','Vaga-lumes piscando num campo à noite.','banner',500,'{"estilo":"vagalumes","animado":true,"categoria":"paisagem"}',120,'epico',NULL),
('banner_baleia','Baleia no Oceano','Uma baleia nadando e soltando um jato d''água.','banner',900,'{"estilo":"baleia","animado":true,"categoria":"paisagem"}',121,'lendario',NULL),
('banner_eclipse','Eclipse Solar','A lua cobrindo o sol e a coroa brilhando.','banner',1000,'{"estilo":"eclipse","animado":true,"categoria":"paisagem"}',122,'lendario',NULL),
('banner_baloes','Balões ao Amanhecer','Balões de ar quente subindo no céu.','banner',550,'{"estilo":"baloes","animado":true,"categoria":"paisagem"}',123,'epico',NULL),
('banner_panda','Panda no Bambuzal','Um panda comendo bambu e folhas caindo.','banner',600,'{"estilo":"panda","animado":true,"categoria":"feminino"}',124,'epico',NULL),
('banner_bolhas','Bolhas de Sabão','Bolhas coloridas flutuando no céu.','banner',400,'{"estilo":"bolhas","animado":true,"categoria":"feminino"}',125,'raro',NULL),
('banner_doceria','Doceria Mágica','Cupcakes e granulado caindo do céu.','banner',550,'{"estilo":"doceria","animado":true,"categoria":"feminino"}',126,'epico',NULL),
('banner_patinadora','Patinadora no Gelo','Uma patinadora girando no lago congelado.','banner',900,'{"estilo":"patinadora","animado":true,"categoria":"feminino"}',127,'lendario',NULL),
('banner_lanternas','Lanternas Flutuantes','Lanternas de papel subindo sobre o lago.','banner',950,'{"estilo":"lanternas","animado":true,"categoria":"feminino"}',128,'lendario',NULL),
('banner_foguete','Lançamento de Foguete','Contagem, fogo e o foguete subindo.','banner',950,'{"estilo":"foguete","animado":true,"categoria":"masculino"}',129,'lendario',NULL),
('banner_basquete','Enterrada','A bola subindo e caindo direto na cesta.','banner',650,'{"estilo":"basquete","animado":true,"categoria":"masculino"}',130,'epico',NULL),
('banner_robo','Robô Gigante','Um robô gigante com olhos e antena piscando.','banner',700,'{"estilo":"robo","animado":true,"categoria":"masculino"}',131,'epico',NULL),
('banner_pirata','Navio Pirata','Um navio pirata balançando nas ondas.','banner',1000,'{"estilo":"pirata","animado":true,"categoria":"masculino"}',132,'lendario',NULL),
('banner_trem','Trem a Vapor','Um trem a vapor passando pelas montanhas.','banner',650,'{"estilo":"trem","animado":true,"categoria":"masculino"}',133,'epico',NULL)
ON CONFLICT (slug) DO UPDATE SET nome = EXCLUDED.nome, descricao = EXCLUDED.descricao, tipo = EXCLUDED.tipo,
  preco_moedas = EXCLUDED.preco_moedas, payload = EXCLUDED.payload, ordem = EXCLUDED.ordem,
  raridade = EXCLUDED.raridade, requisito = EXCLUDED.requisito;

-- ── 20 molduras novas (formas) ──────────────────────────────────────────────
INSERT INTO public.loja_itens (slug, nome, descricao, tipo, preco_moedas, payload, ordem, raridade, requisito) VALUES
('moldura_forma_lua','Lua Crescente (animada)','Uma lua crescente com estrelas piscando.','moldura',650,'{"cssClass":"moldura-forma-lua"}',46,'epico',NULL),
('moldura_forma_bolhas','Bolhas (animada)','Bolhas subindo em volta do avatar.','moldura',380,'{"cssClass":"moldura-forma-bolhas"}',47,'raro',NULL),
('moldura_forma_neve','Flocos de Neve (animada)','Flocos de neve girando devagar.','moldura',400,'{"cssClass":"moldura-forma-neve"}',48,'raro',NULL),
('moldura_forma_trevo','Trevo da Sorte','Trevos de quatro folhas em volta.','moldura',380,'{"cssClass":"moldura-forma-trevo"}',49,'raro',NULL),
('moldura_forma_relampago','Relâmpagos (animada)','Raios piscando em volta do avatar.','moldura',800,'{"cssClass":"moldura-forma-relampago"}',50,'epico',NULL),
('moldura_forma_orbita','Órbita (animada)','Planetas girando em órbita.','moldura',850,'{"cssClass":"moldura-forma-orbita"}',51,'epico',NULL),
('moldura_forma_escamas','Escamas de Dragão','Escamas verdes e chifres de dragão.','moldura',900,'{"cssClass":"moldura-forma-escamas"}',52,'epico',NULL),
('moldura_forma_cometa','Cometa (animada)','Um cometa dando voltas no avatar.','moldura',750,'{"cssClass":"moldura-forma-cometa"}',53,'epico',NULL),
('moldura_forma_notas','Notas Musicais (animada)','Notas musicais flutuando.','moldura',420,'{"cssClass":"moldura-forma-notas"}',54,'raro',NULL),
('moldura_forma_pixel','Pixel Retrô','Moldura em pixels de videogame.','moldura',400,'{"cssClass":"moldura-forma-pixel"}',55,'raro',NULL),
('moldura_forma_escudo','Escudo de Guerreiro','Um escudo de metal com rebites.','moldura',700,'{"cssClass":"moldura-forma-escudo"}',56,'epico',NULL),
('moldura_forma_ondas','Ondas do Mar (animada)','Ondas azuis girando em volta.','moldura',650,'{"cssClass":"moldura-forma-ondas"}',57,'epico',NULL),
('moldura_forma_abobora','Abóbora','Uma abóbora sorridente atrás do avatar.','moldura',380,'{"cssClass":"moldura-forma-abobora"}',58,'raro',NULL),
('moldura_forma_portal','Portal Mágico (animada)','Um portal roxo girando.','moldura',1600,'{"cssClass":"moldura-forma-portal"}',59,'lendario',NULL),
('moldura_forma_joias','Joias Brilhantes (animada)','Pedras preciosas cintilando.','moldura',800,'{"cssClass":"moldura-forma-joias"}',60,'epico',NULL),
('moldura_forma_sakura','Sakura (animada)','Pétalas de cerejeira caindo.','moldura',420,'{"cssClass":"moldura-forma-sakura"}',61,'raro',NULL),
('moldura_forma_teia','Teia Neon','Uma teia neon com aranhinha.','moldura',700,'{"cssClass":"moldura-forma-teia"}',62,'epico',NULL),
('moldura_forma_galaxia','Galáxia (animada)','Braços de galáxia girando com estrelas.','moldura',1800,'{"cssClass":"moldura-forma-galaxia"}',63,'lendario',NULL),
('moldura_forma_fenix','Fênix (animada)','Asas de fogo de uma fênix.','moldura',2400,'{"cssClass":"moldura-forma-fenix"}',64,'lendario',NULL),
('moldura_forma_arco_iris','Arco-íris nas Nuvens','Um arco-íris saindo das nuvens.','moldura',450,'{"cssClass":"moldura-forma-arco_iris"}',65,'raro',NULL)
ON CONFLICT (slug) DO UPDATE SET nome = EXCLUDED.nome, descricao = EXCLUDED.descricao, tipo = EXCLUDED.tipo,
  preco_moedas = EXCLUDED.preco_moedas, payload = EXCLUDED.payload, ordem = EXCLUDED.ordem,
  raridade = EXCLUDED.raridade, requisito = EXCLUDED.requisito;

-- Banners/molduras novos entram desligados: o site publicado ainda não sabe desenhá-los.
-- A migração seguinte (ativar) liga junto com o deploy do front.
UPDATE public.loja_itens SET ativo = false
WHERE slug IN ('banner_cachoeira','banner_vulcao','banner_praia_lua','banner_pico_nevado','banner_deserto','banner_cidade_chuva',
  'banner_vagalumes','banner_baleia','banner_eclipse','banner_baloes','banner_panda','banner_bolhas','banner_doceria',
  'banner_patinadora','banner_lanternas','banner_foguete','banner_basquete','banner_robo','banner_pirata','banner_trem')
  OR slug IN ('moldura_forma_lua','moldura_forma_bolhas','moldura_forma_neve','moldura_forma_trevo','moldura_forma_relampago',
  'moldura_forma_orbita','moldura_forma_escamas','moldura_forma_cometa','moldura_forma_notas','moldura_forma_pixel',
  'moldura_forma_escudo','moldura_forma_ondas','moldura_forma_abobora','moldura_forma_portal','moldura_forma_joias',
  'moldura_forma_sakura','moldura_forma_teia','moldura_forma_galaxia','moldura_forma_fenix','moldura_forma_arco_iris');

REVOKE ALL ON FUNCTION public.loja_compras_semana(uuid), public.arena_top1_atual(), public.loja_revogar_rei_arena() FROM PUBLIC;
