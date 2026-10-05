-- Mini campeonato da turma: inscrição por código, equipes (solo/dupla/trio…),
-- chave com fase de grupos e mata-mata. A chave (quem enfrenta quem) é montada
-- no app do professor (lib/campeonato.ts, testada); o servidor guarda tudo,
-- sorteia as perguntas, calcula pontos e decide cada confronto.

CREATE TABLE IF NOT EXISTS public.campeonato (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  codigo TEXT NOT NULL UNIQUE,
  professor_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  titulo TEXT,
  trilhas TEXT[] NOT NULL,
  dificuldade TEXT CHECK (dificuldade IS NULL OR dificuldade IN ('basico','intermediario','avancado')),
  tamanho_equipe INT NOT NULL CHECK (tamanho_equipe BETWEEN 1 AND 6),
  formato TEXT NOT NULL CHECK (formato IN ('mata_mata', 'grupos')),
  questoes_por_confronto INT NOT NULL CHECK (questoes_por_confronto BETWEEN 3 AND 15),
  tempo_seg INT CHECK (tempo_seg IS NULL OR tempo_seg BETWEEN 5 AND 120),
  status TEXT NOT NULL DEFAULT 'inscricao' CHECK (status IN ('inscricao','andamento','finalizado','cancelado')),
  rodada INT NOT NULL DEFAULT 0,
  campeao UUID,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.campeonato_entradas (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  campeonato_id UUID NOT NULL REFERENCES public.campeonato(id) ON DELETE CASCADE,
  nome TEXT NOT NULL,
  seed INT NOT NULL
);

CREATE TABLE IF NOT EXISTS public.campeonato_inscritos (
  campeonato_id UUID NOT NULL REFERENCES public.campeonato(id) ON DELETE CASCADE,
  profile_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  apelido TEXT CHECK (apelido IS NULL OR char_length(apelido) <= 24),
  entrada_id UUID REFERENCES public.campeonato_entradas(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  PRIMARY KEY (campeonato_id, profile_id)
);

CREATE TABLE IF NOT EXISTS public.campeonato_confrontos (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  campeonato_id UUID NOT NULL REFERENCES public.campeonato(id) ON DELETE CASCADE,
  rodada INT NOT NULL,
  fase TEXT NOT NULL CHECK (fase IN ('grupos','16avos','oitavas','quartas','semi','final')),
  grupo TEXT,
  ordem INT NOT NULL,
  entrada_a UUID NOT NULL REFERENCES public.campeonato_entradas(id) ON DELETE CASCADE,
  entrada_b UUID REFERENCES public.campeonato_entradas(id) ON DELETE CASCADE,
  pontos_a INT NOT NULL DEFAULT 0,
  pontos_b INT NOT NULL DEFAULT 0,
  acertos_a INT NOT NULL DEFAULT 0,
  acertos_b INT NOT NULL DEFAULT 0,
  vencedor UUID,
  status TEXT NOT NULL CHECK (status IN ('jogando','finalizado')),
  prazo TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS campeonato_confrontos_camp ON public.campeonato_confrontos (campeonato_id, rodada);

CREATE TABLE IF NOT EXISTS public.campeonato_confronto_questoes (
  confronto_id UUID NOT NULL REFERENCES public.campeonato_confrontos(id) ON DELETE CASCADE,
  ordem INT NOT NULL,
  questao_id UUID NOT NULL REFERENCES public.questoes(id),
  dificuldade TEXT NOT NULL,
  tempo_max_seg INT NOT NULL,
  PRIMARY KEY (confronto_id, ordem)
);

CREATE TABLE IF NOT EXISTS public.campeonato_respostas (
  confronto_id UUID NOT NULL REFERENCES public.campeonato_confrontos(id) ON DELETE CASCADE,
  profile_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  ordem INT NOT NULL,
  alternativa_id UUID,
  correta BOOLEAN NOT NULL DEFAULT false,
  tempo_ms INT NOT NULL DEFAULT 0,
  pontos INT NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  PRIMARY KEY (confronto_id, profile_id, ordem)
);

-- Tudo passa pelas RPCs (SECURITY DEFINER); sem acesso direto às tabelas.
ALTER TABLE public.campeonato ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.campeonato_entradas ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.campeonato_inscritos ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.campeonato_confrontos ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.campeonato_confronto_questoes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.campeonato_respostas ENABLE ROW LEVEL SECURITY;

-- ── Payload (professor / jogador / espectador) ─────────────────────────────
CREATE OR REPLACE FUNCTION public.campeonato_payload(p_id UUID)
RETURNS JSONB LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = public AS $$
DECLARE
  v_c campeonato%ROWTYPE;
  v_uid UUID := auth.uid();
  v_minha UUID;
  v_papel TEXT;
  v_conf campeonato_confrontos%ROWTYPE;
  v_meu JSONB := NULL;
BEGIN
  SELECT * INTO v_c FROM campeonato WHERE id = p_id;
  IF NOT FOUND THEN RAISE EXCEPTION 'Campeonato não encontrado'; END IF;
  SELECT entrada_id INTO v_minha FROM campeonato_inscritos WHERE campeonato_id = p_id AND profile_id = v_uid;
  v_papel := CASE
    WHEN v_c.professor_id = v_uid THEN 'professor'
    WHEN EXISTS (SELECT 1 FROM campeonato_inscritos WHERE campeonato_id = p_id AND profile_id = v_uid) THEN 'jogador'
    ELSE 'espectador' END;

  IF v_minha IS NOT NULL THEN
    SELECT * INTO v_conf FROM campeonato_confrontos
    WHERE campeonato_id = p_id AND status = 'jogando' AND v_minha IN (entrada_a, entrada_b)
    ORDER BY rodada DESC LIMIT 1;
    IF FOUND THEN
      v_meu := jsonb_build_object(
        'id', v_conf.id,
        'respondidas', (SELECT count(*) FROM campeonato_respostas WHERE confronto_id = v_conf.id AND profile_id = v_uid),
        'questoes', (
          SELECT coalesce(jsonb_agg(jsonb_build_object(
            'ordem', cq.ordem, 'id', q.id, 'enunciado', q.enunciado, 'tipo', q.tipo,
            'explicacao', NULL, 'ilustracao', q.ilustracao, 'imagem_url', q.imagem_url,
            'imagem_legenda', q.imagem_legenda, 'dificuldade', cq.dificuldade, 'tempo_max_seg', cq.tempo_max_seg,
            'alternativas', (SELECT coalesce(jsonb_agg(jsonb_build_object('id', a.id, 'texto', a.texto, 'ordem', a.ordem) ORDER BY a.ordem), '[]'::jsonb)
                             FROM alternativas a WHERE a.questao_id = q.id)
          ) ORDER BY cq.ordem), '[]'::jsonb)
          FROM campeonato_confronto_questoes cq JOIN questoes q ON q.id = cq.questao_id
          WHERE cq.confronto_id = v_conf.id));
    END IF;
  END IF;

  RETURN jsonb_build_object(
    'id', v_c.id, 'codigo', v_c.codigo, 'titulo', v_c.titulo, 'trilhas', v_c.trilhas,
    'dificuldade', coalesce(v_c.dificuldade, 'aleatorio'), 'tamanho_equipe', v_c.tamanho_equipe,
    'formato', v_c.formato, 'questoes_por_confronto', v_c.questoes_por_confronto, 'tempo_seg', v_c.tempo_seg,
    'status', v_c.status, 'rodada', v_c.rodada, 'campeao', v_c.campeao, 'agora', now(),
    'papel', v_papel, 'minha_entrada', v_minha, 'meu_confronto', v_meu,
    'inscritos', (
      SELECT coalesce(jsonb_agg(jsonb_build_object(
        'profile_id', i.profile_id, 'entrada_id', i.entrada_id, 'avatar_url', p.avatar_url,
        'nome', coalesce(nullif(trim(i.apelido), ''), nullif(trim(p.display_name), ''), p.username)
      ) ORDER BY i.created_at), '[]'::jsonb)
      FROM campeonato_inscritos i JOIN profiles p ON p.id = i.profile_id WHERE i.campeonato_id = p_id),
    'entradas', (
      SELECT coalesce(jsonb_agg(jsonb_build_object(
        'id', e.id, 'nome', e.nome, 'seed', e.seed,
        'membros', (SELECT coalesce(jsonb_agg(coalesce(nullif(trim(i.apelido), ''), nullif(trim(p.display_name), ''), p.username)), '[]'::jsonb)
                    FROM campeonato_inscritos i JOIN profiles p ON p.id = i.profile_id WHERE i.entrada_id = e.id)
      ) ORDER BY e.seed), '[]'::jsonb)
      FROM campeonato_entradas e WHERE e.campeonato_id = p_id),
    'confrontos', (
      SELECT coalesce(jsonb_agg(jsonb_build_object(
        'id', c.id, 'rodada', c.rodada, 'fase', c.fase, 'grupo', c.grupo, 'ordem', c.ordem,
        'a', c.entrada_a, 'b', c.entrada_b, 'pontos_a', c.pontos_a, 'pontos_b', c.pontos_b,
        'acertos_a', c.acertos_a, 'acertos_b', c.acertos_b, 'vencedor', c.vencedor,
        'status', c.status, 'prazo', c.prazo,
        -- progresso ao vivo: respostas dadas / esperadas de cada lado
        'feitas_a', (SELECT count(*) FROM campeonato_respostas r JOIN campeonato_inscritos i
                       ON i.profile_id = r.profile_id AND i.campeonato_id = p_id
                     WHERE r.confronto_id = c.id AND i.entrada_id = c.entrada_a),
        'feitas_b', (SELECT count(*) FROM campeonato_respostas r JOIN campeonato_inscritos i
                       ON i.profile_id = r.profile_id AND i.campeonato_id = p_id
                     WHERE r.confronto_id = c.id AND i.entrada_id = c.entrada_b),
        'esperadas', v_c.questoes_por_confronto
      ) ORDER BY c.rodada, c.ordem), '[]'::jsonb)
      FROM campeonato_confrontos c WHERE c.campeonato_id = p_id)
  );
END;
$$;

CREATE OR REPLACE FUNCTION public.obter_campeonato(p_codigo TEXT)
RETURNS JSONB LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = public AS $$
DECLARE v_id UUID;
BEGIN
  IF auth.uid() IS NULL THEN RAISE EXCEPTION 'Não autenticado'; END IF;
  SELECT id INTO v_id FROM campeonato WHERE codigo = upper(trim(p_codigo));
  IF v_id IS NULL THEN RAISE EXCEPTION 'Código não encontrado'; END IF;
  RETURN campeonato_payload(v_id);
END;
$$;

-- ── Professor: criar ───────────────────────────────────────────────────────
CREATE OR REPLACE FUNCTION public.criar_campeonato(
  p_titulo TEXT, p_trilhas TEXT[], p_dificuldade TEXT, p_tamanho INT,
  p_formato TEXT, p_questoes INT, p_tempo_seg INT DEFAULT NULL
)
RETURNS JSONB LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
  v_uid UUID := auth.uid();
  v_id UUID;
  v_codigo TEXT;
  v_chars TEXT := 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  v_dif TEXT;
BEGIN
  IF NOT EXISTS (SELECT 1 FROM profiles WHERE id = v_uid AND role IN ('teacher', 'admin')) THEN
    RAISE EXCEPTION 'Só professores podem criar campeonatos';
  END IF;
  IF p_trilhas IS NULL OR cardinality(p_trilhas) = 0 THEN RAISE EXCEPTION 'Escolha ao menos uma matéria'; END IF;
  IF EXISTS (SELECT 1 FROM unnest(p_trilhas) s WHERE NOT EXISTS (SELECT 1 FROM trilhas t WHERE t.slug = s AND t.ativo)) THEN
    RAISE EXCEPTION 'Matéria inválida';
  END IF;
  IF p_dificuldade IS NULL OR p_dificuldade IN ('', 'aleatorio') THEN v_dif := NULL;
  ELSIF p_dificuldade IN ('basico', 'intermediario', 'avancado') THEN v_dif := p_dificuldade;
  ELSE RAISE EXCEPTION 'Nível inválido'; END IF;

  LOOP
    v_codigo := 'C';
    FOR i IN 1..5 LOOP
      v_codigo := v_codigo || substr(v_chars, 1 + floor(random() * length(v_chars))::int, 1);
    END LOOP;
    EXIT WHEN NOT EXISTS (SELECT 1 FROM campeonato WHERE codigo = v_codigo)
          AND NOT EXISTS (SELECT 1 FROM dinamica WHERE codigo = v_codigo);
  END LOOP;

  INSERT INTO campeonato (codigo, professor_id, titulo, trilhas, dificuldade, tamanho_equipe, formato, questoes_por_confronto, tempo_seg)
  VALUES (v_codigo, v_uid, nullif(trim(p_titulo), ''), p_trilhas, v_dif, p_tamanho, p_formato, p_questoes, p_tempo_seg)
  RETURNING id INTO v_id;
  RETURN campeonato_payload(v_id);
END;
$$;

-- ── Aluno: inscrição (e troca de apelido) ──────────────────────────────────
CREATE OR REPLACE FUNCTION public.inscrever_campeonato(p_codigo TEXT, p_apelido TEXT DEFAULT NULL)
RETURNS JSONB LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
  v_uid UUID := auth.uid();
  v_c campeonato%ROWTYPE;
BEGIN
  IF v_uid IS NULL THEN RAISE EXCEPTION 'Não autenticado'; END IF;
  SELECT * INTO v_c FROM campeonato WHERE codigo = upper(trim(p_codigo));
  IF NOT FOUND THEN RAISE EXCEPTION 'Código não encontrado'; END IF;
  IF v_c.professor_id = v_uid THEN RETURN campeonato_payload(v_c.id); END IF;
  IF v_c.status <> 'inscricao' THEN
    IF EXISTS (SELECT 1 FROM campeonato_inscritos WHERE campeonato_id = v_c.id AND profile_id = v_uid) THEN
      RETURN campeonato_payload(v_c.id);
    END IF;
    RAISE EXCEPTION 'Inscrições encerradas — dá para assistir';
  END IF;
  INSERT INTO campeonato_inscritos (campeonato_id, profile_id, apelido)
  VALUES (v_c.id, v_uid, nullif(left(trim(coalesce(p_apelido, '')), 24), ''))
  ON CONFLICT (campeonato_id, profile_id)
  DO UPDATE SET apelido = coalesce(EXCLUDED.apelido, campeonato_inscritos.apelido);
  RETURN campeonato_payload(v_c.id);
END;
$$;

-- ── Professor: sorteia as equipes (solo = cada aluno é uma entrada) ────────
CREATE OR REPLACE FUNCTION public.campeonato_montar_equipes(p_id UUID)
RETURNS JSONB LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
  v_c campeonato%ROWTYPE;
  v_n INT;
  v_k INT;
  r RECORD;
  v_ids UUID[] := '{}';
  v_e UUID;
BEGIN
  SELECT * INTO v_c FROM campeonato WHERE id = p_id FOR UPDATE;
  IF NOT FOUND OR v_c.professor_id <> auth.uid() THEN RAISE EXCEPTION 'Acesso negado'; END IF;
  IF v_c.status <> 'inscricao' THEN RAISE EXCEPTION 'O campeonato já começou'; END IF;
  SELECT count(*) INTO v_n FROM campeonato_inscritos WHERE campeonato_id = p_id;
  v_k := ceil(v_n::numeric / v_c.tamanho_equipe)::int;
  IF v_k < 2 THEN RAISE EXCEPTION 'Precisa de pelo menos 2 equipes (% inscritos)', v_n; END IF;

  UPDATE campeonato_inscritos SET entrada_id = NULL WHERE campeonato_id = p_id;
  DELETE FROM campeonato_entradas WHERE campeonato_id = p_id;
  FOR i IN 1..v_k LOOP
    INSERT INTO campeonato_entradas (campeonato_id, nome, seed)
    VALUES (p_id, 'Equipe ' || i, i) RETURNING id INTO v_e;
    v_ids := v_ids || v_e;
  END LOOP;
  -- Embaralha e distribui em rodízio (tamanhos diferem no máximo 1)
  FOR r IN
    SELECT profile_id, row_number() OVER (ORDER BY random()) - 1 AS n
    FROM campeonato_inscritos WHERE campeonato_id = p_id
  LOOP
    UPDATE campeonato_inscritos SET entrada_id = v_ids[(r.n % v_k) + 1]
    WHERE campeonato_id = p_id AND profile_id = r.profile_id;
  END LOOP;
  -- Solo: a entrada leva o nome do aluno
  IF v_c.tamanho_equipe = 1 THEN
    UPDATE campeonato_entradas e SET nome = coalesce(nullif(trim(i.apelido), ''), nullif(trim(p.display_name), ''), p.username)
    FROM campeonato_inscritos i JOIN profiles p ON p.id = i.profile_id
    WHERE i.entrada_id = e.id AND e.campeonato_id = p_id;
  END IF;
  RETURN campeonato_payload(p_id);
END;
$$;

-- ── Professor: abre uma rodada (confrontos montados pelo app) ──────────────
CREATE OR REPLACE FUNCTION public.campeonato_nova_rodada(p_id UUID, p_fase TEXT, p_confrontos JSONB)
RETURNS JSONB LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
  v_c campeonato%ROWTYPE;
  v_rodada INT;
  v_item JSONB;
  v_ordem INT := 0;
  v_a UUID;
  v_b UUID;
  v_cid UUID;
  v_total INT;
BEGIN
  SELECT * INTO v_c FROM campeonato WHERE id = p_id FOR UPDATE;
  IF NOT FOUND OR v_c.professor_id <> auth.uid() THEN RAISE EXCEPTION 'Acesso negado'; END IF;
  IF v_c.status NOT IN ('inscricao', 'andamento') THEN RAISE EXCEPTION 'Campeonato encerrado'; END IF;
  IF EXISTS (SELECT 1 FROM campeonato_confrontos WHERE campeonato_id = p_id AND status = 'jogando') THEN
    RAISE EXCEPTION 'Ainda há confrontos em andamento';
  END IF;
  IF jsonb_array_length(coalesce(p_confrontos, '[]'::jsonb)) = 0 THEN RAISE EXCEPTION 'Rodada vazia'; END IF;
  v_rodada := v_c.rodada + 1;

  FOR v_item IN SELECT * FROM jsonb_array_elements(p_confrontos) LOOP
    v_ordem := v_ordem + 1;
    v_a := (v_item->>'a')::uuid;
    v_b := nullif(v_item->>'b', '')::uuid;
    IF NOT EXISTS (SELECT 1 FROM campeonato_entradas WHERE id = v_a AND campeonato_id = p_id)
       OR (v_b IS NOT NULL AND NOT EXISTS (SELECT 1 FROM campeonato_entradas WHERE id = v_b AND campeonato_id = p_id)) THEN
      RAISE EXCEPTION 'Equipe inválida';
    END IF;
    INSERT INTO campeonato_confrontos (campeonato_id, rodada, fase, grupo, ordem, entrada_a, entrada_b, vencedor, status)
    VALUES (p_id, v_rodada, p_fase, v_item->>'grupo', v_ordem, v_a, v_b,
            CASE WHEN v_b IS NULL THEN v_a END,                       -- folga (bye): passa direto
            CASE WHEN v_b IS NULL THEN 'finalizado' ELSE 'jogando' END)
    RETURNING id INTO v_cid;
    IF v_b IS NOT NULL THEN
      INSERT INTO campeonato_confronto_questoes (confronto_id, ordem, questao_id, dificuldade, tempo_max_seg)
      SELECT v_cid, row_number() OVER (), x.id, x.dificuldade,
             coalesce(v_c.tempo_seg, arena_tempo_max_seg(x.dificuldade, x.tipo::text, x.enunciado, x.imagem_url IS NOT NULL))
      FROM (
        SELECT q.* FROM unnest(v_c.trilhas) s
        CROSS JOIN LATERAL arena_questoes_por_trilha(s, v_c.questoes_por_confronto, v_c.dificuldade, false) q
        ORDER BY random() LIMIT v_c.questoes_por_confronto
      ) x;
      SELECT coalesce(sum(tempo_max_seg), 0) INTO v_total FROM campeonato_confronto_questoes WHERE confronto_id = v_cid;
      IF v_total = 0 THEN RAISE EXCEPTION 'Não há perguntas para essas matérias neste nível'; END IF;
      -- Prazo: tempo de todas as perguntas + folga (quem sumir não trava a chave)
      UPDATE campeonato_confrontos SET prazo = now() + make_interval(secs => v_total + 90) WHERE id = v_cid;
    END IF;
  END LOOP;

  UPDATE campeonato SET rodada = v_rodada, status = 'andamento' WHERE id = p_id;
  RETURN campeonato_payload(p_id);
END;
$$;

-- ── Fecha um confronto: soma por equipe (normalizada pelo tamanho), desempate
CREATE OR REPLACE FUNCTION public.campeonato_fechar_confronto(p_confronto UUID)
RETURNS VOID LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
  v_conf campeonato_confrontos%ROWTYPE;
  v_tam INT;
  v_pa INT; v_pb INT; v_aa INT; v_ab INT; v_ta BIGINT; v_tb BIGINT;
  v_win UUID;
BEGIN
  SELECT * INTO v_conf FROM campeonato_confrontos WHERE id = p_confronto FOR UPDATE;
  IF NOT FOUND OR v_conf.status = 'finalizado' THEN RETURN; END IF;
  SELECT tamanho_equipe INTO v_tam FROM campeonato WHERE id = v_conf.campeonato_id;

  SELECT
    coalesce(round(sum(r.pontos) FILTER (WHERE i.entrada_id = v_conf.entrada_a)::numeric
      / greatest(1, (SELECT count(*) FROM campeonato_inscritos WHERE entrada_id = v_conf.entrada_a)) * v_tam), 0),
    coalesce(round(sum(r.pontos) FILTER (WHERE i.entrada_id = v_conf.entrada_b)::numeric
      / greatest(1, (SELECT count(*) FROM campeonato_inscritos WHERE entrada_id = v_conf.entrada_b)) * v_tam), 0),
    count(*) FILTER (WHERE r.correta AND i.entrada_id = v_conf.entrada_a),
    count(*) FILTER (WHERE r.correta AND i.entrada_id = v_conf.entrada_b),
    coalesce(sum(r.tempo_ms) FILTER (WHERE i.entrada_id = v_conf.entrada_a), 0),
    coalesce(sum(r.tempo_ms) FILTER (WHERE i.entrada_id = v_conf.entrada_b), 0)
  INTO v_pa, v_pb, v_aa, v_ab, v_ta, v_tb
  FROM campeonato_respostas r
  JOIN campeonato_inscritos i ON i.profile_id = r.profile_id AND i.campeonato_id = v_conf.campeonato_id
  WHERE r.confronto_id = p_confronto;

  v_win := CASE
    WHEN v_pa > v_pb THEN v_conf.entrada_a
    WHEN v_pb > v_pa THEN v_conf.entrada_b
    WHEN v_conf.fase = 'grupos' THEN NULL                -- empate vale 1 ponto no grupo
    WHEN v_aa > v_ab THEN v_conf.entrada_a               -- mata-mata: mais acertos
    WHEN v_ab > v_aa THEN v_conf.entrada_b
    WHEN v_tb < v_ta THEN v_conf.entrada_b               -- depois, quem foi mais rápido
    ELSE v_conf.entrada_a END;

  UPDATE campeonato_confrontos
  SET pontos_a = v_pa, pontos_b = v_pb, acertos_a = v_aa, acertos_b = v_ab,
      vencedor = v_win, status = 'finalizado'
  WHERE id = p_confronto;
END;
$$;

-- ── Aluno responde uma pergunta do seu confronto ───────────────────────────
CREATE OR REPLACE FUNCTION public.responder_confronto(
  p_confronto UUID, p_ordem INT, p_alternativa_id UUID, p_tempo_ms INT, p_resposta_json JSONB DEFAULT NULL
)
RETURNS JSONB LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
  v_uid UUID := auth.uid();
  v_conf campeonato_confrontos%ROWTYPE;
  v_cq campeonato_confronto_questoes%ROWTYPE;
  v_minha UUID;
  v_correta BOOLEAN := false;
  v_pontos INT := 0;
  v_ms INT;
  v_feitas INT;
  v_esperadas INT;
BEGIN
  SELECT * INTO v_conf FROM campeonato_confrontos WHERE id = p_confronto FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'Confronto não encontrado'; END IF;
  SELECT entrada_id INTO v_minha FROM campeonato_inscritos
  WHERE campeonato_id = v_conf.campeonato_id AND profile_id = v_uid;
  IF v_minha IS NULL OR v_minha NOT IN (v_conf.entrada_a, coalesce(v_conf.entrada_b, v_conf.entrada_a)) THEN
    RAISE EXCEPTION 'Você não joga este confronto';
  END IF;
  IF v_conf.status <> 'jogando' THEN RAISE EXCEPTION 'Confronto encerrado'; END IF;
  IF EXISTS (SELECT 1 FROM campeonato_respostas WHERE confronto_id = p_confronto AND profile_id = v_uid AND ordem = p_ordem) THEN
    RAISE EXCEPTION 'Questão já respondida';
  END IF;
  SELECT * INTO v_cq FROM campeonato_confronto_questoes WHERE confronto_id = p_confronto AND ordem = p_ordem;
  IF NOT FOUND THEN RAISE EXCEPTION 'Questão inválida'; END IF;

  v_ms := least(greatest(coalesce(p_tempo_ms, 0), 0), v_cq.tempo_max_seg * 1000);
  IF coalesce(p_resposta_json->>'timeout', 'false') <> 'true' THEN
    v_correta := questao_resposta_correta(v_cq.questao_id, p_alternativa_id, p_resposta_json);
    v_pontos := arena_calc_pontos_duelo(v_cq.dificuldade, v_ms, v_correta, v_cq.tempo_max_seg);
  ELSE
    p_alternativa_id := NULL;
  END IF;

  INSERT INTO campeonato_respostas (confronto_id, profile_id, ordem, alternativa_id, correta, tempo_ms, pontos)
  VALUES (p_confronto, v_uid, p_ordem, p_alternativa_id, v_correta, v_ms, v_pontos);

  -- Todos dos dois lados responderam tudo → fecha o confronto
  SELECT count(*) INTO v_feitas FROM campeonato_respostas WHERE confronto_id = p_confronto;
  SELECT count(*) * (SELECT count(*) FROM campeonato_confronto_questoes WHERE confronto_id = p_confronto)
  INTO v_esperadas FROM campeonato_inscritos
  WHERE campeonato_id = v_conf.campeonato_id AND entrada_id IN (v_conf.entrada_a, v_conf.entrada_b);
  IF v_feitas >= v_esperadas THEN PERFORM campeonato_fechar_confronto(p_confronto); END IF;

  RETURN jsonb_build_object('correta', v_correta, 'pontos', v_pontos,
                            'explicacao', (SELECT explicacao FROM questoes WHERE id = v_cq.questao_id));
END;
$$;

-- ── Professor: encerra confronto (prazo/ausente), finaliza ou cancela ──────
CREATE OR REPLACE FUNCTION public.campeonato_encerrar_confronto(p_confronto UUID)
RETURNS JSONB LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE v_camp UUID;
BEGIN
  SELECT c.campeonato_id INTO v_camp FROM campeonato_confrontos c
  JOIN campeonato k ON k.id = c.campeonato_id
  WHERE c.id = p_confronto AND k.professor_id = auth.uid();
  IF v_camp IS NULL THEN RAISE EXCEPTION 'Acesso negado'; END IF;
  PERFORM campeonato_fechar_confronto(p_confronto);
  RETURN campeonato_payload(v_camp);
END;
$$;

CREATE OR REPLACE FUNCTION public.campeonato_finalizar(p_id UUID, p_campeao UUID)
RETURNS JSONB LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM campeonato WHERE id = p_id AND professor_id = auth.uid()) THEN
    RAISE EXCEPTION 'Acesso negado';
  END IF;
  IF NOT EXISTS (SELECT 1 FROM campeonato_confrontos WHERE campeonato_id = p_id AND fase = 'final'
                 AND status = 'finalizado' AND vencedor = p_campeao) THEN
    RAISE EXCEPTION 'O campeão sai da final';
  END IF;
  UPDATE campeonato SET status = 'finalizado', campeao = p_campeao WHERE id = p_id;
  RETURN campeonato_payload(p_id);
END;
$$;

CREATE OR REPLACE FUNCTION public.campeonato_cancelar(p_id UUID)
RETURNS JSONB LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  UPDATE campeonato SET status = 'cancelado'
  WHERE id = p_id AND professor_id = auth.uid() AND status IN ('inscricao', 'andamento');
  RETURN campeonato_payload(p_id);
END;
$$;

REVOKE ALL ON FUNCTION public.campeonato_payload(UUID) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.campeonato_fechar_confronto(UUID) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.obter_campeonato(TEXT) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.criar_campeonato(TEXT, TEXT[], TEXT, INT, TEXT, INT, INT) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.inscrever_campeonato(TEXT, TEXT) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.campeonato_montar_equipes(UUID) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.campeonato_nova_rodada(UUID, TEXT, JSONB) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.responder_confronto(UUID, INT, UUID, INT, JSONB) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.campeonato_encerrar_confronto(UUID) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.campeonato_finalizar(UUID, UUID) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.campeonato_cancelar(UUID) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.obter_campeonato(TEXT) TO authenticated;
GRANT EXECUTE ON FUNCTION public.criar_campeonato(TEXT, TEXT[], TEXT, INT, TEXT, INT, INT) TO authenticated;
GRANT EXECUTE ON FUNCTION public.inscrever_campeonato(TEXT, TEXT) TO authenticated;
GRANT EXECUTE ON FUNCTION public.campeonato_montar_equipes(UUID) TO authenticated;
GRANT EXECUTE ON FUNCTION public.campeonato_nova_rodada(UUID, TEXT, JSONB) TO authenticated;
GRANT EXECUTE ON FUNCTION public.responder_confronto(UUID, INT, UUID, INT, JSONB) TO authenticated;
GRANT EXECUTE ON FUNCTION public.campeonato_encerrar_confronto(UUID) TO authenticated;
GRANT EXECUTE ON FUNCTION public.campeonato_finalizar(UUID, UUID) TO authenticated;
GRANT EXECUTE ON FUNCTION public.campeonato_cancelar(UUID) TO authenticated;
