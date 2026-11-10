-- ═══════════════════════════════════════════════════════════════════════════
-- Jogo do Impostor (Arena) — salas online em tempo real + temas/palavras.
-- Regras:
--  * Todos recebem a mesma palavra secreta do tema, menos o(s) impostor(es).
--  * Falas por turno (1 min cada, N rodadas). Depois o chat abre para todos.
--  * Votação: o mais votado é eliminado. Impostor eliminado = tripulação vence;
--    empate ou inocente eliminado = impostor vence.
--  * Se o impostor digitar a palavra secreta na ÚLTIMA rodada, vence na hora.
-- Também: InfoIce (área 'snowboard') fica bloqueado; nova área 'impostor' no painel.
-- ═══════════════════════════════════════════════════════════════════════════

-- ── Áreas (painel) ──────────────────────────────────────────────────────────
INSERT INTO public.areas_app (chave, titulo, descricao, bloqueado, ordem, modo_liberacao)
VALUES ('impostor', 'Jogo do Impostor', 'Card e salas do Jogo do Impostor na Arena.', false, 5, 'todos')
ON CONFLICT (chave) DO NOTHING;

UPDATE public.areas_app SET modo_liberacao = 'bloqueado' WHERE chave = 'snowboard';

-- ── Tabelas ─────────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.impostor_temas (
  slug text PRIMARY KEY,
  nome text NOT NULL,
  emoji text NOT NULL DEFAULT '⭐',
  ordem int NOT NULL DEFAULT 100
);

CREATE TABLE IF NOT EXISTS public.impostor_palavras (
  id bigserial PRIMARY KEY,
  tema text NOT NULL REFERENCES public.impostor_temas(slug) ON DELETE CASCADE,
  categoria text NOT NULL,
  palavra text NOT NULL,
  UNIQUE (tema, palavra)
);

CREATE TABLE IF NOT EXISTS public.impostor_salas (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  codigo text NOT NULL UNIQUE,
  nome text,
  host_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  publica boolean NOT NULL DEFAULT true,
  fechada boolean NOT NULL DEFAULT false,
  tema text NOT NULL DEFAULT 'classico' REFERENCES public.impostor_temas(slug),
  dois_impostores boolean NOT NULL DEFAULT false,
  dica_impostor boolean NOT NULL DEFAULT false,
  falas_por_turno boolean NOT NULL DEFAULT true,
  rodadas_total int NOT NULL DEFAULT 3 CHECK (rodadas_total BETWEEN 1 AND 5),
  status text NOT NULL DEFAULT 'lobby' CHECK (status IN ('lobby','falas','chat','votacao','fim')),
  partida int NOT NULL DEFAULT 0,
  rodada int NOT NULL DEFAULT 0,
  turno_idx int NOT NULL DEFAULT 0,
  ordem uuid[] NOT NULL DEFAULT '{}',
  fase_inicio timestamptz,
  vencedor text CHECK (vencedor IN ('tripulacao','impostor')),
  motivo text,
  eliminado_id uuid,
  criado_em timestamptz NOT NULL DEFAULT now(),
  atualizado_em timestamptz NOT NULL DEFAULT now()
);

-- Palavra e impostores: nunca expostos por SELECT (só via RPC).
CREATE TABLE IF NOT EXISTS public.impostor_segredos (
  sala_id uuid PRIMARY KEY REFERENCES public.impostor_salas(id) ON DELETE CASCADE,
  palavra text NOT NULL,
  categoria text NOT NULL,
  impostores uuid[] NOT NULL
);

CREATE TABLE IF NOT EXISTS public.impostor_membros (
  sala_id uuid NOT NULL REFERENCES public.impostor_salas(id) ON DELETE CASCADE,
  profile_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  nome text NOT NULL,
  voto uuid,
  entrou_em timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (sala_id, profile_id)
);
CREATE INDEX IF NOT EXISTS impostor_membros_profile_idx ON public.impostor_membros (profile_id);

