-- Banner de imagem (arquivo em public/banners) enviado pelo professor.
INSERT INTO public.loja_itens (slug, nome, descricao, tipo, preco_moedas, payload, ordem, raridade, requisito) VALUES
('banner_aranha_bang','Aranha BANG!','Banner em estilo quadrinho do herói aracnídeo.','banner',1200,'{"estilo":"img:/banners/homem-aranha-bang.webp","animado":false,"categoria":"masculino"}',114,'lendario',NULL)
ON CONFLICT (slug) DO UPDATE SET nome = EXCLUDED.nome, descricao = EXCLUDED.descricao, preco_moedas = EXCLUDED.preco_moedas,
  payload = EXCLUDED.payload, ordem = EXCLUDED.ordem, raridade = EXCLUDED.raridade;
