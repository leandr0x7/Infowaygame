"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { createClient } from "@/lib/supabase/client";

export type ImpostorStatus = "lobby" | "falas" | "chat" | "votacao" | "fim";

export interface ImpostorTema {
  slug: string;
  nome: string;
  emoji: string;
  total: number;
}

export interface ImpostorPalavra {
  palavra: string;
  categoria: string;
}

export interface ImpostorMembro {
  profile_id: string;
  nome: string;
  avatar_url: string | null;
  votou: boolean;
  na_partida: boolean;
}

export interface ImpostorMensagem {
  id: number;
  profile_id: string | null;
  nome: string;
  texto: string;
  tipo: "fala" | "chat";
  rodada: number;
  criado_em: string;
}

export interface ImpostorSala {
  sala_id: string;
  codigo: string;
  nome: string | null;
  host_id: string;
  publica: boolean;
  fechada: boolean;
  tema: string;
  tema_nome: string;
  tema_emoji: string;
  dois_impostores: boolean;
  dica_impostor: boolean;
  falas_por_turno: boolean;
  rodadas_total: number;
  status: ImpostorStatus;
  partida: number;
  rodada: number;
  turno_idx: number;
  ordem: string[];
  falante_id: string | null;
  fase_inicio: string | null;
  agora: string;
  dur: { fala: number; chat: number; voto: number };
  membros: ImpostorMembro[];
  mensagens: ImpostorMensagem[];
  eu: {
    profile_id: string;
    funcao: "impostor" | "tripulante" | "espectador" | null;
    palavra: string | null;
    dica: string | null;
    voto: string | null;
  };
  resultado: {
    vencedor: "tripulacao" | "impostor";
    motivo: "descoberto" | "errou" | "empate" | "palavra" | "saiu";
    palavra: string;
    categoria: string;
    impostores: string[];
    eliminado_id: string | null;
    votos: { profile_id: string; alvo: string }[];
  } | null;
  /** Diferença relógio servidor − cliente (ms), calculada ao receber. */
  offsetMs: number;
}

export interface ImpostorSalaAberta {
  codigo: string;
  nome: string | null;
  tema_nome: string;
  tema_emoji: string;
  host_nome: string | null;
  jogadores: number;
  em_jogo: boolean;
}

export const IMPOSTOR_MAX_JOGADORES = 15;

function comOffset(raw: unknown): ImpostorSala | null {
  if (!raw) return null;
  const s = raw as Omit<ImpostorSala, "offsetMs">;
  return { ...s, offsetMs: Date.parse(s.agora) - Date.now() };
}

/** Segundos restantes da fase atual (null se não há cronômetro). */
export function segundosRestantes(sala: ImpostorSala, agoraCliente = Date.now()): number | null {
  if (!sala.fase_inicio) return null;
  const dur =
    sala.status === "falas" ? sala.dur.fala : sala.status === "chat" ? sala.dur.chat : sala.status === "votacao" ? sala.dur.voto : null;
  if (dur == null) return null;
  const passou = (agoraCliente + sala.offsetMs - Date.parse(sala.fase_inicio)) / 1000;
  return Math.max(0, Math.ceil(dur - passou));
}

export async function listarTemasImpostor(): Promise<ImpostorTema[]> {
  const { data, error } = await createClient().rpc("impostor_listar_temas");
  if (error) throw new Error(error.message);
  return (data as ImpostorTema[]) ?? [];
}

export async function palavrasDoTema(tema: string): Promise<ImpostorPalavra[]> {
  const { data, error } = await createClient().rpc("impostor_palavras_tema", { p_tema: tema });
  if (error) throw new Error(error.message);
  return (data as ImpostorPalavra[]) ?? [];
}

export async function listarSalasAbertas(): Promise<ImpostorSalaAberta[]> {
  const { data, error } = await createClient().rpc("impostor_listar_salas");
  if (error) throw new Error(error.message);
  return (data as ImpostorSalaAberta[]) ?? [];
}