CREATE TABLE IF NOT EXISTS public.impostor_mensagens (
  id bigserial PRIMARY KEY,
  sala_id uuid NOT NULL REFERENCES public.impostor_salas(id) ON DELETE CASCADE,
  partida int NOT NULL,
  profile_id uuid,
  nome text NOT NULL,
  texto text NOT NULL,
  tipo text NOT NULL CHECK (tipo IN ('fala','chat')),
  rodada int NOT NULL DEFAULT 0,
  criado_em timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS impostor_mensagens_sala_idx ON public.impostor_mensagens (sala_id, partida, id);

-- ── RLS ─────────────────────────────────────────────────────────────────────
CREATE OR REPLACE FUNCTION public.impostor_sou_membro(p_sala_id uuid)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO 'public' AS $$
  SELECT EXISTS (SELECT 1 FROM impostor_membros WHERE sala_id = p_sala_id AND profile_id = auth.uid());
$$;

ALTER TABLE public.impostor_temas ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.impostor_palavras ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.impostor_salas ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.impostor_segredos ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.impostor_membros ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.impostor_mensagens ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS impostor_salas_select ON public.impostor_salas;
CREATE POLICY impostor_salas_select ON public.impostor_salas
  FOR SELECT TO authenticated USING (public.impostor_sou_membro(id));
DROP POLICY IF EXISTS impostor_membros_select ON public.impostor_membros;
CREATE POLICY impostor_membros_select ON public.impostor_membros
  FOR SELECT TO authenticated USING (public.impostor_sou_membro(sala_id));
DROP POLICY IF EXISTS impostor_mensagens_select ON public.impostor_mensagens;
CREATE POLICY impostor_mensagens_select ON public.impostor_mensagens
  FOR SELECT TO authenticated USING (public.impostor_sou_membro(sala_id));

REVOKE INSERT, UPDATE, DELETE ON public.impostor_temas, public.impostor_palavras, public.impostor_salas,
  public.impostor_segredos, public.impostor_membros, public.impostor_mensagens FROM anon, authenticated;

DO $$ BEGIN ALTER PUBLICATION supabase_realtime ADD TABLE public.impostor_salas; EXCEPTION WHEN duplicate_object THEN NULL; END $$;
DO $$ BEGIN ALTER PUBLICATION supabase_realtime ADD TABLE public.impostor_membros; EXCEPTION WHEN duplicate_object THEN NULL; END $$;
DO $$ BEGIN ALTER PUBLICATION supabase_realtime ADD TABLE public.impostor_mensagens; EXCEPTION WHEN duplicate_object THEN NULL; END $$;

-- ── Helpers internos ────────────────────────────────────────────────────────
CREATE OR REPLACE FUNCTION public.impostor_norm(t text)
RETURNS text LANGUAGE sql IMMUTABLE AS $$
  SELECT regexp_replace(lower(translate(coalesce(t, ''),
    'ÁÀÂÃÄÉÈÊËÍÌÎÏÓÒÔÕÖÚÙÛÜÇÑáàâãäéèêëíìîïóòôõöúùûüçñ',
    'AAAAAEEEEIIIIOOOOOUUUUCNaaaaaeeeeiiiiooooouuuucn')), '[^a-z0-9]', '', 'g');
$$;

CREATE OR REPLACE FUNCTION public.impostor_payload(p_sala_id uuid)
RETURNS jsonb LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path TO 'public' AS $$
DECLARE
  v_uid uuid := auth.uid();
  s impostor_salas%ROWTYPE;
  seg impostor_segredos%ROWTYPE;
  v_tema impostor_temas%ROWTYPE;
  v_em_jogo boolean;
  v_na_partida boolean;
  v_imp boolean := false;
  v_res jsonb;
BEGIN
  SELECT * INTO s FROM impostor_salas WHERE id = p_sala_id;
  IF NOT FOUND THEN RETURN NULL; END IF;
  SELECT * INTO seg FROM impostor_segredos WHERE sala_id = p_sala_id;
  SELECT * INTO v_tema FROM impostor_temas WHERE slug = s.tema;

  v_em_jogo := s.status <> 'lobby';
  v_na_partida := v_em_jogo AND v_uid = ANY (s.ordem);
  IF v_na_partida AND seg.sala_id IS NOT NULL THEN
    v_imp := v_uid = ANY (seg.impostores);
  END IF;

  IF s.status = 'fim' THEN
    v_res := jsonb_build_object(
      'vencedor', s.vencedor,
      'motivo', s.motivo,
      'palavra', seg.palavra,
      'categoria', seg.categoria,
      'impostores', to_jsonb(seg.impostores),
      'eliminado_id', s.eliminado_id,
      'votos', coalesce((
        SELECT jsonb_agg(jsonb_build_object('profile_id', m.profile_id, 'alvo', m.voto))
        FROM impostor_membros m WHERE m.sala_id = p_sala_id AND m.voto IS NOT NULL
      ), '[]'::jsonb)
    );
  END IF;

  RETURN jsonb_build_object(
    'sala_id', s.id,
    'codigo', s.codigo,
    'nome', s.nome,
    'host_id', s.host_id,
    'publica', s.publica,
    'fechada', s.fechada,
    'tema', s.tema,
    'tema_nome', v_tema.nome,
    'tema_emoji', v_tema.emoji,
    'dois_impostores', s.dois_impostores,
    'dica_impostor', s.dica_impostor,
    'falas_por_turno', s.falas_por_turno,
    'rodadas_total', s.rodadas_total,
    'status', s.status,
    'partida', s.partida,
    'rodada', s.rodada,
    'turno_idx', s.turno_idx,
    'ordem', to_jsonb(s.ordem),
    'falante_id', CASE WHEN s.status = 'falas' THEN s.ordem[s.turno_idx + 1] END,
    'fase_inicio', s.fase_inicio,
    'agora', now(),
    'dur', jsonb_build_object('fala', 60, 'chat', 90, 'voto', 60),
    'membros', coalesce((
      SELECT jsonb_agg(jsonb_build_object(
        'profile_id', m.profile_id,
        'nome', m.nome,
        'avatar_url', p.avatar_url,
        'votou', m.voto IS NOT NULL,
        'na_partida', m.profile_id = ANY (s.ordem)
      ) ORDER BY m.entrou_em)
      FROM impostor_membros m LEFT JOIN profiles p ON p.id = m.profile_id
      WHERE m.sala_id = p_sala_id
    ), '[]'::jsonb),
    'mensagens', coalesce((
      SELECT jsonb_agg(to_jsonb(x) ORDER BY x.id)
      FROM (
        SELECT id, profile_id, nome, texto, tipo, rodada, criado_em
        FROM impostor_mensagens
        WHERE sala_id = p_sala_id AND partida = s.partida
        ORDER BY id DESC LIMIT 150
      ) x
    ), '[]'::jsonb),
    'eu', jsonb_build_object(
      'profile_id', v_uid,
      'funcao', CASE WHEN NOT v_em_jogo THEN NULL
                     WHEN NOT v_na_partida THEN 'espectador'
                     WHEN v_imp THEN 'impostor' ELSE 'tripulante' END,
      'palavra', CASE WHEN v_na_partida AND NOT v_imp THEN seg.palavra END,
      'dica', CASE WHEN v_imp AND s.dica_impostor THEN seg.categoria END,
      'voto', (SELECT voto FROM impostor_membros WHERE sala_id = p_sala_id AND profile_id = v_uid)
    ),
    'resultado', v_res
  );
END;
$$;

CREATE OR REPLACE FUNCTION public.impostor_avancar_turno(p_sala_id uuid)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $$
DECLARE s impostor_salas%ROWTYPE;
BEGIN
  SELECT * INTO s FROM impostor_salas WHERE id = p_sala_id FOR UPDATE;
  IF NOT FOUND OR s.status <> 'falas' THEN RETURN; END IF;
  IF s.turno_idx + 1 < coalesce(array_length(s.ordem, 1), 0) THEN
    UPDATE impostor_salas SET turno_idx = turno_idx + 1, fase_inicio = now(), atualizado_em = now() WHERE id = p_sala_id;
  ELSIF s.rodada < s.rodadas_total THEN
    UPDATE impostor_salas SET rodada = rodada + 1, turno_idx = 0, fase_inicio = now(), atualizado_em = now() WHERE id = p_sala_id;
  ELSE
    UPDATE impostor_salas SET status = 'chat', fase_inicio = now(), atualizado_em = now() WHERE id = p_sala_id;
  END IF;
END;
$$;

CREATE OR REPLACE FUNCTION public.impostor_apurar(p_sala_id uuid)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $$
DECLARE
  s impostor_salas%ROWTYPE;
  seg impostor_segredos%ROWTYPE;
  v_top uuid;
  v_empates int;
BEGIN
  SELECT * INTO s FROM impostor_salas WHERE id = p_sala_id FOR UPDATE;
  IF NOT FOUND OR s.status <> 'votacao' THEN RETURN; END IF;
  SELECT * INTO seg FROM impostor_segredos WHERE sala_id = p_sala_id;

  WITH c AS (
    SELECT voto, count(*) AS n FROM impostor_membros
    WHERE sala_id = p_sala_id AND voto IS NOT NULL AND profile_id = ANY (s.ordem)
    GROUP BY voto
  )
  SELECT (SELECT voto FROM c ORDER BY n DESC LIMIT 1),
         (SELECT count(*) FROM c WHERE n = (SELECT max(n) FROM c))
  INTO v_top, v_empates;

  IF v_top IS NULL OR v_empates > 1 THEN
    UPDATE impostor_salas SET status = 'fim', vencedor = 'impostor', motivo = 'empate', eliminado_id = NULL,
      fase_inicio = now(), atualizado_em = now() WHERE id = p_sala_id;
  ELSIF v_top = ANY (seg.impostores) THEN
    UPDATE impostor_salas SET status = 'fim', vencedor = 'tripulacao', motivo = 'descoberto', eliminado_id = v_top,
      fase_inicio = now(), atualizado_em = now() WHERE id = p_sala_id;
  ELSE
    UPDATE impostor_salas SET status = 'fim', vencedor = 'impostor', motivo = 'errou', eliminado_id = v_top,
      fase_inicio = now(), atualizado_em = now() WHERE id = p_sala_id;
  END IF;
END;
$$;

CREATE OR REPLACE FUNCTION public.impostor_sair_interno(p_sala_id uuid, p_uid uuid)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $$
DECLARE
  s impostor_salas%ROWTYPE;
  seg impostor_segredos%ROWTYPE;
  v_idx int;
  v_ordem uuid[];
  v_n int;
  v_turno int;
BEGIN
  DELETE FROM impostor_membros WHERE sala_id = p_sala_id AND profile_id = p_uid;
  IF NOT FOUND THEN RETURN; END IF;

  SELECT * INTO s FROM impostor_salas WHERE id = p_sala_id FOR UPDATE;
  IF NOT FOUND THEN RETURN; END IF;

  IF NOT EXISTS (SELECT 1 FROM impostor_membros WHERE sala_id = p_sala_id) THEN
    DELETE FROM impostor_salas WHERE id = p_sala_id;
    RETURN;
  END IF;

  IF s.host_id = p_uid THEN
    UPDATE impostor_salas SET host_id = (
      SELECT profile_id FROM impostor_membros WHERE sala_id = p_sala_id ORDER BY entrou_em LIMIT 1
    ) WHERE id = p_sala_id;
  END IF;

  UPDATE impostor_salas SET atualizado_em = now() WHERE id = p_sala_id;

  IF NOT (p_uid = ANY (s.ordem)) OR s.status NOT IN ('falas','chat','votacao') THEN
    RETURN;
  END IF;

  SELECT * INTO seg FROM impostor_segredos WHERE sala_id = p_sala_id;
  v_idx := array_position(s.ordem, p_uid) - 1; -- 0-based
  v_ordem := array_remove(s.ordem, p_uid);
  v_n := coalesce(array_length(v_ordem, 1), 0);
  UPDATE impostor_membros SET voto = NULL WHERE sala_id = p_sala_id AND voto = p_uid;

  IF NOT EXISTS (SELECT 1 FROM unnest(seg.impostores) i WHERE i = ANY (v_ordem)) THEN
    UPDATE impostor_salas SET ordem = v_ordem, status = 'fim', vencedor = 'tripulacao', motivo = 'saiu',
      eliminado_id = NULL, fase_inicio = now() WHERE id = p_sala_id;
    RETURN;
  END IF;

  IF v_n < 3 THEN
    UPDATE impostor_salas SET ordem = '{}', status = 'lobby', rodada = 0, turno_idx = 0, fase_inicio = NULL
    WHERE id = p_sala_id;
    UPDATE impostor_membros SET voto = NULL WHERE sala_id = p_sala_id;
    RETURN;
  END IF;

  v_turno := s.turno_idx;
  IF s.status = 'falas' AND v_idx < s.turno_idx THEN
    v_turno := s.turno_idx - 1;
    UPDATE impostor_salas SET ordem = v_ordem, turno_idx = v_turno WHERE id = p_sala_id;
  ELSIF s.status = 'falas' AND v_idx = s.turno_idx THEN
    -- quem estava falando saiu: o próximo assume a vez
    IF v_turno >= v_n THEN
      UPDATE impostor_salas SET ordem = v_ordem, turno_idx = v_n - 1 WHERE id = p_sala_id;
      PERFORM public.impostor_avancar_turno(p_sala_id);
    ELSE
      UPDATE impostor_salas SET ordem = v_ordem, fase_inicio = now() WHERE id = p_sala_id;
    END IF;
  ELSE
    UPDATE impostor_salas SET ordem = v_ordem WHERE id = p_sala_id;
  END IF;

  IF s.status = 'votacao' AND NOT EXISTS (
    SELECT 1 FROM impostor_membros WHERE sala_id = p_sala_id AND voto IS NULL AND profile_id = ANY (v_ordem)
  ) THEN
    PERFORM public.impostor_apurar(p_sala_id);
  END IF;
END;
$$;

REVOKE EXECUTE ON FUNCTION public.impostor_payload(uuid) FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.impostor_avancar_turno(uuid) FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.impostor_apurar(uuid) FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.impostor_sair_interno(uuid, uuid) FROM PUBLIC, anon, authenticated;

-- ── RPCs públicas ───────────────────────────────────────────────────────────
CREATE OR REPLACE FUNCTION public.impostor_listar_temas()
RETURNS jsonb LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO 'public' AS $$
  SELECT coalesce(jsonb_agg(jsonb_build_object(
    'slug', t.slug, 'nome', t.nome, 'emoji', t.emoji,
    'total', (SELECT count(*) FROM impostor_palavras p WHERE p.tema = t.slug)
  ) ORDER BY t.ordem, t.nome), '[]'::jsonb)
  FROM impostor_temas t;
$$;

CREATE OR REPLACE FUNCTION public.impostor_palavras_tema(p_tema text)
RETURNS jsonb LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO 'public' AS $$
  SELECT coalesce(jsonb_agg(jsonb_build_object('palavra', palavra, 'categoria', categoria) ORDER BY id), '[]'::jsonb)
  FROM impostor_palavras WHERE tema = p_tema;
$$;

CREATE OR REPLACE FUNCTION public.impostor_listar_salas()
RETURNS jsonb LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO 'public' AS $$
  SELECT coalesce(jsonb_agg(jsonb_build_object(
    'codigo', x.codigo, 'nome', x.nome, 'tema_nome', x.tema_nome, 'tema_emoji', x.tema_emoji,
    'host_nome', x.host_nome, 'jogadores', x.n, 'em_jogo', x.status <> 'lobby'
  ) ORDER BY x.atualizado_em DESC), '[]'::jsonb)
  FROM (
    SELECT s.codigo, s.nome, s.status, s.atualizado_em, t.nome AS tema_nome, t.emoji AS tema_emoji,
      (SELECT m.nome FROM impostor_membros m WHERE m.sala_id = s.id AND m.profile_id = s.host_id) AS host_nome,
      (SELECT count(*) FROM impostor_membros m WHERE m.sala_id = s.id) AS n
    FROM impostor_salas s JOIN impostor_temas t ON t.slug = s.tema
    WHERE s.publica AND NOT s.fechada AND s.atualizado_em > now() - interval '2 hours'
    ORDER BY s.atualizado_em DESC
    LIMIT 30
  ) x
  WHERE x.n > 0;
$$;

CREATE OR REPLACE FUNCTION public.impostor_criar_sala(p_nome text, p_nome_sala text, p_publica boolean, p_tema text)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $$
DECLARE
  v_uid uuid := auth.uid();
  v_nome text;
  v_codigo text;
  v_id uuid;
  r record;
BEGIN
  IF v_uid IS NULL THEN RAISE EXCEPTION 'Faça login para jogar'; END IF;
  IF public.area_bloqueada_para('impostor', v_uid) THEN RAISE EXCEPTION 'Jogo do Impostor indisponível no momento'; END IF;

  v_nome := left(nullif(trim(p_nome), ''), 20);
  IF v_nome IS NULL THEN
    SELECT left(coalesce(nullif(trim(display_name), ''), username, 'Jogador'), 20) INTO v_nome FROM profiles WHERE id = v_uid;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM impostor_temas WHERE slug = p_tema) THEN p_tema := 'classico'; END IF;

  -- limpeza: salas paradas há mais de 1 dia
  DELETE FROM impostor_salas WHERE atualizado_em < now() - interval '1 day';

  FOR r IN SELECT sala_id FROM impostor_membros WHERE profile_id = v_uid LOOP
    PERFORM public.impostor_sair_interno(r.sala_id, v_uid);
  END LOOP;

  LOOP
    v_codigo := '';
    FOR i IN 1..6 LOOP
      v_codigo := v_codigo || substr('ABCDEFGHJKLMNPQRSTUVWXYZ23456789', 1 + floor(random() * 32)::int, 1);
    END LOOP;
    EXIT WHEN NOT EXISTS (SELECT 1 FROM impostor_salas WHERE codigo = v_codigo);
  END LOOP;

  INSERT INTO impostor_salas (codigo, nome, host_id, publica, tema)
  VALUES (v_codigo, left(nullif(trim(p_nome_sala), ''), 30), v_uid, coalesce(p_publica, true), p_tema)
  RETURNING id INTO v_id;
  INSERT INTO impostor_membros (sala_id, profile_id, nome) VALUES (v_id, v_uid, v_nome);

  RETURN public.impostor_payload(v_id);
