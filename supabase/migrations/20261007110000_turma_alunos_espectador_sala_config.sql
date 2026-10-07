-- 1) Dinâmica da turma aberta a alunos (máx. 3 abertas por pessoa, como no campeonato)
-- 2) Dinâmica: participante pode entrar só para assistir (sem ranking/times/respostas)
-- 3) Sala personalizada: vários assuntos, nº de perguntas e tempo por pergunta
-- Funções existentes são editadas por trecho (o resto fica idêntico).

-- ── Dinâmica: espectador ────────────────────────────────────────────────────
ALTER TABLE public.dinamica_participantes ADD COLUMN IF NOT EXISTS espectador BOOLEAN NOT NULL DEFAULT false;

CREATE OR REPLACE FUNCTION public.dinamica_formar_times(p_id UUID)
RETURNS VOID LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
  v_tam INT;
  v_n INT;
  v_k INT;
BEGIN
  SELECT tamanho_time INTO v_tam FROM dinamica WHERE id = p_id;
  SELECT count(*) INTO v_n FROM dinamica_participantes WHERE dinamica_id = p_id AND NOT espectador;
  v_k := greatest(2, round(v_n::numeric / greatest(1, v_tam))::int);
  UPDATE dinamica_participantes m SET time_idx = x.t
  FROM (
    SELECT profile_id, ((row_number() OVER (ORDER BY random()) - 1) % v_k) + 1 AS t
    FROM dinamica_participantes WHERE dinamica_id = p_id AND NOT espectador
  ) x
  WHERE m.dinamica_id = p_id AND m.profile_id = x.profile_id;
END;
$$;
REVOKE ALL ON FUNCTION public.dinamica_formar_times(UUID) FROM PUBLIC;

CREATE OR REPLACE FUNCTION public.espectar_dinamica(p_id UUID, p_espectador BOOLEAN)
RETURNS JSONB LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE v_d dinamica%ROWTYPE;
BEGIN
  SELECT * INTO v_d FROM dinamica WHERE id = p_id;
  IF NOT FOUND THEN RAISE EXCEPTION 'Dinâmica não encontrada'; END IF;
  IF v_d.status <> 'lobby' THEN RAISE EXCEPTION 'Só dá para mudar antes de começar'; END IF;
  UPDATE dinamica_participantes
  SET espectador = coalesce(p_espectador, false), time_idx = NULL
  WHERE dinamica_id = p_id AND profile_id = auth.uid();
  IF NOT FOUND THEN RAISE EXCEPTION 'Acesso negado'; END IF;
  RETURN dinamica_payload(p_id);
END;
$$;
REVOKE ALL ON FUNCTION public.espectar_dinamica(UUID, BOOLEAN) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.espectar_dinamica(UUID, BOOLEAN) TO authenticated;

DO $$
DECLARE d TEXT; antes TEXT;
BEGIN
  -- Payload: flag por participante e "sou espectador"
  d := pg_get_functiondef('public.dinamica_payload(uuid)'::regprocedure);
  antes := d;
  d := replace(d, $x$'avatar_url', p.avatar_url, 'apelido', m.apelido, 'pontos', m.pontos, 'acertos', m.acertos$x$,
                  $x$'avatar_url', p.avatar_url, 'apelido', m.apelido, 'pontos', m.pontos, 'acertos', m.acertos, 'espectador', m.espectador$x$);
  IF d = antes THEN RAISE EXCEPTION 'dinamica_payload (participantes) mudou'; END IF;
  antes := d;
  d := replace(d, $x$'sou_professor', v_prof,$x$,
    $x$'sou_professor', v_prof,
    'sou_espectador', coalesce((SELECT espectador FROM dinamica_participantes WHERE dinamica_id = p_id AND profile_id = v_uid), false),$x$);
  IF d = antes THEN RAISE EXCEPTION 'dinamica_payload (sou_professor) mudou'; END IF;
  EXECUTE d;

  -- Espectador não responde e não conta para "todos responderam"
  d := pg_get_functiondef('public.responder_dinamica(uuid,integer,uuid,jsonb)'::regprocedure);
  antes := d;
  d := replace(d, $x$  IF v_d.status <> 'pergunta' OR v_d.pergunta_atual <> p_ordem THEN$x$,
    $x$  IF EXISTS (SELECT 1 FROM dinamica_participantes WHERE dinamica_id = p_id AND profile_id = v_uid AND espectador) THEN
    RAISE EXCEPTION 'Você está assistindo esta dinâmica';
  END IF;
  IF v_d.status <> 'pergunta' OR v_d.pergunta_atual <> p_ordem THEN$x$);
  IF d = antes THEN RAISE EXCEPTION 'responder_dinamica (status) mudou'; END IF;
  antes := d;
  d := replace(d, $x$SELECT count(*) INTO v_total FROM dinamica_participantes WHERE dinamica_id = p_id;$x$,
                  $x$SELECT count(*) INTO v_total FROM dinamica_participantes WHERE dinamica_id = p_id AND NOT espectador;$x$);
  IF d = antes THEN RAISE EXCEPTION 'responder_dinamica (total) mudou'; END IF;
  EXECUTE d;

  -- Qualquer aluno cria dinâmica (até 3 abertas nas últimas 6 h)
  d := pg_get_functiondef('public.criar_dinamica(text[],text,integer,text,integer,text,integer)'::regprocedure);
  antes := d;
  d := replace(d,
    $x$IF NOT EXISTS (SELECT 1 FROM profiles WHERE id = v_uid AND role IN ('teacher', 'admin')) THEN
    RAISE EXCEPTION 'Só professores podem criar dinâmicas';
  END IF;$x$,
    $x$IF (SELECT count(*) FROM dinamica WHERE professor_id = v_uid
         AND status IN ('lobby', 'pergunta', 'resultado') AND created_at > now() - interval '6 hours') >= 3 THEN
    RAISE EXCEPTION 'Você já tem 3 dinâmicas abertas — encerre uma antes de criar outra';
  END IF;$x$);
  IF d = antes THEN RAISE EXCEPTION 'criar_dinamica mudou'; END IF;
  EXECUTE d;
