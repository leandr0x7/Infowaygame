"use client";

import { useEffect, useRef, useState } from "react";
import { Eye } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { Card } from "@/components/ui/Card";
import { FASE_LABEL, type Fase } from "@/lib/campeonato/chave";
import type { Campeonato } from "./tipos";

type Visao = {
  id: string;
  fase: Fase;
  grupo: string | null;
  status: "jogando" | "finalizado";
  a: string;
  b: string | null;
  vencedor: string | null;
  pontos_a: number;
  pontos_b: number;
  questoes: {
    ordem: number;
    enunciado: string;
    explicacao: string | null;
    alternativas: { id: string; texto: string; correta: boolean | null }[];
  }[];
  jogadores: {
    profile_id: string;
    entrada: string;
    nome: string;
    respostas: { ordem: number; correta: boolean; pontos: number; alternativa_id: string | null }[];
  }[];
};

/**
 * Assistir ao vivo: abas com os confrontos em andamento (e os que acabaram de
 * terminar). Mostra placar, em que pergunta cada jogador está e ✔/✖ de cada
 * resposta; a alternativa marcada e o gabarito só depois que o confronto acaba.
 */
export function AssistirConfronto({
  c,
  selecionado,
  onSelecionar,
}: {
  c: Campeonato;
  selecionado: string | null;
  onSelecionar: (id: string | null) => void;
}) {
  const supabase = useRef(createClient()).current;
  const [v, setV] = useState<Visao | null>(null);
  const nome = (id: string | null) => c.entradas.find((e) => e.id === id)?.nome ?? "—";

  const aoVivo = c.confrontos.filter((x) => x.status === "jogando" && x.b);
  const recentes = c.confrontos.filter((x) => x.rodada === c.rodada && x.status === "finalizado" && x.b);
  const abas = [...aoVivo, ...recentes];
  const atual = selecionado ?? aoVivo[0]?.id ?? null;

  useEffect(() => {
    if (!atual) {
      setV(null);
      return;
    }
    let vivo = true;
    const load = async () => {
      const { data } = await supabase.rpc("campeonato_assistir", { p_confronto: atual });
      if (vivo && data) setV(data as Visao);
    };
    void load();
    const t = setInterval(load, 2000);
    return () => {
      vivo = false;
      clearInterval(t);
    };
  }, [atual, supabase]);

  if (abas.length === 0 && !atual) return null;

  const fim = v?.status === "finalizado";
  const lado = (entrada: string | null) => (v?.jogadores ?? []).filter((j) => j.entrada === entrada);
  const soma = (entrada: string | null) => lado(entrada).reduce((s, j) => s + j.respostas.reduce((t, r) => t + r.pontos, 0), 0);
  const total = v?.questoes.length ?? 0;

  return (
    <Card className="space-y-3">
      <p className="flex items-center gap-1.5 text-sm font-bold">
        <Eye size={16} className="text-accent" /> Assistir ao vivo
      </p>

      {/* Abas: troca de confronto */}
      <div className="flex gap-1.5 overflow-x-auto pb-1">
        {abas.map((x) => (
          <button
            key={x.id}
            type="button"
            onClick={() => onSelecionar(x.id)}
            className={`shrink-0 rounded-full border px-3 py-1.5 text-[11px] font-bold ${
              x.id === atual ? "border-accent bg-accent text-slate-950" : "border-surface-border bg-surface-elevated"
            }`}
          >
            {x.status === "jogando" ? "● " : "✔ "}
            {nome(x.a)} × {nome(x.b)}
          </button>
        ))}
      </div>

      {!v ? (
        <p className="text-xs text-muted">Carregando confronto…</p>
      ) : (
        <>
          {/* Placar */}
          <div className="rounded-2xl bg-surface-elevated p-3 text-center">
            <p className="text-[10px] font-black uppercase tracking-wide text-muted">
              {FASE_LABEL[v.fase]}
              {v.grupo ? ` · Grupo ${v.grupo}` : ""} · {fim ? "finalizado" : "● ao vivo"}
            </p>
            <div className="mt-1 grid grid-cols-[1fr_auto_1fr] items-center gap-2">
              <p className={`truncate text-sm font-black ${fim && v.vencedor === v.a ? "text-emerald-300" : ""}`}>{nome(v.a)}</p>
              <p className="text-2xl font-black tabular-nums">
                {fim ? v.pontos_a : soma(v.a)} × {fim ? v.pontos_b : soma(v.b)}
              </p>
              <p className={`truncate text-sm font-black ${fim && v.vencedor === v.b ? "text-emerald-300" : ""}`}>{nome(v.b)}</p>
            </div>
            {fim && (
              <p className="mt-1 text-xs font-bold text-emerald-300">
                {v.vencedor ? `Confronto finalizado — ${nome(v.vencedor)} ${v.fase === "grupos" ? "venceu" : "passou"}!` : "Empate!"}
              </p>
            )}
          </div>

          {/* Jogadores: em que pergunta estão e ✔/✖ de cada resposta */}
          <div className="grid gap-2 sm:grid-cols-2">
            {[v.a, v.b].map((ent) => (
              <div key={ent ?? "x"} className="space-y-1.5">
                <p className="text-xs font-black">{nome(ent)}</p>
                {lado(ent).map((j) => {
                  const feitas = j.respostas.length;
                  return (
                    <div key={j.profile_id} className="rounded-xl bg-surface-elevated/70 px-2.5 py-1.5">
                      <div className="flex items-center gap-2 text-xs">
                        <span className="min-w-0 flex-1 truncate font-semibold">{j.nome}</span>
                        <span className="text-muted">
                          {feitas >= total ? "terminou" : `pergunta ${feitas + 1}/${total}`}
                        </span>
                        <span className="w-14 text-right font-black tabular-nums text-amber-300">
                          {j.respostas.reduce((t, r) => t + r.pontos, 0)} pts
                        </span>
                      </div>
                      <div className="mt-1 flex gap-1">
                        {Array.from({ length: total }, (_, k) => {
                          const r = j.respostas.find((x) => x.ordem === k + 1);
                          return (
                            <span
                              key={k}
                              title={r ? `+${r.pontos}` : undefined}
                              className={`flex h-5 min-w-5 items-center justify-center rounded-md px-1 text-[10px] font-black tabular-nums ${
                                !r
                                  ? k === feitas && !fim
                                    ? "animate-pulse bg-amber-400/40"
                                    : "bg-white/10"
                                  : r.correta
                                    ? "bg-emerald-500 text-white"
                                    : "bg-rose-500 text-white"
                              }`}
                            >
                              {r ? r.pontos : k + 1}
                            </span>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </div>
            ))}
          </div>

          {/* Perguntas do confronto */}
          <div className="space-y-2">
            <p className="text-[11px] font-black uppercase text-muted">
              Perguntas {fim ? "· gabarito" : "· gabarito no fim do confronto"}
            </p>
            {v.questoes.map((q) => {
              const agora = !fim && v.jogadores.some((j) => j.respostas.length + 1 === q.ordem);
              return (
                <div
                  key={q.ordem}
                  className={`rounded-xl border px-3 py-2 ${agora ? "border-amber-400/60 bg-amber-400/5" : "border-surface-border"}`}
                >
                  <p className="text-xs font-semibold">
                    <span className="mr-1 text-muted">P{q.ordem}</span>
                    {agora && <span className="mr-1 text-[10px] font-black text-amber-300">AGORA</span>}
                    {q.enunciado}
                  </p>
                  <ul className="mt-1 space-y-0.5">
                    {q.alternativas.map((a) => {
                      const quem = v.jogadores.filter((j) =>
                        j.respostas.some((r) => r.ordem === q.ordem && r.alternativa_id === a.id)
                      );
                      return (
                        <li key={a.id} className={`text-[11px] ${a.correta ? "font-bold text-emerald-300" : "text-muted"}`}>
                          {a.correta ? "✔ " : "• "}
                          {a.texto}
                          {quem.length > 0 && <span className="ml-1 text-sky-300">← {quem.map((j) => j.nome).join(", ")}</span>}
                        </li>
                      );
                    })}
                  </ul>
                  {fim && q.explicacao && <p className="mt-1 text-[11px] text-muted">{q.explicacao}</p>}
                </div>
              );
            })}
          </div>
        </>
      )}
    </Card>
  );
}
