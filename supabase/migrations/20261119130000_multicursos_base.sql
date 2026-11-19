-- Multi-cursos — Fases 0 e 1 (base + cadastro).
-- Um curso por conta. O professor pertence a um curso → a turma herda do professor → o aluno herda da turma.
-- Assim o cadastro e o resgatar_codigo_convite continuam com a mesma assinatura.

CREATE TABLE IF NOT EXISTS public.cursos (
  slug text PRIMARY KEY,
  nome text NOT NULL,
  emoji text NOT NULL DEFAULT '📘',
  ordem int NOT NULL DEFAULT 0,
  ativo boolean NOT NULL DEFAULT false,          -- aparece no cadastro
  created_at timestamptz NOT NULL DEFAULT now()
);

INSERT INTO public.cursos (slug, nome, emoji, ordem, ativo) VALUES
  ('informatica',    'Informática',               '💻', 1, true),
  ('farmacia',       'Farmácia',                  '💊', 2, false),
  ('ingles',         'Inglês',                    '🇺🇸', 3, false),
  ('manutencao',     'Manutenção de Computadores','🛠️', 4, false),
  ('design',         'Design Gráfico',            '🎨', 5, false),
  ('administrativo', 'Técnicas Administrativas',  '📊', 6, false)
ON CONFLICT (slug) DO UPDATE SET nome = EXCLUDED.nome, emoji = EXCLUDED.emoji, ordem = EXCLUDED.ordem;

ALTER TABLE public.cursos ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS cursos_select ON public.cursos;
CREATE POLICY cursos_select ON public.cursos FOR SELECT TO anon, authenticated USING (true);

ALTER TABLE public.trilhas  ADD COLUMN IF NOT EXISTS curso_slug text NOT NULL DEFAULT 'informatica' REFERENCES public.cursos(slug);
ALTER TABLE public.turmas   ADD COLUMN IF NOT EXISTS curso_slug text NOT NULL DEFAULT 'informatica' REFERENCES public.cursos(slug);
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS curso_slug text NOT NULL DEFAULT 'informatica' REFERENCES public.cursos(slug);
CREATE INDEX IF NOT EXISTS idx_profiles_curso_slug ON public.profiles(curso_slug);
CREATE INDEX IF NOT EXISTS idx_trilhas_curso_slug ON public.trilhas(curso_slug);

-- Professores do cadastro por curso (antes era uma lista fixa no código).
CREATE TABLE IF NOT EXISTS public.professores_curso (
  nome text NOT NULL,
  curso_slug text NOT NULL REFERENCES public.cursos(slug) ON DELETE CASCADE,
  ativo boolean NOT NULL DEFAULT true,
  PRIMARY KEY (nome, curso_slug)
);
ALTER TABLE public.professores_curso ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS professores_curso_select ON public.professores_curso;
CREATE POLICY professores_curso_select ON public.professores_curso FOR SELECT TO anon, authenticated USING (true);

INSERT INTO public.professores_curso (nome, curso_slug)
SELECT n, 'informatica'
FROM unnest(ARRAY['Rayanne','Hebert','Lucas','Leandro','Luis','Lailson','Milton','Makissuel','Jonas','Elielma']) AS n
ON CONFLICT DO NOTHING;

-- Curso de um professor pelo nome (o nome do cadastro). Sem cadastro → informática.
-- ponytail: professor em dois cursos fica no de menor ordem; separar turma por curso se isso acontecer.
CREATE OR REPLACE FUNCTION public.curso_do_professor(p_nome text)
RETURNS text
LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO 'public'
AS $$
  SELECT coalesce((
    SELECT pc.curso_slug FROM professores_curso pc JOIN cursos c ON c.slug = pc.curso_slug
    WHERE normalize_turma_field(pc.nome) = normalize_turma_field(p_nome)
    ORDER BY c.ordem LIMIT 1
  ), 'informatica');
$$;

-- Turma nova herda o curso do professor (nome e texto "curso" também).
CREATE OR REPLACE FUNCTION public.turmas_definir_curso()
RETURNS trigger
LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public'
AS $$
DECLARE
  v_nome text;
BEGIN
  IF NEW.professor_nome IS NOT NULL AND (TG_OP = 'INSERT' OR NEW.professor_nome IS DISTINCT FROM OLD.professor_nome) THEN
    NEW.curso_slug := public.curso_do_professor(NEW.professor_nome);
  END IF;
  SELECT nome INTO v_nome FROM cursos WHERE slug = NEW.curso_slug;
  IF TG_OP = 'INSERT' AND NEW.curso_slug <> 'informatica' THEN
    NEW.curso := v_nome;
    NEW.nome := regexp_replace(NEW.nome, '^Informática', v_nome);
  END IF;
  RETURN NEW;
END;
$$;
DROP TRIGGER IF EXISTS trg_turmas_definir_curso ON public.turmas;
CREATE TRIGGER trg_turmas_definir_curso BEFORE INSERT OR UPDATE OF professor_nome ON public.turmas
  FOR EACH ROW EXECUTE FUNCTION public.turmas_definir_curso();

