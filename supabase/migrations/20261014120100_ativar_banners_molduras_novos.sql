-- Liga os 20 banners e 20 molduras novos (aplicar junto com o deploy do front que os desenha).
UPDATE public.loja_itens SET ativo = true
WHERE slug IN ('banner_cachoeira','banner_vulcao','banner_praia_lua','banner_pico_nevado','banner_deserto','banner_cidade_chuva',
  'banner_vagalumes','banner_baleia','banner_eclipse','banner_baloes','banner_panda','banner_bolhas','banner_doceria',
  'banner_patinadora','banner_lanternas','banner_foguete','banner_basquete','banner_robo','banner_pirata','banner_trem')
  OR slug IN ('moldura_forma_lua','moldura_forma_bolhas','moldura_forma_neve','moldura_forma_trevo','moldura_forma_relampago',
  'moldura_forma_orbita','moldura_forma_escamas','moldura_forma_cometa','moldura_forma_notas','moldura_forma_pixel',
  'moldura_forma_escudo','moldura_forma_ondas','moldura_forma_abobora','moldura_forma_portal','moldura_forma_joias',
  'moldura_forma_sakura','moldura_forma_teia','moldura_forma_galaxia','moldura_forma_fenix','moldura_forma_arco_iris')
  OR slug LIKE 'banner\_img\_%';
