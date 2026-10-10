-- Campeonato:
-- 1) Presença: cada jogador marca "visto_em" a cada atualização da tela (obter_campeonato, a cada 2,5 s).
--    Quem saiu (sem sinal há 40 s) perde por W.O. assim que o adversário termina — ninguém mais espera o prazo.
--    Quem saiu pode voltar com o mesmo código e continuar o confronto se ele ainda estiver aberto.
-- 2) Início da rodada: ao abrir uma rodada todos veem "quem vai contra quem"; ela só libera as perguntas
--    quando todos os jogadores online confirmarem que viram (ou depois de 40 s, para ninguém travar a turma).

ALTER TABLE public.campeonato ADD COLUMN IF NOT EXISTS rodada_aberta_em TIMESTAMPTZ;
ALTER TABLE public.campeonato ADD COLUMN IF NOT EXISTS rodada_liberada_em TIMESTAMPTZ;
ALTER TABLE public.campeonato_inscritos ADD COLUMN IF NOT EXISTS visto_em TIMESTAMPTZ;
ALTER TABLE public.campeonato_inscritos ADD COLUMN IF NOT EXISTS rodada_vista INT NOT NULL DEFAULT 0;

-- Rodadas abertas antes desta mudança já estão liberadas
UPDATE public.campeonato SET rodada_liberada_em = coalesce(rodada_liberada_em, now()) WHERE rodada > 0;

-- Abrir rodada: marca a hora (a liberação vem depois)
DO $$
DECLARE d TEXT; antes TEXT;
BEGIN
  d := pg_get_functiondef('public.campeonato_nova_rodada(uuid,text,jsonb)'::regprocedure);
  IF position('rodada_aberta_em' IN d) = 0 THEN
    antes := d;
    d := replace(d, $x$UPDATE campeonato SET rodada = v_rodada, status = 'andamento' WHERE id = p_id;$x$,
      $x$UPDATE campeonato SET rodada = v_rodada, status = 'andamento', rodada_aberta_em = now(), rodada_liberada_em = NULL WHERE id = p_id;$x$);
    IF d = antes THEN RAISE EXCEPTION 'campeonato_nova_rodada mudou'; END IF;
    EXECUTE d;
  END IF;
END $$;

-- Responder só depois que a rodada foi liberada
DO $$
DECLARE d TEXT; antes TEXT;
BEGIN
  d := pg_get_functiondef('public.responder_confronto(uuid,integer,uuid,integer,jsonb)'::regprocedure);
  IF position('rodada_liberada_em' IN d) = 0 THEN
    antes := d;
    d := replace(d, $x$IF v_conf.status <> 'jogando' THEN RAISE EXCEPTION 'Confronto encerrado'; END IF;$x$,
      $x$IF v_conf.status <> 'jogando' THEN RAISE EXCEPTION 'Confronto encerrado'; END IF;
  IF (SELECT rodada_liberada_em IS NULL FROM campeonato WHERE id = v_conf.campeonato_id) THEN
    RAISE EXCEPTION 'A rodada ainda vai começar';
  END IF;$x$);
    IF d = antes THEN RAISE EXCEPTION 'responder_confronto mudou'; END IF;
    EXECUTE d;
  END IF;
END $$;

-- Jogador avisa que viu os confrontos da rodada
CREATE OR REPLACE FUNCTION public.campeonato_vi_rodada(p_id uuid, p_rodada int)
RETURNS void LANGUAGE sql SECURITY DEFINER SET search_path = public AS $$
  UPDATE campeonato_inscritos SET rodada_vista = greatest(rodada_vista, p_rodada), visto_em = now()
  WHERE campeonato_id = p_id AND profile_id = auth.uid();
$$;
REVOKE ALL ON FUNCTION public.campeonato_vi_rodada(uuid, int) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.campeonato_vi_rodada(uuid, int) TO authenticated;

-- Atualização da tela: presença, liberação da rodada, W.O. e prazo
CREATE OR REPLACE FUNCTION public.obter_campeonato(p_codigo text)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
  v_id UUID; v_c campeonato%ROWTYPE; r RECORD; v_faltam INT; v_atraso INTERVAL;
