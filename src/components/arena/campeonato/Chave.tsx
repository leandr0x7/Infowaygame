"use client";

import { Card } from "@/components/ui/Card";
import {
  FASE_LABEL,
  ORDEM_FASES,
  dividirGrupos,
  faseDoTamanho,
  fasesFuturas,
  letraGrupo,
  potenciaDe2,
  tabelaGrupo,
  MIN_EQUIPES_GRUPOS,
  type Fase,
} from "@/lib/campeonato/chave";
import type { Campeonato, ConfrontoC } from "./tipos";

/** Card de um confronto: placar, ao vivo / finalizado / folga. */
function CardConfronto({
  c,
  nome,
  minha,
  onAbrir,
}: {
  c: ConfrontoC | null;
  nome: (id: string | null) => string;
  minha?: string | null;
  onAbrir?: (id: string) => void;
}) {
  if (!c) {
    return (
      <div className="rounded-xl border border-dashed border-surface-border px-2.5 py-2 text-center text-[11px] text-muted">
        A definir
      </div>
    );
  }
  const linha = (id: string | null, pts: number, feitas: number) => {
    const venceu = c.status === "finalizado" && c.vencedor === id && !!id;
    return (
      <div className={`flex items-center gap-1.5 text-xs ${venceu ? "font-black text-emerald-300" : ""} ${id && id === minha ? "underline" : ""}`}>
        <span className="min-w-0 flex-1 truncate">{id ? nome(id) : "—"}</span>
        {c.b && (
          <span className="tabular-nums">
            {c.status === "finalizado" ? pts : `${feitas}✎`}
          </span>
        )}
        {venceu && <span>✔</span>}
      </div>
    );
  };
  const clicavel = !!onAbrir && !!c.b;
  return (
    <div
      role={clicavel ? "button" : undefined}
      tabIndex={clicavel ? 0 : undefined}
      onClick={clicavel ? () => onAbrir!(c.id) : undefined}
      onKeyDown={clicavel ? (e) => e.key === "Enter" && onAbrir!(c.id) : undefined}
      className={`space-y-0.5 rounded-xl border px-2.5 py-1.5 ${clicavel ? "cursor-pointer hover:ring-1 hover:ring-accent" : ""} ${
        c.status === "jogando" ? "border-amber-400/60 bg-amber-400/10" : "border-surface-border bg-surface-elevated/60"
      }`}
    >
      {linha(c.a, c.pontos_a, c.feitas_a)}
      {c.b ? linha(c.b, c.pontos_b, c.feitas_b) : <p className="text-[11px] text-muted">folga — passa direto</p>}
      <p className="text-[10px] font-bold uppercase tracking-wide text-muted">
        {c.status === "jogando" ? "● ao vivo" : c.b && !c.vencedor ? "empate" : "finalizado"}
        {clicavel && " · ver"}
      </p>
    </div>
  );
}

/** Chave completa: tabelas dos grupos + colunas do mata-mata (com o que falta). */
export function Chave({ c, onAbrir }: { c: Campeonato; onAbrir?: (id: string) => void }) {
  const nomes = new Map(c.entradas.map((e) => [e.id, e.nome]));
  const nome = (id: string | null) => (id ? nomes.get(id) ?? "?" : "—");
  const ids = c.entradas.map((e) => e.id);
  const temGrupos = c.formato === "grupos" && ids.length >= MIN_EQUIPES_GRUPOS;
  const grupos = temGrupos ? dividirGrupos(ids) : [];

  // Colunas do mata-mata: fases já jogadas + as que faltam
  const colunas: { fase: Fase; jogos: (ConfrontoC | null)[] }[] = [];
  for (const fase of ORDEM_FASES) {
    if (fase === "grupos") continue;
    const jogos = c.confrontos.filter((x) => x.fase === fase).sort((a, b) => a.ordem - b.ordem);
    if (jogos.length) colunas.push({ fase, jogos });
  }
  const ultima = colunas.at(-1);
  const previstas = ultima
    ? fasesFuturas(ultima.fase, ultima.jogos.length)
    : (() => {
        // Ainda nos grupos / inscrição: desenha a chave que vem
        const vagas = temGrupos ? grupos.length * 2 : ids.length;
        if (vagas < 2) return [];
        const primeira = faseDoTamanho(potenciaDe2(vagas));
        const jogos = potenciaDe2(vagas) / 2;
        return [{ fase: primeira, jogos }, ...fasesFuturas(primeira, jogos)];
      })();
  for (const f of previstas) colunas.push({ fase: f.fase, jogos: Array(f.jogos).fill(null) });

  return (
    <div className="space-y-3">
      {temGrupos && (
        <div className="grid gap-2 sm:grid-cols-2">
          {grupos.map((g, gi) => {
            const tabela = tabelaGrupo(g, c.confrontos);
            return (
              <Card key={gi} className="space-y-1 p-3">
                <p className="text-xs font-black uppercase text-accent">Grupo {letraGrupo(gi)}</p>
                <div className="grid grid-cols-[1fr_auto_auto_auto] gap-x-2 text-[11px] text-muted">
                  <span>Equipe</span>
                  <span>P</span>
                  <span>V-E-D</span>
                  <span>Saldo</span>
                </div>
                {tabela.map((l, i) => (
                  <div
                    key={l.id}
                    className={`grid grid-cols-[1fr_auto_auto_auto] gap-x-2 text-xs ${i < 2 ? "font-bold text-emerald-300" : ""} ${
                      l.id === c.minha_entrada ? "underline" : ""
                    }`}
                  >
                    <span className="truncate">
                      {i + 1}. {nome(l.id)}
                    </span>
                    <span className="tabular-nums">{l.pts}</span>
                    <span className="tabular-nums">
                      {l.v}-{l.e}-{l.d}
                    </span>
                    <span className="tabular-nums">{l.pro - l.contra}</span>
                  </div>
                ))}
                <div className="space-y-1 pt-1">
                  {c.confrontos
                    .filter((x) => x.fase === "grupos" && x.grupo === letraGrupo(gi))
                    .map((x) => (
                      <CardConfronto key={x.id} c={x} nome={nome} minha={c.minha_entrada} onAbrir={onAbrir} />
                    ))}
                </div>
              </Card>
            );
          })}
          <p className="col-span-full text-[11px] text-muted">Passam os 2 primeiros de cada grupo (vitória 3, empate 1).</p>
        </div>
      )}

      {colunas.length > 0 && (
        <div className="flex gap-3 overflow-x-auto pb-2">
          {colunas.map((col, ci) => (
            <div key={ci} className="flex min-w-[10.5rem] flex-col">
              <p className="mb-1.5 text-center text-[11px] font-black uppercase tracking-wide text-accent">
                {FASE_LABEL[col.fase]}
              </p>
              <div className="flex flex-1 flex-col justify-around gap-2">
                {col.jogos.map((j, i) => (
                  <CardConfronto key={j?.id ?? `p${i}`} c={j} nome={nome} minha={c.minha_entrada} onAbrir={onAbrir} />
                ))}
              </div>
            </div>
          ))}
          {c.campeao && (
            <div className="flex min-w-[9rem] flex-col justify-center text-center">
              <p className="text-[11px] font-black uppercase text-amber-300">Campeão</p>
              <p className="text-lg font-black">🏆 {nome(c.campeao)}</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
