"use client";

import { useEffect, useId, useRef, useState, type KeyboardEvent } from "react";
import { Search, X } from "lucide-react";
import {
  searchWordTools,
  type WordToolSearchItem,
} from "@/lib/simulator/word-tool-search";

interface WordToolSearchProps {
  onPick: (item: WordToolSearchItem) => void;
}

/** Lupa ao lado de Salvar: busca ferramentas e sugere as que começam com a letra. */
export function WordToolSearch({ onPick }: WordToolSearchProps) {
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState("");
  const [active, setActive] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const boxRef = useRef<HTMLDivElement>(null);
  const listId = useId();

  const hits = searchWordTools(q);

  useEffect(() => {
    if (!open) return;
    const t = window.setTimeout(() => inputRef.current?.focus(), 30);
    return () => window.clearTimeout(t);
  }, [open]);

  useEffect(() => {
    setActive(0);
  }, [q]);

  useEffect(() => {
    if (!open) return;
    function onDoc(e: MouseEvent) {
      if (boxRef.current?.contains(e.target as Node)) return;
      setOpen(false);
      setQ("");
    }
    document.addEventListener("mousedown", onDoc);
    return () => document.removeEventListener("mousedown", onDoc);
  }, [open]);

  function confirm(item: WordToolSearchItem) {
    onPick(item);
    setOpen(false);
    setQ("");
  }

  function onKeyDown(e: KeyboardEvent<HTMLInputElement>) {
    if (e.key === "Escape") {
      e.preventDefault();
      setOpen(false);
      setQ("");
      return;
    }
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActive((i) => Math.min(hits.length - 1, i + 1));
      return;
    }
    if (e.key === "ArrowUp") {
      e.preventDefault();
      setActive((i) => Math.max(0, i - 1));
      return;
    }
    if (e.key === "Enter") {
      e.preventDefault();
      const hit = hits[active] ?? hits[0];
      if (hit) confirm(hit);
    }
  }

  if (!open) {
    return (
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="flex h-7 w-7 shrink-0 items-center justify-center rounded text-white/90 hover:bg-white/15"
        title="Buscar ferramentas"
        aria-label="Buscar ferramentas"
      >
        <Search size={16} strokeWidth={2.25} />
      </button>
    );
  }

  return (
    <div ref={boxRef} className="relative z-50 flex max-w-[11rem] shrink-0 items-center sm:max-w-[14rem]">
      <div className="flex h-7 min-w-0 flex-1 items-center gap-0.5 rounded bg-white/15 px-1.5 ring-1 ring-white/25">
        <Search size={14} className="shrink-0 text-white/80" aria-hidden />
        <input
          ref={inputRef}
          value={q}
          onChange={(e) => setQ(e.target.value)}
          onKeyDown={onKeyDown}
          placeholder="Ferramenta…"
          className="min-w-0 flex-1 bg-transparent text-[12px] text-white outline-none placeholder:text-white/50"
          aria-label="Buscar ferramenta"
          aria-autocomplete="list"
          aria-controls={listId}
          aria-expanded={hits.length > 0}
          role="combobox"
        />
        <button
          type="button"
          className="flex h-5 w-5 shrink-0 items-center justify-center rounded text-white/80 hover:bg-white/15"
          aria-label="Fechar busca"
          onClick={() => {
            setOpen(false);
            setQ("");
          }}
        >
          <X size={14} />
        </button>
      </div>
      {q.trim() ? (
        <ul
          id={listId}
          role="listbox"
          className="absolute right-0 top-[calc(100%+4px)] max-h-52 w-[min(16rem,calc(100vw-1.5rem))] overflow-y-auto rounded-md border border-[#c5c5c5] bg-white py-1 text-[#222] shadow-lg"
        >
          {hits.length === 0 ? (
            <li className="px-3 py-2 text-[12px] text-[#666]">Nenhuma ferramenta</li>
          ) : (
            hits.map((item, i) => (
              <li key={item.id} role="option" aria-selected={i === active}>
                <button
                  type="button"
                  className={`flex w-full flex-col items-start px-3 py-1.5 text-left text-[12px] ${
                    i === active ? "bg-[#e8f0fe] text-[#2b579a]" : "hover:bg-[#f3f3f3]"
                  }`}
                  onMouseEnter={() => setActive(i)}
                  onClick={() => confirm(item)}
                >
                  <span className="font-semibold">{item.label}</span>
                  <span className="text-[10px] capitalize text-[#666]">{item.tab}</span>
                </button>
              </li>
            ))
          )}
        </ul>
      ) : null}
    </div>
  );
}
