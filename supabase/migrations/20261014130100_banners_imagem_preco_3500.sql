-- Banners de imagem (pasta enviada pelo professor) custam 3.500 moedas.
UPDATE public.loja_itens SET preco_moedas = 3500 WHERE slug LIKE 'banner\_img\_%';
