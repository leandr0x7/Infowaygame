-- 1) "Informática Avançada" passa a se chamar "Informática Concurso".
-- 2) Pedido de liberação da trilha (aluno no fim do curso que não concluiu as
--    essenciais por falta de tempo) → aparece no painel do admin.
-- 3) Campeonato: alunos também podem organizar (máx. 3 ativos por pessoa);
--    confronto vencido fecha sozinho quando qualquer pessoa abre a chave
--    (antes dependia da tela do organizador aberta); não inicia com
--    inscrito sem equipe.

UPDATE public.trilhas SET nome = 'Informática Concurso' WHERE slug = 'informatica_avancada';

-- ── Pedidos de liberação ──────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.avancada_pedidos (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  profile_id UUID NOT NULL UNIQUE REFERENCES public.profiles(id) ON DELETE CASCADE,
  motivo TEXT NOT NULL CHECK (char_length(motivo) BETWEEN 10 AND 500),
  status TEXT NOT NULL DEFAULT 'pendente' CHECK (status IN ('pendente', 'aprovado', 'recusado')),
  resposta TEXT CHECK (resposta IS NULL OR char_length(resposta) <= 300),
  respondido_em TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE public.avancada_pedidos ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS avancada_pedidos_proprio ON public.avancada_pedidos;
CREATE POLICY avancada_pedidos_proprio ON public.avancada_pedidos FOR SELECT TO authenticated
  USING (profile_id = auth.uid());

/** Liberado = concluiu as 7 essenciais OU teve o pedido aprovado. */
CREATE OR REPLACE FUNCTION public.avancada_liberada(p_profile_id UUID)
RETURNS BOOLEAN LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT public.aluno_concluiu_fase1(p_profile_id)
      OR EXISTS (SELECT 1 FROM avancada_pedidos WHERE profile_id = p_profile_id AND status = 'aprovado');
$$;

-- Progresso da trilha usa a mesma regra
DO $$
DECLARE d TEXT;
BEGIN
  d := pg_get_functiondef('public.garantir_progresso_avancada(uuid)'::regprocedure);
  IF position('IF NOT aluno_concluiu_fase1(p_profile_id) THEN RETURN; END IF;' IN d) = 0 THEN
    RAISE EXCEPTION 'garantir_progresso_avancada mudou';
  END IF;
  EXECUTE replace(d, 'IF NOT aluno_concluiu_fase1(p_profile_id) THEN RETURN; END IF;',
                     'IF NOT avancada_liberada(p_profile_id) THEN RETURN; END IF;');
END $$;

CREATE OR REPLACE FUNCTION public.solicitar_liberacao_avancada(p_motivo TEXT)
RETURNS JSONB LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
  v_uid UUID := auth.uid();
  v_motivo TEXT := trim(coalesce(p_motivo, ''));
  v_p avancada_pedidos%ROWTYPE;
BEGIN
  IF v_uid IS NULL THEN RAISE EXCEPTION 'Não autenticado'; END IF;
  IF avancada_liberada(v_uid) THEN RAISE EXCEPTION 'A trilha já está liberada para você'; END IF;
  IF char_length(v_motivo) < 10 THEN RAISE EXCEPTION 'Conte em poucas palavras o motivo (mín. 10 letras)'; END IF;
  SELECT * INTO v_p FROM avancada_pedidos WHERE profile_id = v_uid;
  IF FOUND AND v_p.status = 'pendente' THEN RAISE EXCEPTION 'Seu pedido já está em análise'; END IF;
  -- Recusado pode pedir de novo, mas não no mesmo dia
  IF FOUND AND v_p.status = 'recusado' AND v_p.respondido_em > now() - interval '1 day' THEN
    RAISE EXCEPTION 'Aguarde até amanhã para pedir de novo';
  END IF;
  INSERT INTO avancada_pedidos (profile_id, motivo) VALUES (v_uid, left(v_motivo, 500))
  ON CONFLICT (profile_id) DO UPDATE
  SET motivo = EXCLUDED.motivo, status = 'pendente', resposta = NULL, respondido_em = NULL, created_at = now();
  RETURN jsonb_build_object('status', 'pendente');
END;
$$;

CREATE OR REPLACE FUNCTION public.painel_listar_pedidos_avancada()
RETURNS JSONB LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF NOT is_painel_dev() THEN RAISE EXCEPTION 'Acesso negado'; END IF;
  RETURN (
    SELECT coalesce(jsonb_agg(jsonb_build_object(
      'id', a.id, 'motivo', a.motivo, 'status', a.status, 'resposta', a.resposta,
      'created_at', a.created_at, 'respondido_em', a.respondido_em,
      'aluno', coalesce(nullif(trim(p.display_name), ''), p.username), 'username', p.username,
      'avatar_url', p.avatar_url,
      -- média das 7 trilhas essenciais (para decidir rápido)
      'progresso_essenciais', (
        SELECT round(coalesce(avg(coalesce(pt.percentual, 0)), 0))
        FROM trilhas t
        LEFT JOIN progresso_trilhas pt ON pt.trilha_id = t.id AND pt.profile_id = a.profile_id
        WHERE t.slug IN ('ipd','windows','seguranca_informacao','word','excel','powerpoint','workspace'))
    ) ORDER BY (a.status = 'pendente') DESC, a.created_at DESC), '[]'::jsonb)
    FROM avancada_pedidos a JOIN profiles p ON p.id = a.profile_id
  );
END;
$$;

CREATE OR REPLACE FUNCTION public.painel_responder_pedido_avancada(p_id UUID, p_aprovar BOOLEAN, p_resposta TEXT DEFAULT NULL)
RETURNS JSONB LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE v_p avancada_pedidos%ROWTYPE;
BEGIN
  IF NOT is_painel_dev() THEN RAISE EXCEPTION 'Acesso negado'; END IF;
  UPDATE avancada_pedidos
  SET status = CASE WHEN p_aprovar THEN 'aprovado' ELSE 'recusado' END,
      resposta = nullif(left(trim(coalesce(p_resposta, '')), 300), ''),
      respondido_em = now()
  WHERE id = p_id
  RETURNING * INTO v_p;
  IF NOT FOUND THEN RAISE EXCEPTION 'Pedido não encontrado'; END IF;
  IF p_aprovar THEN PERFORM garantir_progresso_avancada(v_p.profile_id); END IF;
  INSERT INTO notificacoes (profile_id, tipo, titulo, mensagem, icone, data)
  VALUES (
    v_p.profile_id, 'sistema',
    CASE WHEN p_aprovar THEN 'Informática Concurso liberada!' ELSE 'Pedido da Informática Concurso' END,
    CASE WHEN p_aprovar THEN 'Seu pedido foi aprovado. Bons estudos com as questões de concurso!'
         ELSE coalesce(v_p.resposta, 'Seu pedido não foi aprovado agora. Continue as trilhas essenciais.') END,
    CASE WHEN p_aprovar THEN '🔓' ELSE '📝' END,
    jsonb_build_object('href', '/aprender')
  );
  RETURN jsonb_build_object('id', v_p.id, 'status', v_p.status);
END;
$$;

REVOKE ALL ON FUNCTION public.avancada_liberada(UUID) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.solicitar_liberacao_avancada(TEXT) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.painel_listar_pedidos_avancada() FROM PUBLIC;
REVOKE ALL ON FUNCTION public.painel_responder_pedido_avancada(UUID, BOOLEAN, TEXT) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.avancada_liberada(UUID) TO authenticated;
GRANT EXECUTE ON FUNCTION public.solicitar_liberacao_avancada(TEXT) TO authenticated;
GRANT EXECUTE ON FUNCTION public.painel_listar_pedidos_avancada() TO authenticated;
GRANT EXECUTE ON FUNCTION public.painel_responder_pedido_avancada(UUID, BOOLEAN, TEXT) TO authenticated;

-- ── Campeonato ────────────────────────────────────────────────────────────
DO $$
DECLARE d TEXT; antes TEXT;
BEGIN
  -- Qualquer aluno organiza; limite de 3 campeonatos abertos por pessoa
  d := pg_get_functiondef('public.criar_campeonato(text,text[],text,integer,text,integer,integer)'::regprocedure);
  antes := d;
  d := replace(d,
    $x$IF NOT EXISTS (SELECT 1 FROM profiles WHERE id = v_uid AND role IN ('teacher', 'admin')) THEN
    RAISE EXCEPTION 'Só professores podem criar campeonatos';
  END IF;$x$,
    $x$IF v_uid IS NULL THEN RAISE EXCEPTION 'Não autenticado'; END IF;
  IF (SELECT count(*) FROM campeonato WHERE professor_id = v_uid AND status IN ('inscricao', 'andamento')) >= 3 THEN
    RAISE EXCEPTION 'Você já tem 3 campeonatos abertos — encerre um antes de criar outro';
  END IF;$x$);
  IF d = antes THEN RAISE EXCEPTION 'criar_campeonato mudou'; END IF;
  EXECUTE d;

  -- Não começa com inscrito fora de equipe (entrou depois do sorteio)
  d := pg_get_functiondef('public.campeonato_nova_rodada(uuid,text,jsonb)'::regprocedure);
  antes := d;
  d := replace(d, $x$  IF jsonb_array_length(coalesce(p_confrontos, '[]'::jsonb)) = 0 THEN$x$,
    $x$  IF v_c.status = 'inscricao' AND EXISTS (
    SELECT 1 FROM campeonato_inscritos WHERE campeonato_id = p_id AND entrada_id IS NULL
  ) THEN
    RAISE EXCEPTION 'Tem inscrito sem equipe — sorteie as equipes de novo';
  END IF;
  IF jsonb_array_length(coalesce(p_confrontos, '[]'::jsonb)) = 0 THEN$x$);
  IF d = antes THEN RAISE EXCEPTION 'campeonato_nova_rodada mudou'; END IF;
  EXECUTE d;
END $$;

-- Quem abre a chave fecha confronto com prazo vencido (não depende do organizador)
CREATE OR REPLACE FUNCTION public.obter_campeonato(p_codigo TEXT)
RETURNS JSONB LANGUAGE plpgsql VOLATILE SECURITY DEFINER SET search_path = public AS $$
DECLARE
  v_id UUID;
  r RECORD;
BEGIN
  IF auth.uid() IS NULL THEN RAISE EXCEPTION 'Não autenticado'; END IF;
  SELECT id INTO v_id FROM campeonato WHERE codigo = upper(trim(p_codigo));
  IF v_id IS NULL THEN RAISE EXCEPTION 'Código não encontrado'; END IF;
  FOR r IN SELECT id FROM campeonato_confrontos
           WHERE campeonato_id = v_id AND status = 'jogando' AND prazo < now() LOOP
    PERFORM campeonato_fechar_confronto(r.id);
  END LOOP;
  RETURN campeonato_payload(v_id);
END;
$$;
