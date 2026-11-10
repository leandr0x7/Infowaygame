-- Impostor: temas Objetos e Famosos (100 palavras cada) e Comidas completado para 100+.
INSERT INTO public.impostor_temas (slug, nome, emoji, ordem) VALUES
  ('objetos', 'Objetos', '🧸', 2),
  ('famosos', 'Famosos', '🌟', 4)
ON CONFLICT (slug) DO UPDATE SET nome = EXCLUDED.nome, emoji = EXCLUDED.emoji, ordem = EXCLUDED.ordem;

UPDATE public.impostor_temas t SET ordem = v.ordem
FROM (VALUES ('classico', 1), ('objetos', 2), ('comidas', 3), ('famosos', 4), ('futebol', 5), ('saude', 6),
  ('tecnologia', 7), ('informatica', 8), ('animais', 9), ('profissoes', 10), ('lugares', 11), ('escola', 12),
  ('festa_junina', 13)) AS v(slug, ordem)
WHERE t.slug = v.slug;

INSERT INTO public.impostor_palavras (tema, categoria, palavra)
SELECT v.tema, v.cat, trim(p)
FROM (VALUES
  ('objetos','Objeto da casa','Cadeira,Mesa,Sofá,Cama,Travesseiro,Cobertor,Espelho,Relógio de parede,Vassoura,Rodo,Balde,Ventilador,Abajur,Cortina,Tapete,Guarda-roupa,Gaveta,Cabide,Vaso de planta,Porta-retrato'),
  ('objetos','Objeto da cozinha','Panela,Frigideira,Garfo,Faca,Colher,Prato,Copo,Xícara,Chaleira,Liquidificador,Geladeira,Fogão,Micro-ondas,Abridor de lata,Peneira,Tábua de carne,Ralador,Garrafa térmica,Pote,Concha'),
  ('objetos','Material de escola','Caneta,Lápis,Borracha,Régua,Tesoura,Cola,Grampeador,Clipe,Caderno,Agenda,Calculadora,Mochila,Estojo,Apontador,Fita adesiva'),
  ('objetos','Objeto pessoal','Óculos,Relógio,Carteira,Chave,Guarda-chuva,Boné,Mala,Pente,Escova de cabelo,Perfume,Anel,Colar,Brinco,Cinto,Bolsa'),
  ('objetos','Eletrônico','Celular,Controle remoto,Fone de ouvido,Carregador,Televisão,Notebook,Mouse,Teclado,Câmera,Lanterna,Pilha,Caixa de som,Videogame,Impressora,Tomada'),
  ('objetos','Objeto do banheiro','Escova de dentes,Pasta de dente,Sabonete,Toalha,Xampu,Secador de cabelo,Papel higiênico,Esponja'),
  ('objetos','Ferramenta','Martelo,Chave de fenda,Alicate,Serrote,Furadeira,Trena,Prego'),

  ('comidas','Prato','Yakisoba,Nhoque,Polenta,Cuscuz,Virado à paulista,Bobó de camarão,Vatapá,Tutu de feijão,Pão francês,Misto-quente,Batata frita,Torta salgada,Quiche,Taco,Burrito,Kibe,Empada'),
  ('comidas','Doce','Bolo de chocolate,Cheesecake,Petit gâteau,Rapadura,Bananada,Torta holandesa,Merengue,Pé de moça'),
  ('comidas','Fruta','Abacate,Pera,Pêssego,Ameixa,Cereja,Coco,Laranja,Limão,Graviola,Cupuaçu'),

  ('famosos','Jogador de futebol','Pelé,Neymar,Ronaldo Fenômeno,Ronaldinho Gaúcho,Messi,Cristiano Ronaldo,Vini Jr.,Kaká,Romário,Marta,Mbappé,Zico,Rivaldo,Endrick,Haaland'),
  ('famosos','Cantor ou cantora','Anitta,Ivete Sangalo,Roberto Carlos,Michael Jackson,Beyoncé,Taylor Swift,Shakira,Ludmilla,Gusttavo Lima,Marília Mendonça,Luan Santana,Caetano Veloso,Gilberto Gil,Elvis Presley,Madonna,Rihanna,Justin Bieber,Bruno Mars,Pabllo Vittar,Zeca Pagodinho,Alok,Wesley Safadão,Ed Sheeran,Lady Gaga,Xand Avião'),
  ('famosos','Apresentador de TV','Xuxa,Faustão,Silvio Santos,Luciano Huck,Ana Maria Braga,Fátima Bernardes,Rodrigo Faro,Ratinho,Tiago Leifert,Angélica'),
  ('famosos','Ator ou atriz','Lázaro Ramos,Taís Araújo,Fernanda Montenegro,Wagner Moura,Rodrigo Santoro,Tony Ramos,Leonardo DiCaprio,Tom Cruise,Will Smith,The Rock,Angelina Jolie,Jim Carrey,Johnny Depp,Zendaya,Selton Mello'),
  ('famosos','Personagem histórico','Albert Einstein,Santos Dumont,Tiradentes,Dom Pedro I,Princesa Isabel,Leonardo da Vinci,Isaac Newton,Napoleão,Cleópatra,Martin Luther King,Nelson Mandela,Mahatma Gandhi,Zumbi dos Palmares,Charles Chaplin,Marie Curie'),
  ('famosos','Atleta','Ayrton Senna,Usain Bolt,Michael Jordan,Rebeca Andrade,Rayssa Leal,Gabriel Medina,Serena Williams,Guga,Popó,Anderson Silva'),
  ('famosos','Empresário da tecnologia','Elon Musk,Bill Gates,Steve Jobs,Mark Zuckerberg'),
  ('famosos','Influenciador','Whindersson Nunes,Felipe Neto,Casimiro,Virginia Fonseca,Luccas Neto,MrBeast')
) AS v(tema, cat, lista),
LATERAL unnest(string_to_array(v.lista, ',')) AS p
ON CONFLICT (tema, palavra) DO NOTHING;