END;
$$;

CREATE OR REPLACE FUNCTION public.impostor_entrar_sala(p_codigo text, p_nome text)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $$
DECLARE
  v_uid uuid := auth.uid();
  s impostor_salas%ROWTYPE;
  v_nome text;
  r record;
BEGIN
  IF v_uid IS NULL THEN RAISE EXCEPTION 'Faça login para jogar'; END IF;
  IF public.area_bloqueada_para('impostor', v_uid) THEN RAISE EXCEPTION 'Jogo do Impostor indisponível no momento'; END IF;

  SELECT * INTO s FROM impostor_salas WHERE codigo = upper(trim(p_codigo));
  IF NOT FOUND THEN RAISE EXCEPTION 'Sala não encontrada. Confira o código.'; END IF;

  v_nome := left(nullif(trim(p_nome), ''), 20);
  IF v_nome IS NULL THEN
    SELECT left(coalesce(nullif(trim(display_name), ''), username, 'Jogador'), 20) INTO v_nome FROM profiles WHERE id = v_uid;
  END IF;

  IF EXISTS (SELECT 1 FROM impostor_membros WHERE sala_id = s.id AND profile_id = v_uid) THEN
    UPDATE impostor_membros SET nome = v_nome WHERE sala_id = s.id AND profile_id = v_uid;
    RETURN public.impostor_payload(s.id);
  END IF;

  IF s.fechada THEN RAISE EXCEPTION 'Essa sala está fechada.'; END IF;
  IF (SELECT count(*) FROM impostor_membros WHERE sala_id = s.id) >= 15 THEN
    RAISE EXCEPTION 'Sala cheia (máximo 15 jogadores).';
  END IF;

  FOR r IN SELECT sala_id FROM impostor_membros WHERE profile_id = v_uid LOOP
    PERFORM public.impostor_sair_interno(r.sala_id, v_uid);
  END LOOP;

  INSERT INTO impostor_membros (sala_id, profile_id, nome) VALUES (s.id, v_uid, v_nome);
  UPDATE impostor_salas SET atualizado_em = now() WHERE id = s.id;
  RETURN public.impostor_payload(s.id);
