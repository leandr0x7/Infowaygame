-- Atividades com computador: trava separada do Word Online (painel).

INSERT INTO public.areas_app (chave, titulo, descricao, bloqueado, ordem)
VALUES (
  'computador_atividades',
  'Atividades com computador',
  'Práticas guiadas (Windows, teclado, Word simulador). Word Online continua em Computador Online.',
  true,
  2
)
ON CONFLICT (chave) DO UPDATE
SET
  titulo = EXCLUDED.titulo,
  descricao = EXCLUDED.descricao,
  bloqueado = true,
  ordem = EXCLUDED.ordem,
  atualizado_em = now();

UPDATE public.areas_app
SET
  titulo = 'Computador Online / Word Online',
  descricao = 'Hub do Computador Online e Word Online (documentos livres). Não inclui as Atividades com computador.',
  ordem = 3,
  atualizado_em = now()
WHERE chave = 'computador_online';

UPDATE public.areas_app
SET ordem = 4, atualizado_em = now()
WHERE chave = 'snowboard';

COMMENT ON TABLE public.areas_app IS
  'Trava global de áreas (Loja, Atividades com computador, Computador/Word Online, Snowboard). Não mistura com atividades escolares nem Arena.';
