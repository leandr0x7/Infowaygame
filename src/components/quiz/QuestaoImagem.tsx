"use client";

import { useCallback, useEffect, useState } from "react";
import Image from "next/image";

interface QuestaoImagemProps {
  src?: string | null;
  legenda?: string | null;
}

function isRemoteQuestaoImagem(src: string): boolean {
  return (
    src.startsWith("https://") ||
    src.startsWith("http://") ||
    src.includes("supabase.co")
  );
}

/**
 * Referência visual da questão. Não renderiza nada se a URL estiver vazia.
 */
export function QuestaoImagem({ src, legenda }: QuestaoImagemProps) {
  const url = src?.trim() || "";
  const [open, setOpen] = useState(false);

  const close = useCallback(() => setOpen(false), []);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, close]);

  if (!url) return null;

  const remote = isRemoteQuestaoImagem(url);

  return (
    <>
      <figure className="overflow-hidden rounded-xl border border-surface-border bg-surface-elevated">
        <button
          type="button"
          onPointerDown={(e) => e.stopPropagation()}
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            setOpen(true);
          }}
          className="relative block w-full aspect-[16/10] max-h-56 bg-black/20"
          aria-label="Ampliar referência visual"
        >
          <Image
            src={url}
            alt={legenda || "Referência visual da questão"}
            fill
            className="object-contain"
            sizes="(max-width: 640px) 100vw, 512px"
            unoptimized={remote || url.endsWith(".svg")}
          />
        </button>
        {legenda ? (
          <figcaption className="px-3 py-2 text-[11px] text-muted border-t border-surface-border/60">
            {legenda}
          </figcaption>
        ) : null}
      </figure>

      {open && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Referência visual ampliada"
          className="fixed inset-0 z-[80] flex items-center justify-center bg-black/80 p-4"
          onClick={close}
        >
          <div
            className="relative max-h-[90dvh] max-w-[min(960px,100%)] w-full"
            onClick={(e) => e.stopPropagation()}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={url}
              alt={legenda || "Referência visual da questão"}
              className="max-h-[85dvh] w-full object-contain rounded-lg"
            />
            <button
              type="button"
              onClick={close}
              className="mt-3 w-full rounded-xl bg-white/10 px-4 py-2 text-sm font-medium text-white"
            >
              Fechar
            </button>
          </div>
        </div>
      )}
    </>
  );
}