END;
$$;

CREATE OR REPLACE FUNCTION public.impostor_obter(p_sala_id uuid)
RETURNS jsonb LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path TO 'public' AS $$
BEGIN
  IF NOT public.impostor_sou_membro(p_sala_id) THEN RETURN NULL; END IF;
  RETURN public.impostor_payload(p_sala_id);
END;
$$;

-- Sala atual do usuário (para reconectar após recarregar a página).
CREATE OR REPLACE FUNCTION public.impostor_minha_sala()
RETURNS jsonb LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path TO 'public' AS $$
DECLARE v_id uuid;
BEGIN
  SELECT m.sala_id INTO v_id FROM impostor_membros m JOIN impostor_salas s ON s.id = m.sala_id
  WHERE m.profile_id = auth.uid() AND s.atualizado_em > now() - interval '2 hours'
  ORDER BY m.entrou_em DESC LIMIT 1;
  IF v_id IS NULL THEN RETURN NULL; END IF;
  RETURN public.impostor_payload(v_id);
END;
$$;

CREATE OR REPLACE FUNCTION public.impostor_configurar(
  p_sala_id uuid, p_tema text, p_dois_impostores boolean, p_dica_impostor boolean,
  p_falas_por_turno boolean, p_fechada boolean, p_rodadas int
)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $$
DECLARE s impostor_salas%ROWTYPE;
BEGIN
  SELECT * INTO s FROM impostor_salas WHERE id = p_sala_id FOR UPDATE;
  IF NOT FOUND OR s.host_id <> auth.uid() THEN RAISE EXCEPTION 'Só o dono da sala pode configurar.'; END IF;
  IF s.status NOT IN ('lobby','fim') THEN RAISE EXCEPTION 'Aguarde a partida terminar para configurar.'; END IF;

  UPDATE impostor_salas SET
    tema = CASE WHEN EXISTS (SELECT 1 FROM impostor_temas WHERE slug = p_tema) THEN p_tema ELSE tema END,
    dois_impostores = coalesce(p_dois_impostores, dois_impostores),
    dica_impostor = coalesce(p_dica_impostor, dica_impostor),
    falas_por_turno = coalesce(p_falas_por_turno, falas_por_turno),
    fechada = coalesce(p_fechada, fechada),
    rodadas_total = greatest(1, least(5, coalesce(p_rodadas, rodadas_total))),
    atualizado_em = now()
  WHERE id = p_sala_id;
  RETURN public.impostor_payload(p_sala_id);
END;
$$;

CREATE OR REPLACE FUNCTION public.impostor_iniciar(p_sala_id uuid)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $$
DECLARE
  s impostor_salas%ROWTYPE;
  v_pal text;
  v_cat text;
  v_ordem uuid[];
  v_imp uuid[];
  v_n int;
  v_tmp uuid;