END $$;

-- ── Sala personalizada: vários assuntos, nº de perguntas, tempo ─────────────
ALTER TABLE public.sala_custom ADD COLUMN IF NOT EXISTS trilhas TEXT[];
ALTER TABLE public.sala_custom ADD COLUMN IF NOT EXISTS total_questoes INT NOT NULL DEFAULT 8
  CHECK (total_questoes BETWEEN 5 AND 20);
ALTER TABLE public.sala_custom ADD COLUMN IF NOT EXISTS tempo_seg INT
  CHECK (tempo_seg IS NULL OR tempo_seg BETWEEN 5 AND 300);

DO $$
DECLARE d TEXT; antes TEXT;
BEGIN
  d := pg_get_functiondef('public.sala_custom_payload(uuid)'::regprocedure);
  antes := d;
  d := replace(d, $x$'trilha_slug', v_sala.trilha_slug,$x$,
    $x$'trilha_slug', v_sala.trilha_slug,
    'trilhas', coalesce(v_sala.trilhas, ARRAY[v_sala.trilha_slug]),
    'total_questoes', v_sala.total_questoes,
    'tempo_seg', v_sala.tempo_seg,$x$);
  IF d = antes THEN RAISE EXCEPTION 'sala_custom_payload mudou'; END IF;
  EXECUTE d;
END $$;

