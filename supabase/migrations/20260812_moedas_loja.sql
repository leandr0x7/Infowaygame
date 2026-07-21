-- Moedas + coletar conquistas + loja (cosméticos + restaurar ofensiva)

-- ── Colunas ──────────────────────────────────────────────────────────────────

ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS moedas INT NOT NULL DEFAULT 0
    CHECK (moedas >= 0);

ALTER TABLE public.badges
  ADD COLUMN IF NOT EXISTS recompensa_moedas INT NOT NULL DEFAULT 10
    CHECK (recompensa_moedas >= 0);

ALTER TABLE public.badges_usuario
  ADD COLUMN IF NOT EXISTS moedas_coletadas BOOLEAN NOT NULL DEFAULT false;

ALTER TABLE public.streaks
  ADD COLUMN IF NOT EXISTS ofensiva_perdida_dias INT NOT NULL DEFAULT 0
    CHECK (ofensiva_perdida_dias >= 0);

-- ── Loja ─────────────────────────────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS public.loja_itens (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT NOT NULL UNIQUE,
  nome TEXT NOT NULL,
  descricao TEXT NOT NULL DEFAULT '',
  tipo TEXT NOT NULL CHECK (tipo IN ('consumivel', 'tag', 'moldura')),
  preco_moedas INT NOT NULL CHECK (preco_moedas >= 0),
  payload JSONB NOT NULL DEFAULT '{}'::jsonb,
  ativo BOOLEAN NOT NULL DEFAULT true,
  ordem INT NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.loja_compras (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  profile_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  item_id UUID NOT NULL REFERENCES public.loja_itens(id) ON DELETE CASCADE,
  comprado_em TIMESTAMPTZ NOT NULL DEFAULT now(),
  consumido_em TIMESTAMPTZ,
  UNIQUE (profile_id, item_id)
);

CREATE INDEX IF NOT EXISTS idx_loja_compras_profile ON public.loja_compras (profile_id);
CREATE INDEX IF NOT EXISTS idx_loja_itens_tipo ON public.loja_itens (tipo) WHERE ativo;

ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS tag_equipada_id UUID REFERENCES public.loja_itens(id) ON DELETE SET NULL;

ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS moldura_equipada_id UUID REFERENCES public.loja_itens(id) ON DELETE SET NULL;

ALTER TABLE public.loja_itens ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.loja_compras ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS loja_itens_select ON public.loja_itens;
CREATE POLICY loja_itens_select ON public.loja_itens FOR SELECT USING (ativo = true);

DROP POLICY IF EXISTS loja_compras_select_own ON public.loja_compras;
CREATE POLICY loja_compras_select_own ON public.loja_compras
  FOR SELECT USING (auth.uid() = profile_id);

-- ── Seed recompensas por dificuldade do critério ─────────────────────────────

UPDATE public.badges SET recompensa_moedas = CASE
  WHEN coalesce((criterio->>'valor')::int, 0) <= 1 THEN 8
  WHEN coalesce((criterio->>'valor')::int, 0) <= 5 THEN 12
  WHEN coalesce((criterio->>'valor')::int, 0) <= 15 THEN 20
  WHEN coalesce((criterio->>'valor')::int, 0) <= 50 THEN 35
  WHEN coalesce((criterio->>'valor')::int, 0) <= 100 THEN 50
  ELSE 80
END
WHERE recompensa_moedas = 10;

UPDATE public.badges SET recompensa_moedas = GREATEST(recompensa_moedas, 25)
WHERE coalesce(criterio->>'tipo', '') IN ('arena_top3', 'arena_posicao', 'trilhas');

UPDATE public.badges SET recompensa_moedas = GREATEST(recompensa_moedas, 40)
WHERE coalesce(criterio->>'tipo', '') = 'streak_dias'
  AND coalesce((criterio->>'valor')::int, 0) >= 30;

-- Badges já desbloqueadas ficam pendentes de coletar (jogador resgata na UI)
-- (não marcar moedas_coletadas = true automaticamente)

-- ── Seed loja ────────────────────────────────────────────────────────────────

INSERT INTO public.loja_itens (slug, nome, descricao, tipo, preco_moedas, payload, ordem)
VALUES
  (
    'restaurar_ofensiva',
    'Recuperar ofensiva',
    'Restaura a sequência de dias que você perdeu ao falhar um dia.',
    'consumivel',
    100,
    '{"efeito":"restaurar_ofensiva"}'::jsonb,
    1
  ),
  (
    'tag_lenda',
    'Tag Lenda',
    'Exibe “Lenda” sob o seu nome no perfil.',
    'tag',
    60,
    '{"texto":"Lenda","tone":"gold"}'::jsonb,
    10
  ),
  (
    'tag_focado',
    'Tag Focado',
    'Exibe “Focado” sob o seu nome no perfil.',
    'tag',
    40,
    '{"texto":"Focado","tone":"green"}'::jsonb,
    11
  ),
  (
    'tag_arena',
    'Tag Arena',
    'Exibe “Arena” sob o seu nome no perfil.',
    'tag',
    50,
    '{"texto":"Arena","tone":"rose"}'::jsonb,
    12
  ),
  (
    'tag_streak',
    'Tag Ofensiva',
    'Exibe “Em chamas” sob o seu nome no perfil.',
    'tag',
    45,
    '{"texto":"Em chamas","tone":"orange"}'::jsonb,
    13
  ),
  (
    'moldura_verde',
    'Moldura Verde',
    'Anel verde ao redor do avatar.',
    'moldura',
    55,
    '{"cssClass":"ring-4 ring-[#58cc02] ring-offset-2 ring-offset-background"}'::jsonb,
    20
  ),
  (
    'moldura_laranja',
    'Moldura Laranja',
    'Anel laranja ao redor do avatar.',
    'moldura',
    55,
    '{"cssClass":"ring-4 ring-orange-400 ring-offset-2 ring-offset-background"}'::jsonb,
    21
  ),
  (
    'moldura_ouro',
    'Moldura Ouro',
    'Anel dourado ao redor do avatar.',
    'moldura',
    90,
    '{"cssClass":"ring-4 ring-yellow-400 ring-offset-2 ring-offset-background shadow-[0_0_12px_rgba(250,204,21,0.45)]"}'::jsonb,
    22
  ),
  (
    'moldura_sky',
    'Moldura Céu',
    'Anel azul ao redor do avatar.',
    'moldura',
    55,
    '{"cssClass":"ring-4 ring-sky-400 ring-offset-2 ring-offset-background"}'::jsonb,
    23
  )
ON CONFLICT (slug) DO UPDATE SET
  nome = EXCLUDED.nome,
  descricao = EXCLUDED.descricao,
  preco_moedas = EXCLUDED.preco_moedas,
  payload = EXCLUDED.payload,
  ativo = true,
  ordem = EXCLUDED.ordem;