/** Sala online do Impostor: RPCs + realtime (postgres_changes) + poll de segurança. */
export function useImpostorSala() {
  const supabase = useMemo(() => createClient(), []);
  const [sala, setSala] = useState<ImpostorSala | null>(null);
  const [carregando, setCarregando] = useState(true);
  const [ocupado, setOcupado] = useState(false);
  const [erro, setErro] = useState("");
  const salaId = sala?.sala_id ?? null;
  const debounce = useRef<ReturnType<typeof setTimeout> | null>(null);

  const refresh = useCallback(async () => {
    if (!salaId) return;
    const { data, error } = await supabase.rpc("impostor_obter", { p_sala_id: salaId });
    if (error) return;
    setSala(comOffset(data)); // null = saiu/sala apagada
  }, [supabase, salaId]);

  // reconecta na sala atual ao abrir a página
  useEffect(() => {
    let vivo = true;
    void supabase.rpc("impostor_minha_sala").then(({ data }) => {
      if (!vivo) return;
      if (data) setSala(comOffset(data));
      setCarregando(false);
    });
    return () => {
      vivo = false;
    };
  }, [supabase]);

  useEffect(() => {
    if (!salaId) return;
    const agendar = () => {
      if (debounce.current) clearTimeout(debounce.current);
      debounce.current = setTimeout(() => void refresh(), 120);
    };
    const filtroSala = { schema: "public", filter: `sala_id=eq.${salaId}` } as const;
    const channel = supabase
      .channel(`impostor:${salaId}`)
      .on("postgres_changes", { event: "*", schema: "public", table: "impostor_salas", filter: `id=eq.${salaId}` }, agendar)
      .on("postgres_changes", { event: "*", table: "impostor_membros", ...filtroSala }, agendar)
      .on("postgres_changes", { event: "INSERT", table: "impostor_mensagens", ...filtroSala }, agendar)
      .subscribe();
    // ponytail: poll de 5s cobre falha do realtime; tirar se pesar no banco.
    const poll = setInterval(() => void refresh(), 5000);
    return () => {
      clearInterval(poll);
      if (debounce.current) clearTimeout(debounce.current);
      void supabase.removeChannel(channel);
    };
  }, [supabase, salaId, refresh]);

  const chamar = useCallback(
    async (fn: string, args: Record<string, unknown> = {}, silencioso = false) => {
      if (!silencioso) {
        setOcupado(true);
        setErro("");
      }
      const { data, error } = await supabase.rpc(fn, args);
      if (!silencioso) setOcupado(false);
      if (error) {
        if (!silencioso) setErro(error.message);
        return false;
      }
      if (data) setSala(comOffset(data));
      return true;
    },
    [supabase]
  );

  const id = { p_sala_id: salaId };
  return {
    sala,
    carregando,
    ocupado,
    erro,
    limparErro: () => setErro(""),
    criar: (nome: string, nomeSala: string, publica: boolean, tema: string) =>
      chamar("impostor_criar_sala", { p_nome: nome, p_nome_sala: nomeSala, p_publica: publica, p_tema: tema }),
    entrar: (codigo: string, nome: string) => chamar("impostor_entrar_sala", { p_codigo: codigo, p_nome: nome }),
    configurar: (c: { tema: string; dois: boolean; dica: boolean; falas: boolean; fechada: boolean; rodadas: number }) =>
      chamar("impostor_configurar", {
        ...id,
        p_tema: c.tema,
        p_dois_impostores: c.dois,
        p_dica_impostor: c.dica,
        p_falas_por_turno: c.falas,
        p_fechada: c.fechada,
        p_rodadas: c.rodadas,
      }),
    iniciar: () => chamar("impostor_iniciar", id),
    enviar: (texto: string) => chamar("impostor_enviar", { ...id, p_texto: texto }),
    pular: () => chamar("impostor_pular", id),
    tick: () => chamar("impostor_tick", id, true),
    votar: (alvo: string) => chamar("impostor_votar", { ...id, p_alvo: alvo }),
    voltarLobby: () => chamar("impostor_voltar_lobby", id),
    sair: async () => {
      if (!salaId) return;
      setOcupado(true);
      await supabase.rpc("impostor_sair", id);
      setOcupado(false);
      setSala(null);
    },
  };
}