DROP FUNCTION IF EXISTS public.criar_sala_custom(text, text, text, text);
CREATE OR REPLACE FUNCTION public.criar_sala_custom(
  p_formato text,
  p_trilha_slug text,
  p_senha text,
  p_dificuldade text DEFAULT NULL,
  p_trilhas text[] DEFAULT NULL,
  p_total int DEFAULT 8,
  p_tempo_seg int DEFAULT NULL
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public', 'extensions'
AS $$
DECLARE
  v_uid UUID := auth.uid();
  v_sala_id UUID;
  v_codigo TEXT;
  v_cap INT;
  v_senha TEXT;
  v_dificuldade TEXT;
  v_trilhas TEXT[];
BEGIN
  IF v_uid IS NULL THEN RAISE EXCEPTION 'Não autenticado'; END IF;
  IF p_formato NOT IN ('1x1', '2x2', '3x3', 'ffa') THEN RAISE EXCEPTION 'Formato inválido'; END IF;

  v_senha := trim(p_senha);
  IF length(v_senha) < 4 THEN RAISE EXCEPTION 'Senha deve ter pelo menos 4 caracteres'; END IF;

  v_trilhas := coalesce(nullif(p_trilhas, '{}'), ARRAY[p_trilha_slug]);
  IF v_trilhas IS NULL OR cardinality(v_trilhas) = 0 OR v_trilhas[1] IS NULL THEN
    RAISE EXCEPTION 'Escolha ao menos um assunto';
  END IF;
  IF EXISTS (SELECT 1 FROM unnest(v_trilhas) s
             WHERE NOT EXISTS (SELECT 1 FROM trilhas t
                               WHERE t.slug = s AND (t.ativo OR t.slug = 'informatica_avancada'))) THEN
    RAISE EXCEPTION 'Assunto inválido';
  END IF;

  IF p_total IS NULL OR p_total < 5 OR p_total > 20 THEN RAISE EXCEPTION 'Escolha de 5 a 20 perguntas'; END IF;
  IF p_tempo_seg IS NOT NULL AND (p_tempo_seg < 5 OR p_tempo_seg > 300) THEN
    RAISE EXCEPTION 'Tempo deve ser de 5 a 300 segundos';
  END IF;

  IF p_dificuldade IS NULL OR btrim(p_dificuldade) = '' OR lower(p_dificuldade) = 'aleatorio' THEN
    v_dificuldade := NULL;
  ELSIF p_dificuldade IN ('basico', 'intermediario', 'avancado') THEN
    v_dificuldade := p_dificuldade;
  ELSE
    RAISE EXCEPTION 'Nível inválido';
  END IF;

  v_cap := sala_custom_capacidade(p_formato);
  v_codigo := sala_custom_gerar_codigo();

  INSERT INTO sala_custom (codigo, senha_hash, formato, capacidade, trilha_slug, trilhas, total_questoes, tempo_seg,
                           dificuldade, host_id, status)
  VALUES (v_codigo, extensions.crypt(v_senha, extensions.gen_salt('bf')), p_formato, v_cap, v_trilhas[1], v_trilhas,
          p_total, p_tempo_seg, v_dificuldade, v_uid, 'lobby')
  RETURNING id INTO v_sala_id;

  INSERT INTO sala_custom_membros (sala_id, profile_id, time_letra, ordem_entrada)
  VALUES (v_sala_id, v_uid, 'A', 1);

  RETURN sala_custom_payload(v_sala_id) || jsonb_build_object('senha', v_senha);
END;
$$;
GRANT EXECUTE ON FUNCTION public.criar_sala_custom(text, text, text, text, text[], int, int) TO authenticated;

CREATE OR REPLACE FUNCTION public.iniciar_sala_custom(p_sala_id uuid)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  v_uid UUID := auth.uid();
  v_sala sala_custom%ROWTYPE;
  v_count INT;
  q RECORD;
  v_ordem INT := 0;
  v_min INT;
BEGIN
  IF v_uid IS NULL THEN RAISE EXCEPTION 'Não autenticado'; END IF;

  SELECT * INTO v_sala FROM sala_custom WHERE id = p_sala_id FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'Sala não encontrada'; END IF;
  IF v_sala.host_id <> v_uid THEN RAISE EXCEPTION 'Só o anfitrião pode iniciar'; END IF;
  IF v_sala.status <> 'lobby' THEN RAISE EXCEPTION 'Sala não está no lobby'; END IF;

  SELECT count(*) INTO v_count FROM sala_custom_membros WHERE sala_id = p_sala_id;

  IF v_sala.formato = 'ffa' THEN
    v_min := 2;
    IF v_count < v_min THEN
      RAISE EXCEPTION 'Precisa de pelo menos % jogadores para iniciar', v_min;
    END IF;
  ELSE
    IF v_count < v_sala.capacidade THEN
      RAISE EXCEPTION 'Aguarde todos os jogadores (% de %)', v_count, v_sala.capacidade;
    END IF;
  END IF;

  IF EXISTS (SELECT 1 FROM sala_custom_questoes WHERE sala_id = p_sala_id) THEN
    RAISE EXCEPTION 'Partida já iniciada';
  END IF;

  FOR q IN
    SELECT x.* FROM unnest(coalesce(v_sala.trilhas, ARRAY[v_sala.trilha_slug])) s
    CROSS JOIN LATERAL arena_questoes_por_trilha(s, v_sala.total_questoes, v_sala.dificuldade) x
    ORDER BY random() LIMIT v_sala.total_questoes
  LOOP
    v_ordem := v_ordem + 1;
    INSERT INTO sala_custom_questoes (sala_id, ordem, questao_id, dificuldade, tempo_max_seg)
    VALUES (p_sala_id, v_ordem, q.id, q.dificuldade,
            coalesce(v_sala.tempo_seg,
                     arena_tempo_max_seg(q.dificuldade::text, q.tipo::text, q.enunciado, q.imagem_url IS NOT NULL)));
  END LOOP;

  IF v_ordem < v_sala.total_questoes THEN
    RAISE EXCEPTION 'Não há perguntas suficientes (% de %) para esses assuntos neste nível', v_ordem, v_sala.total_questoes;
  END IF;

  UPDATE sala_custom SET status = 'ativo', iniciada_em = now() WHERE id = p_sala_id;
  RETURN sala_custom_payload(p_sala_id);
END;
$$;
GRANT EXECUTE ON FUNCTION public.iniciar_sala_custom(uuid) TO authenticated;