BEGIN
  SELECT * INTO s FROM impostor_salas WHERE id = p_sala_id FOR UPDATE;
  IF NOT FOUND OR s.host_id <> auth.uid() THEN RAISE EXCEPTION 'Só o dono da sala pode iniciar.'; END IF;
  IF s.status NOT IN ('lobby','fim') THEN RAISE EXCEPTION 'A partida já começou.'; END IF;

  v_ordem := ARRAY(SELECT profile_id FROM impostor_membros WHERE sala_id = p_sala_id ORDER BY random());
  v_n := coalesce(array_length(v_ordem, 1), 0);
  IF v_n < 3 THEN RAISE EXCEPTION 'Mínimo de 3 jogadores para iniciar.'; END IF;

  SELECT palavra, categoria INTO v_pal, v_cat FROM impostor_palavras WHERE tema = s.tema ORDER BY random() LIMIT 1;
  IF v_pal IS NULL THEN RAISE EXCEPTION 'Esse tema ainda não tem palavras.'; END IF;

  v_imp := ARRAY(
    SELECT x FROM unnest(v_ordem) x ORDER BY random()
    LIMIT CASE WHEN s.dois_impostores AND v_n >= 7 THEN 2 ELSE 1 END
  );

  -- o impostor nunca começa falando
  IF v_ordem[1] = ANY (v_imp) THEN
    FOR i IN 2..v_n LOOP
      IF NOT (v_ordem[i] = ANY (v_imp)) THEN
        v_tmp := v_ordem[1]; v_ordem[1] := v_ordem[i]; v_ordem[i] := v_tmp;
        EXIT;
      END IF;
    END LOOP;
  END IF;

  INSERT INTO impostor_segredos (sala_id, palavra, categoria, impostores)
  VALUES (p_sala_id, v_pal, v_cat, v_imp)
  ON CONFLICT (sala_id) DO UPDATE SET palavra = EXCLUDED.palavra, categoria = EXCLUDED.categoria, impostores = EXCLUDED.impostores;

  UPDATE impostor_membros SET voto = NULL WHERE sala_id = p_sala_id;

  UPDATE impostor_salas SET
    status = CASE WHEN falas_por_turno THEN 'falas' ELSE 'chat' END,
    partida = partida + 1, rodada = 1, turno_idx = 0, ordem = v_ordem,
    fase_inicio = now(), vencedor = NULL, motivo = NULL, eliminado_id = NULL, atualizado_em = now()
  WHERE id = p_sala_id;

  RETURN public.impostor_payload(p_sala_id);
END;
$$;

CREATE OR REPLACE FUNCTION public.impostor_enviar(p_sala_id uuid, p_texto text)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $$
DECLARE
  v_uid uuid := auth.uid();
  s impostor_salas%ROWTYPE;
  seg impostor_segredos%ROWTYPE;
  v_txt text;
  v_imp boolean;
  v_nome text;
  v_ultima boolean;
BEGIN
  v_txt := left(regexp_replace(trim(coalesce(p_texto, '')), '\s+', ' ', 'g'), 200);
  IF v_txt = '' THEN RAISE EXCEPTION 'Mensagem vazia.'; END IF;

  SELECT * INTO s FROM impostor_salas WHERE id = p_sala_id FOR UPDATE;
  IF NOT FOUND OR NOT (v_uid = ANY (s.ordem)) OR s.status NOT IN ('falas','chat') THEN
    RAISE EXCEPTION 'Você não pode falar agora.';
  END IF;
  SELECT * INTO seg FROM impostor_segredos WHERE sala_id = p_sala_id;
  v_imp := v_uid = ANY (seg.impostores);

  IF s.status = 'falas' THEN
    IF s.ordem[s.turno_idx + 1] <> v_uid THEN RAISE EXCEPTION 'Aguarde a sua vez.'; END IF;
    v_txt := left(v_txt, 40);
  END IF;

  IF NOT v_imp AND position(public.impostor_norm(seg.palavra) IN public.impostor_norm(v_txt)) > 0 THEN
    RAISE EXCEPTION 'Não vale dizer a palavra secreta!';
  END IF;

  SELECT nome INTO v_nome FROM impostor_membros WHERE sala_id = p_sala_id AND profile_id = v_uid;
  INSERT INTO impostor_mensagens (sala_id, partida, profile_id, nome, texto, tipo, rodada)
  VALUES (p_sala_id, s.partida, v_uid, coalesce(v_nome, 'Jogador'), v_txt,
          CASE WHEN s.status = 'falas' THEN 'fala' ELSE 'chat' END, s.rodada);

  -- Regra da casa: impostor que digita a palavra na última rodada vence na hora.
  v_ultima := (s.status = 'falas' AND s.rodada >= s.rodadas_total)
           OR (s.status = 'chat' AND NOT s.falas_por_turno);
  IF v_imp AND v_ultima AND public.impostor_norm(v_txt) = public.impostor_norm(seg.palavra) THEN
    UPDATE impostor_salas SET status = 'fim', vencedor = 'impostor', motivo = 'palavra', eliminado_id = NULL,
      fase_inicio = now(), atualizado_em = now() WHERE id = p_sala_id;
    RETURN public.impostor_payload(p_sala_id);
  END IF;

  IF s.status = 'falas' THEN
    PERFORM public.impostor_avancar_turno(p_sala_id);
  END IF;
  RETURN public.impostor_payload(p_sala_id);
END;
$$;

-- Pular: na fala, quem está falando (ou o dono) passa a vez; no chat, o dono abre a votação.
CREATE OR REPLACE FUNCTION public.impostor_pular(p_sala_id uuid)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $$
DECLARE s impostor_salas%ROWTYPE;
BEGIN
  SELECT * INTO s FROM impostor_salas WHERE id = p_sala_id FOR UPDATE;
  IF NOT FOUND OR NOT public.impostor_sou_membro(p_sala_id) THEN RAISE EXCEPTION 'Sala não encontrada.'; END IF;

  IF s.status = 'falas' AND (s.host_id = auth.uid() OR s.ordem[s.turno_idx + 1] = auth.uid()) THEN
    PERFORM public.impostor_avancar_turno(p_sala_id);
  ELSIF s.status = 'chat' AND s.host_id = auth.uid() THEN
    UPDATE impostor_salas SET status = 'votacao', fase_inicio = now(), atualizado_em = now() WHERE id = p_sala_id;
  ELSE
    RAISE EXCEPTION 'Você não pode pular agora.';
  END IF;
  RETURN public.impostor_payload(p_sala_id);
END;
$$;

-- Chamado pelos clientes quando o cronômetro zera; só avança se o tempo passou mesmo.
CREATE OR REPLACE FUNCTION public.impostor_tick(p_sala_id uuid)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $$
DECLARE s impostor_salas%ROWTYPE;
BEGIN
  IF NOT public.impostor_sou_membro(p_sala_id) THEN RETURN NULL; END IF;
  SELECT * INTO s FROM impostor_salas WHERE id = p_sala_id FOR UPDATE;
  IF s.status = 'falas' AND now() >= s.fase_inicio + interval '60 seconds' THEN
    PERFORM public.impostor_avancar_turno(p_sala_id);
  ELSIF s.status = 'chat' AND now() >= s.fase_inicio + interval '90 seconds' THEN
    UPDATE impostor_salas SET status = 'votacao', fase_inicio = now(), atualizado_em = now() WHERE id = p_sala_id;
  ELSIF s.status = 'votacao' AND now() >= s.fase_inicio + interval '60 seconds' THEN
    PERFORM public.impostor_apurar(p_sala_id);
  END IF;
  RETURN public.impostor_payload(p_sala_id);
