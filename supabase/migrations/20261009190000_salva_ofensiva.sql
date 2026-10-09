-- Salva-ofensiva: compra e guarda na mochila (até 5); usa quando perder a ofensiva.
-- Ao entrar no app, quem perdeu a ofensiva recebe a sugestão de recuperar (status_ofensiva_perdida).

UPDATE public.loja_itens SET
  nome = 'Salva-ofensiva',
  descricao = 'Guarde na mochila (até 5). Se perder a ofensiva, use para recuperar todos os dias antes de estudar de novo.',
  preco_moedas = 200,
  raridade = 'raro'
WHERE slug = 'restaurar_ofensiva';

CREATE OR REPLACE FUNCTION public.comprar_item_loja(p_item_id uuid)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
  v_uid UUID := auth.uid(); v_item loja_itens%ROWTYPE; v_moedas INT; v_efeito TEXT; v_ja BOOLEAN; v_qtd INT;
BEGIN
  IF v_uid IS NULL THEN RAISE EXCEPTION 'Não autenticado'; END IF;
  SELECT * INTO v_item FROM loja_itens WHERE id = p_item_id AND ativo = true FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'Item não encontrado'; END IF;
  SELECT moedas INTO v_moedas FROM profiles WHERE id = v_uid FOR UPDATE;
  IF coalesce(v_moedas, 0) < v_item.preco_moedas THEN RAISE EXCEPTION 'Moedas insuficientes'; END IF;
  IF NOT public.loja_requisito_ok(v_uid, v_item.requisito) THEN
    RAISE EXCEPTION 'Você ainda não cumpre o requisito deste item';
  END IF;
  v_efeito := coalesce(v_item.payload->>'efeito', '');

  -- Cosméticos: compra única
  IF v_item.tipo IN ('tag', 'moldura', 'medalha', 'efeito_nome', 'banner') THEN
    SELECT EXISTS (SELECT 1 FROM loja_compras WHERE profile_id = v_uid AND item_id = p_item_id) INTO v_ja;
    IF v_ja THEN RAISE EXCEPTION 'Você já possui este item'; END IF;
    UPDATE profiles SET moedas = moedas - v_item.preco_moedas WHERE id = v_uid;
    INSERT INTO loja_compras (profile_id, item_id) VALUES (v_uid, p_item_id);
    RETURN jsonb_build_object('ok', true, 'tipo', v_item.tipo, 'item_id', p_item_id,
      'moedas', (SELECT moedas FROM profiles WHERE id = v_uid));
  END IF;

  -- Boosts, baús e salva-ofensiva: vão para a mochila (empilham)
  IF v_item.tipo IN ('boost', 'bau') OR v_efeito = 'restaurar_ofensiva' THEN
    IF v_efeito = 'restaurar_ofensiva' AND coalesce((SELECT quantidade FROM loja_inventario
        WHERE profile_id = v_uid AND item_id = p_item_id), 0) >= 5 THEN
      RAISE EXCEPTION 'Você já tem 5 salva-ofensivas guardados (o máximo)';
    END IF;
    UPDATE profiles SET moedas = moedas - v_item.preco_moedas WHERE id = v_uid;
    INSERT INTO loja_inventario (profile_id, item_id, quantidade) VALUES (v_uid, p_item_id, 1)
    ON CONFLICT (profile_id, item_id) DO UPDATE SET quantidade = loja_inventario.quantidade + 1
    RETURNING quantidade INTO v_qtd;
    RETURN jsonb_build_object('ok', true, 'tipo', v_item.tipo, 'item_id', p_item_id, 'quantidade', v_qtd,
      'moedas', (SELECT moedas FROM profiles WHERE id = v_uid));
  END IF;

  RAISE EXCEPTION 'Item não suportado';
END;
$$;

-- Usa 1 salva-ofensiva da mochila e devolve os dias perdidos
CREATE OR REPLACE FUNCTION public.usar_salva_ofensiva()
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE v_uid UUID := auth.uid(); v_item UUID; v_perdida INT;
BEGIN
  IF v_uid IS NULL THEN RAISE EXCEPTION 'Não autenticado'; END IF;
  PERFORM public.sincronizar_ofensiva();
  SELECT coalesce(ofensiva_perdida_dias, 0) INTO v_perdida FROM streaks WHERE profile_id = v_uid FOR UPDATE;
  IF coalesce(v_perdida, 0) <= 0 THEN RAISE EXCEPTION 'Você não tem ofensiva perdida para recuperar'; END IF;
  SELECT id INTO v_item FROM loja_itens WHERE slug = 'restaurar_ofensiva';
  UPDATE loja_inventario SET quantidade = quantidade - 1
  WHERE profile_id = v_uid AND item_id = v_item AND quantidade > 0;
  IF NOT FOUND THEN RAISE EXCEPTION 'Você não tem salva-ofensiva guardado'; END IF;
  -- volta como se tivesse estudado ontem: estudando hoje, a ofensiva continua subindo
  UPDATE streaks SET
    dias_consecutivos = v_perdida, ultimo_dia_ativo = app_hoje() - 1, ultimo_gap_dias = 0,
    ofensiva_perdida_dias = 0, recorde_dias = GREATEST(coalesce(recorde_dias, 0), v_perdida), updated_at = now()
  WHERE profile_id = v_uid;
  RETURN jsonb_build_object('ok', true, 'dias_restaurados', v_perdida,
    'restantes', (SELECT quantidade FROM loja_inventario WHERE profile_id = v_uid AND item_id = v_item));
END;
$$;

-- Para o aviso ao entrar: dias perdidos, quantos salva-ofensivas tem, preço e saldo
CREATE OR REPLACE FUNCTION public.status_ofensiva_perdida()
RETURNS jsonb LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT jsonb_build_object(
    'perdida_dias', coalesce((SELECT ofensiva_perdida_dias FROM streaks WHERE profile_id = auth.uid()), 0),
    'salvas', coalesce((SELECT n.quantidade FROM loja_inventario n JOIN loja_itens i ON i.id = n.item_id
                        WHERE n.profile_id = auth.uid() AND i.slug = 'restaurar_ofensiva'), 0),
    'item_id', (SELECT id FROM loja_itens WHERE slug = 'restaurar_ofensiva'),
    'preco', (SELECT preco_moedas FROM loja_itens WHERE slug = 'restaurar_ofensiva'),
    'moedas', coalesce((SELECT moedas FROM profiles WHERE id = auth.uid()), 0))
  WHERE auth.uid() IS NOT NULL
$$;

REVOKE ALL ON FUNCTION public.usar_salva_ofensiva(), public.status_ofensiva_perdida() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.usar_salva_ofensiva(), public.status_ofensiva_perdida() TO authenticated;
