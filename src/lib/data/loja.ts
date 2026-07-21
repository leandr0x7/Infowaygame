import type { SupabaseClient } from "@supabase/supabase-js";
import type { LojaPayload } from "@/types/database";

export async function fetchLoja(supabase: SupabaseClient): Promise<LojaPayload> {
  const { data, error } = await supabase.rpc("obter_loja");
  if (error) throw error;
  return data as LojaPayload;
}

export async function comprarItemLoja(
  supabase: SupabaseClient,
  itemId: string
) {
  const { data, error } = await supabase.rpc("comprar_item_loja", {
    p_item_id: itemId,
  });
  if (error) throw error;
  return data as {
    ok: boolean;
    tipo: string;
    item_id?: string;
    moedas: number;
    dias_restaurados?: number;
    efeito?: string;
  };
}

export async function equiparItemLoja(
  supabase: SupabaseClient,
  itemId: string
) {
  const { data, error } = await supabase.rpc("equipar_item_loja", {
    p_item_id: itemId,
  });
  if (error) throw error;
  return data as { ok: boolean; tipo: string; item_id: string };
}

export async function desequiparItemLoja(
  supabase: SupabaseClient,
  tipo: "tag" | "moldura"
) {
  const { data, error } = await supabase.rpc("desequipar_item_loja", {
    p_tipo: tipo,
  });
  if (error) throw error;
  return data as { ok: boolean; tipo: string };
}