END;
$$;

CREATE OR REPLACE FUNCTION public.impostor_votar(p_sala_id uuid, p_alvo uuid)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $$
DECLARE
  v_uid uuid := auth.uid();
  s impostor_salas%ROWTYPE;
BEGIN
  SELECT * INTO s FROM impostor_salas WHERE id = p_sala_id FOR UPDATE;
  IF NOT FOUND OR s.status <> 'votacao' THEN RAISE EXCEPTION 'A votação não está aberta.'; END IF;
  IF NOT (v_uid = ANY (s.ordem)) THEN RAISE EXCEPTION 'Você não está nesta partida.'; END IF;
  IF NOT (p_alvo = ANY (s.ordem)) OR p_alvo = v_uid THEN RAISE EXCEPTION 'Voto inválido.'; END IF;

  UPDATE impostor_membros SET voto = p_alvo WHERE sala_id = p_sala_id AND profile_id = v_uid;

  IF NOT EXISTS (
    SELECT 1 FROM impostor_membros WHERE sala_id = p_sala_id AND voto IS NULL AND profile_id = ANY (s.ordem)
  ) THEN
    PERFORM public.impostor_apurar(p_sala_id);
  END IF;
  RETURN public.impostor_payload(p_sala_id);
END;
$$;

CREATE OR REPLACE FUNCTION public.impostor_voltar_lobby(p_sala_id uuid)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $$
BEGIN
  UPDATE impostor_salas SET status = 'lobby', ordem = '{}', rodada = 0, turno_idx = 0, fase_inicio = NULL,
    vencedor = NULL, motivo = NULL, eliminado_id = NULL, atualizado_em = now()
  WHERE id = p_sala_id AND host_id = auth.uid();
  IF NOT FOUND THEN RAISE EXCEPTION 'Só o dono da sala pode voltar ao lobby.'; END IF;
  UPDATE impostor_membros SET voto = NULL WHERE sala_id = p_sala_id;
  RETURN public.impostor_payload(p_sala_id);
END;
$$;

CREATE OR REPLACE FUNCTION public.impostor_sair(p_sala_id uuid)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $$
BEGIN
  PERFORM public.impostor_sair_interno(p_sala_id, auth.uid());
END;
$$;