BEGIN
  IF auth.uid() IS NULL THEN RAISE EXCEPTION 'Não autenticado'; END IF;
  SELECT id INTO v_id FROM campeonato WHERE codigo = upper(trim(p_codigo));
  IF v_id IS NULL THEN RAISE EXCEPTION 'Código não encontrado'; END IF;

  UPDATE campeonato_inscritos SET visto_em = now() WHERE campeonato_id = v_id AND profile_id = auth.uid();

  SELECT * INTO v_c FROM campeonato WHERE id = v_id;
  IF v_c.status = 'andamento' AND v_c.rodada_liberada_em IS NULL THEN
    -- jogadores online desta rodada que ainda não viram os confrontos
    SELECT count(*) INTO v_faltam
    FROM campeonato_inscritos i
    JOIN campeonato_confrontos x ON x.campeonato_id = v_id AND x.rodada = v_c.rodada AND x.entrada_b IS NOT NULL
      AND i.entrada_id IN (x.entrada_a, x.entrada_b)
    WHERE i.campeonato_id = v_id AND i.rodada_vista < v_c.rodada AND i.visto_em > now() - interval '40 seconds';
    IF v_faltam = 0 OR now() > coalesce(v_c.rodada_aberta_em, now()) + interval '40 seconds' THEN
      UPDATE campeonato SET rodada_liberada_em = now() WHERE id = v_id AND rodada_liberada_em IS NULL;
      -- o prazo conta a partir da liberação
      v_atraso := now() - coalesce(v_c.rodada_aberta_em, now());
      UPDATE campeonato_confrontos SET prazo = prazo + v_atraso
      WHERE campeonato_id = v_id AND rodada = v_c.rodada AND status = 'jogando' AND prazo IS NOT NULL;
    END IF;
  END IF;

  FOR r IN
    SELECT x.id FROM campeonato_confrontos x
    WHERE x.campeonato_id = v_id AND x.status = 'jogando' AND (
      x.prazo < now()
      OR (
        -- W.O.: um lado sumiu (ninguém da equipe deu sinal há 40 s) e o outro já respondeu tudo
        (SELECT rodada_liberada_em FROM campeonato WHERE id = v_id) < now() - interval '40 seconds'
        AND EXISTS (
          SELECT 1 FROM (VALUES (x.entrada_a, x.entrada_b), (x.entrada_b, x.entrada_a)) AS l(ausente, presente)
          WHERE l.presente IS NOT NULL
            AND NOT EXISTS (SELECT 1 FROM campeonato_inscritos i WHERE i.entrada_id = l.ausente AND i.visto_em > now() - interval '40 seconds')
            AND (SELECT count(*) FROM campeonato_respostas rr JOIN campeonato_inscritos i
                   ON i.profile_id = rr.profile_id AND i.campeonato_id = v_id
                 WHERE rr.confronto_id = x.id AND i.entrada_id = l.presente)
                >= (SELECT count(*) FROM campeonato_inscritos WHERE entrada_id = l.presente)
                   * (SELECT count(*) FROM campeonato_confronto_questoes WHERE confronto_id = x.id)
        )
      )
    )
  LOOP
    PERFORM campeonato_fechar_confronto(r.id);
  END LOOP;

  RETURN campeonato_payload(v_id);
END;
$$;

-- Payload: presença de cada inscrito e estado do início da rodada
DO $$
DECLARE d TEXT; antes TEXT;
BEGIN
  d := pg_get_functiondef('public.campeonato_payload(uuid)'::regprocedure);
  IF position('rodada_liberada' IN d) = 0 THEN
    antes := d;
    d := replace(d, $x$'papel', v_papel, 'minha_entrada', v_minha, 'meu_confronto', v_meu,$x$,
      $x$'papel', v_papel, 'minha_entrada', v_minha, 'meu_confronto', v_meu,
    'rodada_liberada', v_c.rodada_liberada_em IS NOT NULL OR v_c.rodada = 0,
    'rodada_aberta_em', v_c.rodada_aberta_em,
    'prontos', (SELECT count(DISTINCT i.profile_id) FROM campeonato_inscritos i
                JOIN campeonato_confrontos x ON x.campeonato_id = p_id AND x.rodada = v_c.rodada AND x.entrada_b IS NOT NULL
                  AND i.entrada_id IN (x.entrada_a, x.entrada_b)
                WHERE i.campeonato_id = p_id AND i.rodada_vista >= v_c.rodada),
    'jogadores_rodada', (SELECT count(DISTINCT i.profile_id) FROM campeonato_inscritos i
                JOIN campeonato_confrontos x ON x.campeonato_id = p_id AND x.rodada = v_c.rodada AND x.entrada_b IS NOT NULL
                  AND i.entrada_id IN (x.entrada_a, x.entrada_b)
                WHERE i.campeonato_id = p_id),$x$);
    d := replace(d, $x$'profile_id', i.profile_id, 'entrada_id', i.entrada_id, 'avatar_url', p.avatar_url,$x$,
      $x$'profile_id', i.profile_id, 'entrada_id', i.entrada_id, 'avatar_url', p.avatar_url,
        'online', i.visto_em > now() - interval '40 seconds',$x$);
    IF position('rodada_liberada' IN d) = 0 OR position($x$'online'$x$ IN d) = 0 THEN RAISE EXCEPTION 'campeonato_payload mudou'; END IF;
    EXECUTE d;
  END IF;
END $$;

-- Para o Duelo mostrar "Voltar ao campeonato" a quem saiu no meio
CREATE OR REPLACE FUNCTION public.meu_campeonato_ativo()
RETURNS jsonb LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT jsonb_build_object('codigo', c.codigo, 'titulo', c.titulo, 'status', c.status)
  FROM campeonato c JOIN campeonato_inscritos i ON i.campeonato_id = c.id
  WHERE i.profile_id = auth.uid() AND c.status IN ('inscricao', 'andamento')
    AND c.created_at > now() - interval '12 hours'
  ORDER BY c.created_at DESC LIMIT 1
$$;
REVOKE ALL ON FUNCTION public.meu_campeonato_ativo() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.meu_campeonato_ativo() TO authenticated;
