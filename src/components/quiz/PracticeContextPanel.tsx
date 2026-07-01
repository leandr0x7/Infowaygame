"use client";

import Image from "next/image";
import { resolveContextImage } from "@/lib/simulator/practice-meta";
import type { PracticeMeta } from "@/lib/simulator/practice-meta";

interface PracticeContextPanelProps {
  enunciado: string;
  meta?: PracticeMeta | null;
}

export function PracticeContextPanel({
  enunciado,
  meta,
}: PracticeContextPanelProps) {
  const imageSrc = meta ? resolveContextImage(meta) : undefined;

  return (
    <div className="space-y-3 rounded-2xl border border-surface-border bg-surface-elevated p-4">
      <p className="text-sm leading-relaxed text-foreground/95">{enunciado}</p>

      {imageSrc && (
        <figure className="overflow-hidden rounded-xl border border-surface-border/80 bg-black/20">
          <div className="relative w-full aspect-[16/10] max-h-48">
            <Image
              src={imageSrc}
              alt={meta?.imageCaption ?? "Contexto da prática"}
              fill
              className="object-cover object-top"
              sizes="(max-width: 512px) 100vw, 512px"
              unoptimized={imageSrc.endsWith(".svg")}
            />
          </div>
          {meta?.imageCaption && (
            <figcaption className="px-3 py-2 text-[11px] text-muted border-t border-surface-border/60">
              {meta.imageCaption}
            </figcaption>
          )}
        </figure>
      )}
    </div>
  );
}
