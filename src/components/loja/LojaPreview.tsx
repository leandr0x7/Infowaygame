"use client";

import type { LojaItem, LojaProgresso, LojaRaridade, LojaRequisito } from "@/types/database";
import { PerfilBanner } from "@/components/profile/banners/PerfilBanner";
import { MolduraAvatar } from "@/components/loja/MolduraForma";
import { BauIcone, IconeItemUso } from "@/components/loja/LojaIcones";

export const RARIDADE_INFO: Record<LojaRaridade, { rotulo: string; borda: string; texto: string; fundo: string }> = {
  comum: { rotulo: "Comum", borda: "border-slate-500/40", texto: "text-slate-300", fundo: "bg-slate-500/10" },
  raro: { rotulo: "Raro", borda: "border-sky-400/60", texto: "text-sky-300", fundo: "bg-sky-500/10" },
  epico: { rotulo: "Épico", borda: "border-fuchsia-400/60", texto: "text-fuchsia-300", fundo: "bg-fuchsia-500/10" },
  lendario: { rotulo: "Lendário", borda: "border-amber-300/70", texto: "text-amber-300", fundo: "bg-amber-400/10" },
};

export const NOME_TRILHA: Record<string, string> = {
  ipd: "IPD",
  windows: "Windows 11",
  seguranca_informacao: "Segurança Digital",
  word: "Word",
  excel: "Excel",
  powerpoint: "PowerPoint",
  workspace: "Google Workspace",
};

export function rotuloRequisito(r?: LojaRequisito | null): string | null {
  if (!r) return null;
  const partes: string[] = [];
  if (r.lendario) partes.push("Ter chegado à patente Lendário");
  if (r.top1_arena) partes.push("Ter sido o 1º do ranking da Arena");
  if (r.top1_atual) partes.push("Ser o 1º do ranking da Arena agora");
  if (r.trilha) partes.push(`Concluir a trilha de ${NOME_TRILHA[r.trilha] ?? r.trilha}`);
  if (r.trilhas_concluidas) partes.push(`Concluir ${r.trilhas_concluidas} trilhas`);
  if (r.campeao) partes.push(r.campeao > 1 ? `Vencer ${r.campeao} campeonatos` : "Vencer um campeonato");
  if (r.duelos_vencidos) partes.push(`Vencer ${r.duelos_vencidos} duelos`);
  if (r.nivel) partes.push(`Nível ${r.nivel}`);
  if (r.ofensiva) partes.push(`${r.ofensiva} dias de ofensiva`);
  if (r.arena_pa) partes.push(`${r.arena_pa.toLocaleString("pt-BR")} PA na temporada`);
  return partes.length ? partes.join(" · ") : null;
}

/** Onde o aluno está em relação ao requisito (ex.: "você: 1 de 3 trilhas"). */
export function progressoRequisito(r: LojaRequisito | null | undefined, p?: LojaProgresso): string | null {
  if (!r || !p) return null;
  const partes: string[] = [];
  if (r.trilhas_concluidas) partes.push(`${p.trilhas_concluidas ?? 0} de ${r.trilhas_concluidas} trilhas`);
  if (r.duelos_vencidos) partes.push(`${p.duelos_vencidos ?? 0} de ${r.duelos_vencidos} vitórias`);
  if (r.nivel) partes.push(`nível ${p.nivel}`);
  if (r.ofensiva) partes.push(`${p.ofensiva} dias`);
  if (r.arena_pa) partes.push(`${p.arena_pa.toLocaleString("pt-BR")} PA`);
  return partes.length ? `você: ${partes.join(", ")}` : null;
}

