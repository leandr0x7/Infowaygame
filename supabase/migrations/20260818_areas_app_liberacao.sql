-- Bloqueio/liberação de áreas do app pelo Super Painel (is_painel_dev).
-- Alunos leem o estado; só o painel-dev altera.

CREATE TABLE IF NOT EXISTS public.areas_app (
  chave TEXT PRIMARY KEY,
  titulo TEXT NOT NULL,
  descricao TEXT NOT NULL DEFAULT '',
  bloqueado BOOLEAN NOT NULL DEFAULT true,
  ordem INT NOT NULL DEFAULT 0,
  atualizado_em TIMESTAMPTZ NOT NULL DEFAULT now()
);

COMMENT ON TABLE public.areas_app IS
  'Trava global de áreas (Loja, Computador Online, Snowboard). Não mistura com atividades nem Arena.';

INSERT INTO public.areas_app (chave, titulo, descricao, bloqueado, ordem) VALUES
  (
    'loja',
    'Loja',
    'Compra de itens com moedas (tags, molduras, recuperação de ofensiva).',
    true,
    1
  ),
  (
    'computador_online',
    'Computador Online',
    'Simulador, atividades com computador e Word Online.',
    false,
    2
  ),
  (
    'snowboard',
    'Snowboard Data Run',
    'Minigame em /jogo/snowboard. Fora da Arena.',
    false,
    3
  )
ON CONFLICT (chave) DO NOTHING;

ALTER TABLE public.areas_app ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS areas_app_select ON public.areas_app;
CREATE POLICY areas_app_select ON public.areas_app
  FOR SELECT TO authenticated
  USING (true);

REVOKE INSERT, UPDATE, DELETE ON public.areas_app FROM PUBLIC;
REVOKE INSERT, UPDATE, DELETE ON public.areas_app FROM anon, authenticated;
GRANT SELECT ON public.areas_app TO authenticated;

CREATE OR REPLACE FUNCTION public.definir_area_bloqueada(
  p_chave TEXT,
  p_bloqueado BOOLEAN
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_row public.areas_app%ROWTYPE;
BEGIN
  IF NOT public.is_painel_dev() THEN
    RAISE EXCEPTION 'nao_autorizado';
  END IF;

  UPDATE public.areas_app
  SET
    bloqueado = p_bloqueado,
    atualizado_em = now()
  WHERE chave = p_chave
  RETURNING * INTO v_row;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'area_invalida';
  END IF;

  PERFORM public.painel_audit(
    'definir_area_bloqueada',
    'area',
    p_chave,
    jsonb_build_object('bloqueado', p_bloqueado, 'titulo', v_row.titulo)
  );

  RETURN to_jsonb(v_row);
END;
$$;

REVOKE ALL ON FUNCTION public.definir_area_bloqueada(TEXT, BOOLEAN) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.definir_area_bloqueada(TEXT, BOOLEAN) TO authenticated;
