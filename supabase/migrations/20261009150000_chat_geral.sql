-- Chat geral: todos veem as mensagens das últimas 24 h; depois de 3 dias são apagadas do banco.
-- Palavrões/ofensas/preconceito viram ****; links são bloqueados; 1 mensagem a cada 3 s.

CREATE TABLE IF NOT EXISTS public.chat_geral (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  profile_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  texto TEXT NOT NULL CHECK (char_length(texto) BETWEEN 1 AND 300),
  apagada BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_chat_geral_created ON public.chat_geral (created_at DESC);
CREATE INDEX IF NOT EXISTS idx_chat_geral_autor ON public.chat_geral (profile_id, created_at DESC);

CREATE TABLE IF NOT EXISTS public.chat_geral_leitura (
  profile_id UUID PRIMARY KEY REFERENCES public.profiles(id) ON DELETE CASCADE,
  lido_em TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.chat_geral_denuncias (
  mensagem_id UUID NOT NULL REFERENCES public.chat_geral(id) ON DELETE CASCADE,
  profile_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  PRIMARY KEY (mensagem_id, profile_id)
);

ALTER TABLE public.chat_geral ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.chat_geral_leitura ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.chat_geral_denuncias ENABLE ROW LEVEL SECURITY;

-- Só leitura direta (e só das últimas 24 h); escrever é pelas funções abaixo
DROP POLICY IF EXISTS chat_geral_select ON public.chat_geral;
CREATE POLICY chat_geral_select ON public.chat_geral FOR SELECT TO authenticated
  USING (NOT apagada AND created_at > now() - interval '24 hours');
DROP POLICY IF EXISTS chat_geral_leitura_propria ON public.chat_geral_leitura;
CREATE POLICY chat_geral_leitura_propria ON public.chat_geral_leitura FOR SELECT TO authenticated
  USING (profile_id = auth.uid());

DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_publication_tables WHERE pubname = 'supabase_realtime' AND tablename = 'chat_geral') THEN
    ALTER PUBLICATION supabase_realtime ADD TABLE public.chat_geral;
  END IF;
END $$;

-- ── Filtro de palavras ───────────────────────────────────────────────────────
-- Normaliza: minúsculas, sem acento, leetspeak (p0rra, m3rda, put@) e só letras;
-- p_colapsa = 3 junta 3+ letras repetidas (puuuta), 2 junta qualquer repetição (porra→pora).
CREATE OR REPLACE FUNCTION public.chat_norm(p_texto text, p_colapsa int)
RETURNS text LANGUAGE sql IMMUTABLE AS $$
  SELECT CASE WHEN p_colapsa >= 3
    THEN regexp_replace(s, '(.)\1{2,}', '\1', 'g')
    ELSE regexp_replace(s, '(.)\1+', '\1', 'g') END
  FROM (
    SELECT regexp_replace(
      translate(lower(coalesce(p_texto, '')),
        'áàâãäéèêëíìîïóòôõöúùûüçñ4310@$57',
        'aaaaaeeeeiiiiooooouuuucnaeioasst'),
      '[^a-z]', '', 'g') AS s
  ) t
$$;

-- Mascara só a palavra ofensiva (ex.: "que m3rda" → "que *****")
CREATE OR REPLACE FUNCTION public.chat_filtrar_texto(p_texto text)
RETURNS text LANGUAGE plpgsql IMMUTABLE AS $$
DECLARE
  -- começo da palavra (não "no meio": evita "computador" ≠ "puta")
  v_stems text[] := ARRAY[
    'puta','putaria','putinha','putona','caralho','porra','merda','buceta','xereca','xoxota','punheta',
    'cuzao','cuzinho','cacete','foder','fodase','fudid','fodido','arromb','escroto','otario','imbecil',
    'babaca','cretino','idiota','retardad','mongoloide','vagabund','desgrac','estupr','nazist',
    'viado','veado','baitola','boiola','sapatao','traveco','crioul','filhodaputa','filhadaputa','judiad'];
  v_exatas text[] := ARRAY['cu','fdp','vsf','vtnc','tnc','pqp','puto','foda','fodas','bosta','bicha','krl','kct'];
  v_regex1 text := '^(' || array_to_string(v_stems, '|') || ')';
  v_regex2 text;
  v_tokens text[];
  v_i int;
  n1 text;
  n2 text;
BEGIN
  SELECT '^(' || string_agg(public.chat_norm(x, 2), '|') || ')' INTO v_regex2 FROM unnest(v_stems) x;
  v_tokens := regexp_split_to_array(p_texto, '\s+');
  FOR v_i IN 1 .. coalesce(array_length(v_tokens, 1), 0) LOOP
    n1 := public.chat_norm(v_tokens[v_i], 3);
    n2 := public.chat_norm(v_tokens[v_i], 2);
    IF n1 = ANY (v_exatas) OR n2 = ANY (v_exatas)
       OR (length(n1) >= 3 AND (n1 ~ v_regex1 OR n2 ~ v_regex2)) THEN
      v_tokens[v_i] := regexp_replace(v_tokens[v_i], '[[:alnum:]]', '*', 'g');
    END IF;
  END LOOP;
  RETURN array_to_string(v_tokens, ' ');
END;
$$;

-- ── Enviar / listar / ler ───────────────────────────────────────────────────
CREATE OR REPLACE FUNCTION public.enviar_chat_geral(p_texto text)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
  v_uid UUID := auth.uid();
  v_texto TEXT := trim(regexp_replace(coalesce(p_texto, ''), '\s+', ' ', 'g'));
  v_id UUID;
BEGIN
  IF v_uid IS NULL THEN RAISE EXCEPTION 'Não autenticado'; END IF;
  IF char_length(v_texto) < 1 THEN RAISE EXCEPTION 'Escreva uma mensagem'; END IF;
  IF char_length(v_texto) > 300 THEN RAISE EXCEPTION 'Máximo de 300 caracteres'; END IF;
  IF v_texto ~* '(https?://|www\.|\w\.(com|net|org|br|gov|io|me|ly|gg|xyz)\M|wa\.me|bit\.ly|t\.me|discord\.)' THEN
    RAISE EXCEPTION 'Links não são permitidos no chat';
  END IF;
  IF EXISTS (SELECT 1 FROM chat_geral WHERE profile_id = v_uid AND created_at > now() - interval '3 seconds') THEN
    RAISE EXCEPTION 'Calma! Espere alguns segundos para enviar de novo';
  END IF;

  INSERT INTO chat_geral (profile_id, texto) VALUES (v_uid, public.chat_filtrar_texto(v_texto))
  RETURNING id INTO v_id;

  -- varredura de segurança: mensagens com mais de 3 dias saem do banco
  DELETE FROM chat_geral WHERE created_at < now() - interval '3 days';

  RETURN jsonb_build_object('id', v_id);
END;
$$;

CREATE OR REPLACE FUNCTION public.listar_chat_geral(p_limite int DEFAULT 50)
RETURNS jsonb LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT coalesce(jsonb_agg(m ORDER BY m->>'created_at'), '[]'::jsonb)
  FROM (
    SELECT jsonb_build_object(
      'id', c.id, 'profile_id', c.profile_id, 'texto', c.texto, 'created_at', c.created_at,
      'nome', coalesce(nullif(trim(p.display_name), ''), p.username), 'username', p.username,
      'avatar_url', p.avatar_url, 'role', p.role) AS m
    FROM chat_geral c JOIN profiles p ON p.id = c.profile_id
    WHERE NOT c.apagada AND c.created_at > now() - interval '24 hours'
    ORDER BY c.created_at DESC
    LIMIT greatest(1, least(coalesce(p_limite, 50), 100))
  ) x
$$;

CREATE OR REPLACE FUNCTION public.chat_geral_nao_lidas()
RETURNS int LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
  v_uid UUID := auth.uid();
  v_lido TIMESTAMPTZ;
BEGIN
  IF v_uid IS NULL THEN RETURN 0; END IF;
  SELECT lido_em INTO v_lido FROM chat_geral_leitura WHERE profile_id = v_uid;
  IF v_lido IS NULL THEN
    -- primeira vez: não despeja o histórico como "não lido"
    INSERT INTO chat_geral_leitura (profile_id) VALUES (v_uid) ON CONFLICT DO NOTHING;
    RETURN 0;
  END IF;
  RETURN (SELECT count(*)::int FROM chat_geral
          WHERE NOT apagada AND profile_id <> v_uid
            AND created_at > greatest(v_lido, now() - interval '24 hours'));
END;
$$;

CREATE OR REPLACE FUNCTION public.marcar_chat_geral_lido()
RETURNS void LANGUAGE sql SECURITY DEFINER SET search_path = public AS $$
  INSERT INTO chat_geral_leitura (profile_id, lido_em) VALUES (auth.uid(), now())
  ON CONFLICT (profile_id) DO UPDATE SET lido_em = now()
$$;

-- ── Moderação ───────────────────────────────────────────────────────────────
-- Apaga: o próprio autor, professor/admin ou o painel dev.
CREATE OR REPLACE FUNCTION public.apagar_chat_geral(p_id uuid)
RETURNS boolean LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE v_uid UUID := auth.uid();
BEGIN
  IF v_uid IS NULL THEN RAISE EXCEPTION 'Não autenticado'; END IF;
  UPDATE chat_geral c SET apagada = true
  WHERE c.id = p_id AND (
    c.profile_id = v_uid
    OR EXISTS (SELECT 1 FROM profiles WHERE id = v_uid AND role IN ('teacher', 'admin'))
    OR public.is_painel_dev());
  RETURN FOUND;
END;
$$;

-- Denúncia: 3 pessoas diferentes escondem a mensagem automaticamente.
CREATE OR REPLACE FUNCTION public.denunciar_chat_geral(p_id uuid)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE v_uid UUID := auth.uid();
BEGIN
  IF v_uid IS NULL THEN RAISE EXCEPTION 'Não autenticado'; END IF;
  INSERT INTO chat_geral_denuncias (mensagem_id, profile_id) VALUES (p_id, v_uid) ON CONFLICT DO NOTHING;
  IF (SELECT count(*) FROM chat_geral_denuncias WHERE mensagem_id = p_id) >= 3 THEN
    UPDATE chat_geral SET apagada = true WHERE id = p_id;
  END IF;
END;
$$;

REVOKE ALL ON FUNCTION public.enviar_chat_geral(text), public.listar_chat_geral(int), public.chat_geral_nao_lidas(),
  public.marcar_chat_geral_lido(), public.apagar_chat_geral(uuid), public.denunciar_chat_geral(uuid) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.enviar_chat_geral(text), public.listar_chat_geral(int), public.chat_geral_nao_lidas(),
  public.marcar_chat_geral_lido(), public.apagar_chat_geral(uuid), public.denunciar_chat_geral(uuid) TO authenticated;

-- ── Limpeza: a cada hora apaga o que passou de 3 dias ───────────────────────
DO $$
BEGIN
  PERFORM cron.unschedule('chat_geral_limpeza') WHERE EXISTS (SELECT 1 FROM cron.job WHERE jobname = 'chat_geral_limpeza');
  PERFORM cron.schedule('chat_geral_limpeza', '7 * * * *', $c$DELETE FROM public.chat_geral WHERE created_at < now() - interval '3 days'$c$);
EXCEPTION WHEN OTHERS THEN
  RAISE NOTICE 'pg_cron indisponível; a limpeza roda ao enviar mensagens (%).', SQLERRM;
END $$;
