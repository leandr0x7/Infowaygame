"use client";

import { useState } from "react";
import type { WordBibSource } from "@/lib/simulator/word-references";

interface WordManageSourcesDialogProps {
  sources: WordBibSource[];
  onSave: (list: WordBibSource[]) => void;
  onClose: () => void;
}

export function WordManageSourcesDialog({
  sources,
  onSave,
  onClose,
}: WordManageSourcesDialogProps) {
  const [list, setList] = useState<WordBibSource[]>(sources);
  const [author, setAuthor] = useState("");
  const [title, setTitle] = useState("");
  const [year, setYear] = useState("");
  const [publisher, setPublisher] = useState("");

  function addSource() {
    const a = author.trim();
    const t = title.trim();
    if (!a || !t) return;
    const id =
      typeof crypto !== "undefined" && "randomUUID" in crypto
        ? crypto.randomUUID()
        : `src-${Date.now()}`;
    setList((prev) => [
      ...prev,
      {
        id,
        author: a,
        title: t,
        year: year.trim() || "s.d.",
        publisher: publisher.trim() || undefined,
      },
    ]);
    setAuthor("");
    setTitle("");
    setYear("");
    setPublisher("");
  }

  return (
    <div
      className="fixed inset-0 z-[100] flex items-end justify-center bg-black/40 p-3 sm:items-center"
      role="dialog"
      aria-modal
      aria-labelledby="word-bib-sources-title"
      onClick={onClose}
    >
      <div
        className="max-h-[min(88vh,34rem)] w-full max-w-md overflow-y-auto rounded-lg border border-[#c5c5c5] bg-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-[#ddd] px-3 py-2">
          <h2
            id="word-bib-sources-title"
            className="text-sm font-bold text-[#2b579a]"
          >
            Gerenciar fontes bibliográficas
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="rounded px-2 py-1 text-xs text-[#555] hover:bg-[#eee]"
          >
            Fechar
          </button>
        </div>

        <div className="space-y-2 border-b border-[#eee] px-3 py-2">
          <p className="text-[10px] font-semibold uppercase tracking-wide text-[#666]">
            Nova fonte
          </p>
          <input
            value={author}
            onChange={(e) => setAuthor(e.target.value)}
            placeholder="Autor"
            className="h-8 w-full rounded border border-[#c5c5c5] px-2 text-xs"
          />
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Título"
            className="h-8 w-full rounded border border-[#c5c5c5] px-2 text-xs"
          />
          <div className="flex gap-2">
            <input
              value={year}
              onChange={(e) => setYear(e.target.value)}
              placeholder="Ano"
              className="h-8 w-24 rounded border border-[#c5c5c5] px-2 text-xs"
            />
            <input
              value={publisher}
              onChange={(e) => setPublisher(e.target.value)}
              placeholder="Editora (opcional)"
              className="h-8 min-w-0 flex-1 rounded border border-[#c5c5c5] px-2 text-xs"
            />
          </div>
          <button
            type="button"
            onClick={addSource}
            className="rounded bg-[#2b579a] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#1e3f70]"
          >
            Adicionar fonte
          </button>
        </div>

        <ul className="divide-y divide-[#eee] px-1 py-1">
          {list.length === 0 ? (
            <li className="px-2 py-3 text-center text-xs text-[#666]">
              Nenhuma fonte ainda.
            </li>
          ) : (
            list.map((s) => (
              <li
                key={s.id}
                className="flex items-start gap-2 px-2 py-2 text-xs text-[#222]"
              >
                <div className="min-w-0 flex-1">
                  <p className="font-semibold">{s.author}</p>
                  <p className="text-[#444]">
                    {s.title} ({s.year})
                  </p>
                  {s.publisher ? (
                    <p className="text-[10px] text-[#666]">{s.publisher}</p>
                  ) : null}
                </div>
                <button
                  type="button"
                  onClick={() =>
                    setList((prev) => prev.filter((x) => x.id !== s.id))
                  }
                  className="shrink-0 rounded px-1.5 py-0.5 text-[10px] text-[#c00000] hover:bg-[#fce4e4]"
                >
                  Remover
                </button>
              </li>
            ))
          )}
        </ul>

        <div className="flex justify-end gap-2 border-t border-[#ddd] px-3 py-2">
          <button
            type="button"
            onClick={onClose}
            className="rounded px-3 py-1.5 text-xs text-[#333] hover:bg-[#eee]"
          >
            Cancelar
          </button>
          <button
            type="button"
            onClick={() => {
              onSave(list);
              onClose();
            }}
            className="rounded bg-[#2b579a] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#1e3f70]"
          >
            Salvar
          </button>
        </div>
      </div>
    </div>
  );
}
