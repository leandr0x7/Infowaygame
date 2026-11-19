"use client";

import { useCurso } from "@/hooks/useCurso";
import { ArteCurso } from "@/components/cursos/ArteCurso";

/** Tela de curso sem conteúdo ainda (trilhas/aulas chegando). */
export function CursoEmPreparacao({ area = "As trilhas" }: { area?: string }) {
  const { curso } = useCurso();
  return (
    <div className="relative overflow-hidden rounded-3xl border border-white/10">
      <ArteCurso curso={curso} />
      <div className="relative flex min-h-[13rem] flex-col justify-end gap-2 p-5">
        <span
          className="w-fit rounded-full bg-black/55 px-2.5 py-1 text-[10px] font-black uppercase tracking-widest"
          style={{ color: curso.destaque }}
        >
          {curso.emoji} {curso.nome}
        </span>
        <p className="font-game texto-jogo text-2xl uppercase leading-none text-white">Em preparação</p>
        <p className="max-w-[16rem] text-sm font-semibold text-white/80">
          {area} do seu curso estão sendo montadas pelos professores. Volte em breve!
        </p>
      </div>
    </div>
  );
}
