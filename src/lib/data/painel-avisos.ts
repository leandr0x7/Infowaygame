import type { SupabaseClient } from "@supabase/supabase-js";

export type PainelAvisoPublico = "todos" | "alunos" | "professores";

export type PainelAviso = {
  id: string;
  titulo: string;
  mensagem: string;
  publico: PainelAvisoPublico;
  href: string | null;
  enviados: number;
  created_at: string;
  autor: string | null;
};

export async function painelContarDestinatariosAviso(
  supabase: SupabaseClient,
  publico: PainelAvisoPublico
) {
  const { data, error } = await supabase.rpc(
    "painel_contar_destinatarios_aviso",
    { p_publico: publico }
  );
  if (error) throw error;
  return typeof data === "number" ? data : 0;
}

export async function painelListarAvisos(supabase: SupabaseClient) {
  const { data, error } = await supabase.rpc("painel_listar_avisos");
  if (error) throw error;
  return (data as PainelAviso[]) ?? [];
}

export async function painelEnviarAviso(
  supabase: SupabaseClient,
  opts: {
    titulo: string;
    mensagem: string;
    publico: PainelAvisoPublico;
    href?: string;
  }
) {
  const { data, error } = await supabase.rpc("painel_enviar_aviso", {
    p_titulo: opts.titulo,
    p_mensagem: opts.mensagem,
    p_publico: opts.publico,
    p_href: opts.href?.trim() || null,
  });
  if (error) throw error;
  return data as {
    aviso_id: string;
    enviados: number;
    publico: PainelAvisoPublico;
  };
}