-- Perfil herda o curso da turma (cadastro, troca de turma no painel).
CREATE OR REPLACE FUNCTION public.profiles_curso_da_turma()
RETURNS trigger
LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public'
AS $$
BEGIN
  IF NEW.turma_id IS NOT NULL AND (TG_OP = 'INSERT' OR NEW.turma_id IS DISTINCT FROM OLD.turma_id) THEN
    SELECT t.curso_slug, t.curso INTO NEW.curso_slug, NEW.curso FROM turmas t WHERE t.id = NEW.turma_id;
    NEW.curso_slug := coalesce(NEW.curso_slug, 'informatica');
  END IF;
  RETURN NEW;
END;
$$;
DROP TRIGGER IF EXISTS trg_profiles_curso_da_turma ON public.profiles;
CREATE TRIGGER trg_profiles_curso_da_turma BEFORE INSERT OR UPDATE OF turma_id ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.profiles_curso_da_turma();

-- Curso de quem está logado (usado em RLS e no ranking).
CREATE OR REPLACE FUNCTION public.meu_curso()
RETURNS text
LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO 'public'
AS $$
  SELECT coalesce((SELECT curso_slug FROM profiles WHERE id = auth.uid()), 'informatica');
$$;
GRANT EXECUTE ON FUNCTION public.meu_curso() TO authenticated;
REVOKE ALL ON FUNCTION public.curso_do_professor(text), public.turmas_definir_curso(), public.profiles_curso_da_turma() FROM PUBLIC, anon, authenticated;

-- Aluno só enxerga as trilhas do próprio curso (professor/admin continuam vendo tudo pela policy trilhas_teacher).
DROP POLICY IF EXISTS "trilhas_select" ON public.trilhas;
CREATE POLICY "trilhas_select" ON public.trilhas FOR SELECT
  USING (auth.role() = 'authenticated' AND curso_slug = public.meu_curso());

-- Painel dev: ver o app como outro curso (troca o próprio curso para testar a interface).
CREATE OR REPLACE FUNCTION public.painel_definir_meu_curso(p_curso text)
RETURNS text
LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public'
AS $$
BEGIN
  IF NOT public.is_painel_dev() THEN RAISE EXCEPTION 'Sem permissão'; END IF;
  IF NOT EXISTS (SELECT 1 FROM cursos WHERE slug = p_curso) THEN RAISE EXCEPTION 'Curso inválido'; END IF;
  UPDATE profiles SET curso_slug = p_curso WHERE id = auth.uid();
  RETURN p_curso;
END;
$$;

-- Painel dev: abrir/fechar curso no cadastro e cadastrar professores do curso.
CREATE OR REPLACE FUNCTION public.painel_salvar_curso(p_curso text, p_ativo boolean, p_professores text[])
RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public'
AS $$
BEGIN
  IF NOT public.is_painel_dev() THEN RAISE EXCEPTION 'Sem permissão'; END IF;
  UPDATE cursos SET ativo = coalesce(p_ativo, ativo) WHERE slug = p_curso;
  IF NOT FOUND THEN RAISE EXCEPTION 'Curso inválido'; END IF;
  IF p_professores IS NOT NULL THEN
    DELETE FROM professores_curso WHERE curso_slug = p_curso AND NOT (nome = ANY (p_professores));
    INSERT INTO professores_curso (nome, curso_slug)
    SELECT DISTINCT trim(n), p_curso FROM unnest(p_professores) n WHERE length(trim(n)) >= 2
    ON CONFLICT DO NOTHING;
  END IF;
  PERFORM painel_audit('salvar_curso', 'cursos', p_curso, jsonb_build_object('ativo', p_ativo, 'professores', p_professores));
  RETURN jsonb_build_object('curso', p_curso);
END;
$$;
REVOKE ALL ON FUNCTION public.painel_definir_meu_curso(text), public.painel_salvar_curso(text, boolean, text[]) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.painel_definir_meu_curso(text), public.painel_salvar_curso(text, boolean, text[]) TO authenticated;

-- Ranking da Arena separado por curso (depois será unido): cada aluno só vê e disputa com o próprio curso.
DO $do$
DECLARE
  v_def text;
  v_novo text;
BEGIN
  -- listar_ranking_arena e obter_ranking_arena: filtra pelo curso de quem está vendo.
  FOREACH v_def IN ARRAY ARRAY[
    pg_get_functiondef('public.listar_ranking_arena(text)'::regprocedure),
    pg_get_functiondef('public.obter_ranking_arena()'::regprocedure)
  ] LOOP
    v_novo := replace(v_def, 'NOT g.ranking_oculto', 'NOT g.ranking_oculto AND g.curso_slug = public.meu_curso()');
    v_novo := replace(v_novo, 'NOT p.ranking_oculto', 'NOT p.ranking_oculto AND p.curso_slug = public.meu_curso()');
    IF v_novo = v_def THEN RAISE EXCEPTION 'ranking: trecho não encontrado'; END IF;
    EXECUTE v_novo;
  END LOOP;

  -- Posição: conta só quem é do mesmo curso do jogador.
  v_def := pg_get_functiondef('public.obter_posicao_ranking_arena(uuid)'::regprocedure);
  v_novo := replace(v_def, 'AND NOT p.ranking_oculto',
    'AND NOT p.ranking_oculto AND p.curso_slug = (SELECT x.curso_slug FROM profiles x WHERE x.id = p_profile_id)');
  IF v_novo = v_def THEN RAISE EXCEPTION 'posicao: trecho não encontrado'; END IF;
  EXECUTE v_novo;
END
$do$;