export function requisitoCumprido(r: LojaRequisito | null | undefined, p?: LojaProgresso) {
  if (!r) return true;
  if (!p) return false;
  return (
    (!r.nivel || p.nivel >= r.nivel) &&
    (!r.ofensiva || p.ofensiva >= r.ofensiva) &&
    (!r.arena_pa || p.arena_pa >= r.arena_pa) &&
    (!r.trilha || (p.trilhas ?? []).includes(r.trilha)) &&
    (!r.trilhas_concluidas || (p.trilhas_concluidas ?? 0) >= r.trilhas_concluidas) &&
    (!r.lendario || !!p.lendario) &&
    (!r.top1_arena || !!p.top1_arena) &&
    (!r.top1_atual || !!p.top1_atual) &&
    (!r.campeao || (p.campeao ?? 0) >= r.campeao) &&
    (!r.duelos_vencidos || (p.duelos_vencidos ?? 0) >= r.duelos_vencidos)
  );
}

export function tagToneClasse(tone?: string | null) {
  switch (tone) {
    case "gold":
      return "bg-yellow-400/20 text-yellow-300 border-yellow-400/40";
    case "green":
      return "bg-[#58cc02]/20 text-[#58cc02] border-[#58cc02]/40";
    case "rose":
      return "bg-rose-400/20 text-rose-300 border-rose-400/40";
    case "orange":
      return "bg-orange-400/20 text-orange-300 border-orange-400/40";
    case "violet":
      return "bg-violet-400/20 text-violet-300 border-violet-400/40";
    case "sky":
      return "bg-sky-400/20 text-sky-300 border-sky-400/40";
    case "red":
      return "bg-red-500/20 text-red-300 border-red-500/40";
    case "white":
      return "bg-white/15 text-white border-white/50";
    default:
      return "bg-accent/15 text-accent border-accent/40";
  }
}

/** Medalha redonda com o ícone (nível, ofensiva ou arena). */
export function MedalhaIcone({ payload, tamanho = 28 }: { payload?: Record<string, unknown> | null; tamanho?: number }) {
  const icone = String(payload?.icone ?? "🏅");
  const cor = String(payload?.cor ?? "#facc15");
  return (
    <span
      className="inline-flex shrink-0 items-center justify-center rounded-full"
      style={{ width: tamanho, height: tamanho, background: `radial-gradient(circle at 30% 25%, ${cor}55, #0b0b1a 70%)`, border: `2px solid ${cor}`, fontSize: tamanho * 0.52, boxShadow: `0 0 8px ${cor}66` }}
      title={String(payload?.rotulo ?? "")}
    >
      {icone}
    </span>
  );
}

/** Pré-visualização do item na loja ("card" na grade, "grande" no popup). */
export function LojaPreview({ item, tamanho = "card" }: { item: LojaItem; tamanho?: "card" | "grande" }) {
  const p = item.payload;
  const g = tamanho === "grande";
  switch (item.tipo) {
    case "banner":
      return (
        <div className="absolute inset-0 overflow-hidden">
          <PerfilBanner estilo={String(p.estilo ?? "")} />
        </div>
      );
    case "moldura":
      return (
        <MolduraAvatar cssClass={String(p.cssClass ?? "")} size={g ? 96 : 52}>
          <div className="h-full w-full bg-gradient-to-br from-slate-500 to-slate-700" />
        </MolduraAvatar>
      );
    case "medalha":
      return (
        <div className="flex flex-col items-center gap-1.5">
          <MedalhaIcone payload={p} tamanho={g ? 76 : 50} />
          <span className="text-[11px] font-bold text-muted">{String(p.rotulo ?? "")}</span>
        </div>
      );
    case "efeito_nome":
      return (
        <p className={`font-black ${g ? "text-3xl" : "text-lg"}`}>
          <span className={String(p.classe ?? "")}>SeuNome</span>
        </p>
      );
    case "tag":
      return (
        <span className={`inline-flex rounded-full border px-3 py-1 font-bold ${g ? "text-sm" : "text-[11px]"} ${tagToneClasse(String(p.tone ?? ""))}`}>
          {String(p.texto ?? "")}
        </span>
      );
    case "bau":
      return <BauIcone raridade={item.raridade ?? "comum"} size={g ? 120 : 76} />;
    case "boost":
    case "consumivel":
      return <IconeItemUso item={item} size={g ? 84 : 54} />;
    default:
      return null;
  }
}
