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
  tipo: "tag" | "moldura" | "medalha" | "efeito_nome" | "banner"
) {
  const { data, error } = await supabase.rpc("desequipar_item_loja", {
    p_tipo: tipo,
  });
  if (error) throw error;
  return data as { ok: boolean; tipo: string };
}

export async function usarBoostLoja(supabase: SupabaseClient, itemId: string) {
  const { data, error } = await supabase.rpc("usar_boost_loja", { p_item_id: itemId });
  if (error) throw error;
  return data as { ok: boolean; efeito: string };
}

/** Usa 1 salva-ofensiva guardado e devolve os dias perdidos. */
export async function usarSalvaOfensiva(supabase: SupabaseClient) {
  const { data, error } = await supabase.rpc("usar_salva_ofensiva");
  if (error) throw error;
  return data as { ok: boolean; dias_restaurados: number; dias_total?: number; restantes: number };
}

export type StatusOfensivaPerdida = {
  perdida_dias: number;
  salvas: number;
  item_id: string | null;
  preco: number;
  moedas: number;
};

export async function statusOfensivaPerdida(supabase: SupabaseClient) {
  const { data, error } = await supabase.rpc("status_ofensiva_perdida");
  if (error) throw error;
  return (data ?? null) as StatusOfensivaPerdida | null;
}

export type PremioBau = {
  tipo: "nada" | "moedas" | "item" | "boost";
  rotulo: string;
  icone?: string;
  valor?: number;
  raridade?: string;
  item_tipo?: string;
  payload?: Record<string, unknown>;
  devolveu?: boolean;
};

export async function abrirBauLoja(supabase: SupabaseClient, itemId: string) {
  const { data, error } = await supabase.rpc("abrir_bau", { p_item_id: itemId });
  if (error) throw error;
  return data as { ok: boolean; premio: PremioBau; tira: PremioBau[]; indice: number; moedas: number };
}