REVOKE EXECUTE ON FUNCTION public.impostor_listar_temas(), public.impostor_palavras_tema(text), public.impostor_listar_salas(),
  public.impostor_criar_sala(text, text, boolean, text), public.impostor_entrar_sala(text, text),
  public.impostor_obter(uuid), public.impostor_minha_sala(),
  public.impostor_configurar(uuid, text, boolean, boolean, boolean, boolean, int),
  public.impostor_iniciar(uuid), public.impostor_enviar(uuid, text), public.impostor_pular(uuid),
  public.impostor_tick(uuid), public.impostor_votar(uuid, uuid), public.impostor_voltar_lobby(uuid),
  public.impostor_sair(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.impostor_listar_temas(), public.impostor_palavras_tema(text), public.impostor_listar_salas(),
  public.impostor_criar_sala(text, text, boolean, text), public.impostor_entrar_sala(text, text),
  public.impostor_obter(uuid), public.impostor_minha_sala(),
  public.impostor_configurar(uuid, text, boolean, boolean, boolean, boolean, int),
  public.impostor_iniciar(uuid), public.impostor_enviar(uuid, text), public.impostor_pular(uuid),
  public.impostor_tick(uuid), public.impostor_votar(uuid, uuid), public.impostor_voltar_lobby(uuid),
  public.impostor_sair(uuid) TO authenticated;

-- ── Temas e palavras (categoria = dica vaga para o impostor) ────────────────
INSERT INTO public.impostor_temas (slug, nome, emoji, ordem) VALUES
  ('classico', 'Clássico', '⭐', 1),
  ('futebol', 'Futebol', '⚽', 2),
  ('saude', 'Área da Saúde', '🏥', 3),
  ('tecnologia', 'Tecnologia', '💻', 4),
  ('informatica', 'Informática', '🖱️', 5),
  ('comidas', 'Comidas', '🍕', 6),
  ('animais', 'Animais', '🐾', 7),
  ('profissoes', 'Profissões', '💼', 8),
  ('lugares', 'Lugares', '🗺️', 9),
  ('escola', 'Escola', '🎒', 10),
  ('festa_junina', 'Festa Junina', '🌽', 11)
ON CONFLICT (slug) DO UPDATE SET nome = EXCLUDED.nome, emoji = EXCLUDED.emoji, ordem = EXCLUDED.ordem;

INSERT INTO public.impostor_palavras (tema, categoria, palavra)
SELECT v.tema, v.cat, trim(p)
FROM (VALUES
  ('classico','Comida','Banana,Pizza,Chocolate,Café,Pão,Queijo,Sorvete,Hambúrguer,Pipoca,Bolo,Arroz,Feijão,Macarrão,Ovo,Brigadeiro,Coxinha,Pão de queijo,Açaí,Tapioca,Melancia,Morango,Uva,Laranja,Limão,Abacaxi'),
  ('classico','Animal','Cachorro,Gato,Cavalo,Vaca,Leão,Tigre,Elefante,Macaco,Coelho,Borboleta,Pinguim,Girafa,Tubarão,Baleia,Golfinho,Coruja,Papagaio,Cobra,Tartaruga,Abelha,Formiga,Aranha,Jacaré,Polvo,Canguru'),
  ('classico','Objeto da casa','Geladeira,Fogão,Micro-ondas,Televisão,Sofá,Cadeira,Mesa,Cama,Travesseiro,Espelho,Relógio,Chave,Vassoura,Ventilador,Liquidificador,Panela,Garfo,Tesoura,Guarda-chuva,Lâmpada,Controle remoto,Escova de dentes,Toalha,Cortina,Tapete'),
  ('classico','Lugar','Praia,Escola,Hospital,Shopping,Aeroporto,Cinema,Biblioteca,Farmácia,Padaria,Igreja,Parque,Zoológico,Museu,Academia,Supermercado,Restaurante,Estádio,Fazenda,Banco,Rodoviária,Circo,Teatro,Piscina,Delegacia,Floresta'),
  ('classico','Profissão','Médico,Professor,Bombeiro,Policial,Dentista,Cozinheiro,Motorista,Piloto,Advogado,Enfermeiro,Pedreiro,Cabeleireiro,Veterinário,Jornalista,Astronauta,Garçom,Mecânico,Eletricista,Fotógrafo,Cantor,Ator,Palhaço,Juiz,Carteiro,Jardineiro'),
  ('classico','Transporte','Carro,Moto,Bicicleta,Ônibus,Trem,Avião,Navio,Helicóptero,Metrô,Caminhão,Táxi,Barco,Foguete,Patinete,Skate,Submarino,Ambulância,Trator,Balão,Canoa'),
  ('classico','Natureza','Sol,Lua,Estrela,Chuva,Neve,Arco-íris,Vulcão,Montanha,Rio,Cachoeira,Mar,Nuvem,Trovão,Árvore,Flor,Deserto,Ilha,Caverna,Furacão,Terremoto'),
  ('classico','Esporte','Futebol,Basquete,Vôlei,Tênis,Natação,Corrida,Boxe,Judô,Capoeira,Surfe,Xadrez,Ciclismo,Ginástica,Handebol,Golfe,Boliche,Karatê'),
  ('classico','Objeto pessoal','Celular,Óculos,Mochila,Carteira,Fone de ouvido,Chapéu,Sapato,Camiseta,Bolsa,Anel,Colar,Perfume,Boné,Pente,Batom,Meia,Luva,Cachecol'),
  ('classico','Instrumento musical','Violão,Guitarra,Piano,Bateria,Flauta,Saxofone,Violino,Pandeiro,Sanfona,Trompete,Berimbau,Cavaquinho,Teclado,Gaita,Tambor'),
  ('classico','Sentimento','Amor,Saudade,Medo,Alegria,Tristeza,Raiva,Ciúme,Vergonha,Orgulho,Esperança,Ansiedade,Paciência,Coragem,Gratidão,Tédio'),
  ('classico','Festa','Aniversário,Casamento,Carnaval,Natal,Ano Novo,Páscoa,Formatura,Churrasco,Show,Piquenique'),

  ('futebol','Posição','Goleiro,Zagueiro,Lateral,Volante,Meia,Atacante,Centroavante,Ponta,Líbero,Capitão'),
  ('futebol','Jogada','Gol,Pênalti,Escanteio,Falta,Impedimento,Bicicleta,Cabeçada,Drible,Chapéu,Caneta,Gol olímpico,Contra-ataque,Cruzamento,Tiro de meta,Pedalada,Carrinho,Cobrança de falta,Gol contra,Defesa,Golaço'),
  ('futebol','Objeto do jogo','Bola,Chuteira,Caneleira,Trave,Rede,Apito,Cartão amarelo,Cartão vermelho,Bandeirinha,Placar,Camisa 10,Luva de goleiro,Uniforme,Taça,Medalha'),
  ('futebol','Lugar do jogo','Estádio,Arquibancada,Vestiário,Gramado,Banco de reservas,Centro de treinamento,Grande área,Meio de campo'),
  ('futebol','Pessoa','Árbitro,Técnico,Torcedor,Narrador,Comentarista,Gandula,Massagista,Presidente do clube,Mascote,Craque,Artilheiro,Reserva,Torcida organizada,Empresário,Olheiro'),
  ('futebol','Competição','Copa do Mundo,Libertadores,Brasileirão,Champions League,Final,Clássico,Prorrogação,Disputa de pênaltis,Rebaixamento,Título,VAR,Hino,Seleção,Amistoso,Mercado da bola,Hat-trick,Virada,Zebra'),

  ('saude','Profissional','Médico,Enfermeiro,Dentista,Fisioterapeuta,Psicólogo,Nutricionista,Farmacêutico,Cirurgião,Pediatra,Cardiologista,Socorrista,Anestesista,Radiologista,Técnico de enfermagem,Fonoaudiólogo'),
  ('saude','Equipamento','Estetoscópio,Seringa,Termômetro,Maca,Bisturi,Raio-X,Ultrassom,Cadeira de rodas,Muleta,Gesso,Soro,Máscara cirúrgica,Luva,Oxímetro,Desfibrilador,Medidor de pressão,Curativo,Atadura,Ressonância,Inalador'),
  ('saude','Lugar','Hospital,UTI,Pronto-socorro,Farmácia,Clínica,Posto de saúde,Laboratório,Centro cirúrgico,Consultório,Ambulância,Maternidade,Enfermaria,Sala de espera,Banco de sangue'),
  ('saude','Corpo humano','Coração,Pulmão,Cérebro,Fígado,Rim,Estômago,Osso,Músculo,Sangue,Pele,Dente,Olho,Joelho,Coluna,Veia'),
  ('saude','Atendimento','Febre,Gripe,Dor de cabeça,Alergia,Fratura,Diabetes,Pressão alta,Vacina,Remédio,Cirurgia,Exame de sangue,Receita médica,Plantão,Consulta,Anestesia,Tosse,Infecção,Cicatriz,Dengue,Check-up'),

  ('tecnologia','Dispositivo','Computador,Notebook,Celular,Tablet,Smartwatch,Impressora,Mouse,Teclado,Monitor,Webcam,Fone bluetooth,Caixa de som,Pendrive,HD externo,Roteador,Videogame,Drone,Robô,Óculos de realidade virtual,Carregador'),
  ('tecnologia','Internet','Wi-Fi,Senha,E-mail,Site,Navegador,Download,Upload,Link,Hashtag,Emoji,Meme,Live,Podcast,Streaming,Nuvem,Aplicativo,Rede social,Influenciador,Vírus,Hacker'),
  ('tecnologia','Programação','Código,Bug,Algoritmo,Banco de dados,Servidor,Programador,Python,JavaScript,HTML,Inteligência artificial,Chatbot,Atualização,Backup,Login,Firewall,Pixel,Bluetooth,QR Code,Criptografia,Placa de vídeo'),

  ('informatica','Word','Documento,Parágrafo,Negrito,Itálico,Sublinhado,Fonte,Margem,Cabeçalho,Rodapé,Sumário,Tabela,Marcadores,Corretor ortográfico,Quebra de página,Recuo'),
  ('informatica','Excel','Planilha,Célula,Coluna,Linha,Fórmula,Gráfico,Filtro,Soma,Média,PROCV,Aba,Pasta de trabalho,Mesclar células,Formatação condicional,Tabela dinâmica'),
  ('informatica','PowerPoint','Slide,Apresentação,Transição,Animação,Tema,Modo apresentador,Layout,Caixa de texto,Imagem,Vídeo'),
  ('informatica','Windows','Área de trabalho,Lixeira,Pasta,Arquivo,Atalho,Barra de tarefas,Menu Iniciar,Explorador de arquivos,Painel de controle,Configurações,Captura de tela,Copiar e colar,Desfazer,Janela,Papel de parede,Ícone,Cursor,Área de transferência'),
  ('informatica','Segurança digital','Senha forte,Antivírus,Phishing,Spam,Golpe,Verificação em duas etapas,Backup,Cookie,Privacidade,Malware'),

  ('comidas','Prato','Feijoada,Lasanha,Strogonoff,Churrasco,Moqueca,Escondidinho,Sushi,Pizza,Hambúrguer,Cachorro-quente,Pastel,Coxinha,Esfiha,Tapioca,Acarajé,Baião de dois,Galinhada,Risoto,Panqueca,Omelete,Salada,Sopa,Frango assado,Parmegiana,Arroz carreteiro'),
  ('comidas','Doce','Brigadeiro,Beijinho,Pudim,Bolo de cenoura,Pé de moleque,Paçoca,Cocada,Quindim,Mousse,Sorvete,Churros,Pavê,Brownie,Torta de limão,Romeu e Julieta,Goiabada,Doce de leite,Açaí,Gelatina,Sonho'),
  ('comidas','Bebida','Café,Suco de laranja,Refrigerante,Água de coco,Chá,Leite,Achocolatado,Vitamina,Caldo de cana,Limonada,Chimarrão,Milkshake,Iogurte,Água com gás'),
  ('comidas','Fruta','Manga,Banana,Maçã,Uva,Morango,Abacaxi,Melancia,Mamão,Goiaba,Caju,Acerola,Maracujá,Jabuticaba,Pitanga,Kiwi'),

  ('animais','Animal de estimação','Cachorro,Gato,Hamster,Calopsita,Peixinho dourado,Coelho,Tartaruga,Periquito,Porquinho-da-índia,Papagaio'),
  ('animais','Animal da fazenda','Vaca,Boi,Cavalo,Porco,Galinha,Galo,Pato,Ovelha,Cabra,Burro,Peru,Ganso'),
  ('animais','Animal selvagem','Leão,Tigre,Onça,Elefante,Girafa,Zebra,Rinoceronte,Hipopótamo,Macaco,Gorila,Urso,Lobo,Raposa,Canguru,Coala,Panda,Camelo,Jacaré,Cobra,Tamanduá,Capivara,Bicho-preguiça,Lhama,Esquilo,Morcego'),
  ('animais','Animal marinho','Tubarão,Baleia,Golfinho,Polvo,Lula,Água-viva,Estrela-do-mar,Cavalo-marinho,Caranguejo,Lagosta,Foca,Pinguim,Peixe-palhaço,Arraia,Tartaruga marinha'),
  ('animais','Inseto ou ave','Abelha,Formiga,Borboleta,Mosquito,Barata,Joaninha,Grilo,Libélula,Vagalume,Besouro,Coruja,Águia,Tucano,Arara,Beija-flor,Flamingo,Pavão,Urubu,Pombo,Andorinha'),

  ('profissoes','Saúde','Médico,Enfermeiro,Dentista,Veterinário,Psicólogo,Fisioterapeuta,Nutricionista,Farmacêutico'),
  ('profissoes','Serviços','Bombeiro,Policial,Carteiro,Garçom,Cozinheiro,Padeiro,Açougueiro,Cabeleireiro,Manicure,Faxineiro,Porteiro,Motorista,Taxista,Entregador,Segurança,Babá'),
  ('profissoes','Área técnica','Engenheiro,Arquiteto,Programador,Eletricista,Encanador,Mecânico,Pedreiro,Pintor,Marceneiro,Técnico de informática,Designer,Piloto'),
  ('profissoes','Escritório','Advogado,Juiz,Contador,Secretário,Recepcionista,Administrador,Bancário,Corretor de imóveis,Vendedor,Gerente'),
  ('profissoes','Arte e mídia','Ator,Cantor,Dançarino,Fotógrafo,Jornalista,Youtuber,Escritor,Palhaço,Mágico,DJ,Locutor,Desenhista'),
  ('profissoes','Educação e ciência','Professor,Diretor de escola,Cientista,Astronauta,Bibliotecário,Pesquisador,Arqueólogo,Biólogo'),

  ('lugares','Cidade','Praça,Shopping,Supermercado,Padaria,Banco,Prefeitura,Rodoviária,Aeroporto,Estação de metrô,Posto de gasolina,Hotel,Restaurante,Lanchonete,Farmácia,Feira,Academia,Cinema,Teatro,Museu,Biblioteca'),
  ('lugares','Natureza','Praia,Floresta,Montanha,Cachoeira,Deserto,Ilha,Caverna,Lago,Vulcão,Pantanal,Selva,Campo,Rio,Mangue,Geleira'),
  ('lugares','Lazer','Parque de diversões,Zoológico,Aquário,Circo,Estádio,Boliche,Piscina,Clube,Fliperama,Sítio,Acampamento,Karaokê,Pista de patinação'),
  ('lugares','Instituição','Escola,Faculdade,Hospital,Delegacia,Igreja,Cemitério,Correios,Quartel,Presídio,Tribunal,Embaixada,Fábrica,Fazenda,Porto,Laboratório'),
  ('lugares','Cômodo da casa','Cozinha,Quarto,Banheiro,Sala,Garagem,Quintal,Varanda,Sótão,Porão,Lavanderia'),

  ('escola','Material escolar','Caderno,Lápis,Caneta,Borracha,Apontador,Régua,Estojo,Mochila,Cola,Tesoura,Compasso,Calculadora,Livro,Agenda,Marca-texto,Lápis de cor,Giz de cera,Transferidor,Corretivo,Dicionário'),
  ('escola','Lugar da escola','Sala de aula,Pátio,Quadra,Cantina,Biblioteca,Laboratório,Secretaria,Diretoria,Banheiro,Sala dos professores,Refeitório,Auditório,Portão,Laboratório de informática,Parquinho'),
  ('escola','Pessoa da escola','Professor,Diretor,Coordenador,Aluno,Inspetor,Merendeira,Porteiro,Representante de turma,Monitor,Bibliotecário'),
  ('escola','Matéria','Matemática,Português,História,Geografia,Ciências,Inglês,Educação física,Artes,Química,Física,Biologia,Filosofia,Informática,Redação,Música'),
  ('escola','Rotina escolar','Prova,Recreio,Chamada,Lição de casa,Trabalho em grupo,Feira de ciências,Formatura,Excursão,Boletim,Recuperação,Férias,Reunião de pais,Uniforme,Merenda,Gincana'),

  ('festa_junina','Comida típica','Pamonha,Curau,Canjica,Pipoca,Milho cozido,Pé de moleque,Paçoca,Quentão,Cocada,Bolo de fubá,Cuscuz,Maçã do amor,Arroz doce,Pinhão,Amendoim,Bolo de milho,Mugunzá'),
  ('festa_junina','Brincadeira','Quadrilha,Pescaria,Correio elegante,Pau de sebo,Corrida do saco,Boca do palhaço,Argola,Cadeia,Bingo,Casamento caipira,Fogueira,Balão,Bandeirinha,Sanfona'),
  ('festa_junina','Tradição','Noivo,Noiva,Padre,Delegado,Chapéu de palha,Vestido xadrez,Camisa xadrez,Bigode,Trança,Forró,Xote,Baião,São João,Santo Antônio,São Pedro,Arraial,Barraca,Fogos,Rojão,Lampião')
) AS v(tema, cat, lista),
LATERAL unnest(string_to_array(v.lista, ',')) AS p
ON CONFLICT (tema, palavra) DO NOTHING;
