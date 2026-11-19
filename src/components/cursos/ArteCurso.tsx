"use client";

import type { ReactNode } from "react";
import type { CursoConfig, CursoSlug } from "@/lib/cursos";
import {
  CenaAdministrativo,
  CenaDesign,
  CenaFarmacia,
  CenaIngles,
  CenaManutencao,
} from "@/components/cursos/CenasCurso";

const CENAS: Partial<Record<CursoSlug, () => ReactNode>> = {
  farmacia: CenaFarmacia,
  ingles: CenaIngles,
  manutencao: CenaManutencao,
  design: CenaDesign,
  administrativo: CenaAdministrativo,
};

/** Posições (x%, y%, tamanho rem, atraso s) dos símbolos — usado só sem cena própria. */
const POS: [number, number, number, number][] = [
  [62, 18, 2.6, 0],
  [82, 48, 3.4, 0.6],
  [70, 72, 2.2, 1.2],
  [90, 14, 1.8, 1.8],
  [52, 58, 1.6, 2.4],
];

/** Fundo ilustrado de um curso: gradiente, brilho e a cena do curso à direita. */
export function ArteCurso({ curso }: { curso: CursoConfig }) {
  const [a, b, c] = curso.fundo;
  const Cena = CENAS[curso.slug];
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden>
      <div className="absolute inset-0" style={{ background: `linear-gradient(120deg, ${a}, ${b} 55%, ${c})` }} />
      <div
        className="absolute -right-10 top-1/2 h-56 w-56 -translate-y-1/2 rounded-full opacity-30 blur-2xl"
        style={{ background: curso.cor }}
      />
      {Cena ? (
        <svg
          className="absolute right-0 top-1/2 h-full max-w-[58%] -translate-y-1/2"
          viewBox="194 0 212 160"
          preserveAspectRatio="xMaxYMid meet"
        >
          <Cena />
        </svg>
      ) : (
        curso.simbolos.map((s, i) => {
          const [x, y, t, d] = POS[i % POS.length];
          return (
            <span
              key={i}
              className="absolute select-none drop-shadow-[0_4px_10px_rgba(0,0,0,0.5)]"
              style={{ left: `${x}%`, top: `${y}%`, fontSize: `${t}rem`, animation: `curso-flutuar 4s ease-in-out ${d}s infinite` }}
            >
              {s}
            </span>
          );
        })
      )}
      <div className="absolute inset-0 bg-gradient-to-r from-black/75 via-black/35 to-transparent" />
    </div>
  );
}
