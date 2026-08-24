"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { keepWordFocus } from "@/components/word-online/WordRibbonChrome";
import type {
  WordTableAutofit,
  WordTableInsertOptions,
} from "@/lib/simulator/word-edit";

const PREFS_KEY = "infoplay-word-insert-table-v1";

type Prefs = {
  cols: number;
  rows: number;
  autofit: WordTableAutofit;
  fixedWidth: "auto" | number;
  remember: boolean;
};

const DEFAULTS: Prefs = {
  cols: 5,
  rows: 2,
  autofit: "fixed",
  fixedWidth: "auto",
  remember: false,
};

function readPrefs(): Prefs {
  try {
    const raw = localStorage.getItem(PREFS_KEY);
    if (!raw) return { ...DEFAULTS };
    const p = JSON.parse(raw) as Partial<Prefs>;
    return {
      cols: clamp(p.cols ?? DEFAULTS.cols, 1, 63),
      rows: clamp(p.rows ?? DEFAULTS.rows, 1, 100),
      autofit: p.autofit === "contents" || p.autofit === "window" ? p.autofit : "fixed",
      fixedWidth:
        p.fixedWidth === "auto" || typeof p.fixedWidth === "number"
          ? p.fixedWidth
          : "auto",
      remember: Boolean(p.remember),
    };
  } catch {
    return { ...DEFAULTS };
  }
}

function clamp(n: number, min: number, max: number) {
  return Math.max(min, Math.min(max, Math.round(Number(n) || min)));
}

export function WordInsertTableDialog({
  open,
  onClose,
  onConfirm,
}: {
  open: boolean;
  onClose: () => void;
  onConfirm: (opts: WordTableInsertOptions) => void;
}) {
  const [cols, setCols] = useState(DEFAULTS.cols);
  const [rows, setRows] = useState(DEFAULTS.rows);
  const [autofit, setAutofit] = useState<WordTableAutofit>("fixed");
  const [fixedWidth, setFixedWidth] = useState<"auto" | number>("auto");
  const [fixedWidthInput, setFixedWidthInput] = useState("Automático");
  const [remember, setRemember] = useState(false);

  useEffect(() => {
    if (!open) return;
    const p = readPrefs();
    setCols(p.cols);
    setRows(p.rows);
    setAutofit(p.autofit);
    setFixedWidth(p.fixedWidth);
    setFixedWidthInput(
      p.fixedWidth === "auto" ? "Automático" : String(p.fixedWidth)
    );
    setRemember(p.remember);
  }, [open]);

  if (!open || typeof document === "undefined") return null;

  function submit() {
    const width: Prefs["fixedWidth"] =
      autofit === "fixed" ? fixedWidth : "auto";
    const opts: WordTableInsertOptions = {
      rows,
      cols,
      autofit,
      fixedWidth: width,
    };
    if (remember) {
      try {
        localStorage.setItem(
          PREFS_KEY,
          JSON.stringify({
            cols,
            rows,
            autofit,
            fixedWidth: width,
            remember: true,
          } satisfies Prefs)
        );
      } catch {
        /* ignore */
      }
    } else {
      try {
        localStorage.removeItem(PREFS_KEY);
      } catch {
        /* ignore */
      }
    }
    onConfirm(opts);
    onClose();
  }

  return createPortal(
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/35 p-3"
      role="presentation"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="word-insert-table-title"
        className="w-full max-w-[22rem] overflow-hidden rounded-sm border border-[#8a8a8a] bg-[#f0f0f0] shadow-2xl"
        onMouseDown={keepWordFocus}
        onPointerDown={keepWordFocus}
      >
        <div className="flex items-center justify-between border-b border-[#cfcfcf] bg-white px-3 py-1.5">
          <h2
            id="word-insert-table-title"
            className="text-[13px] font-semibold text-[#222]"
          >
            Inserir tabela
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="flex h-6 w-6 items-center justify-center rounded text-[#555] hover:bg-[#e5e5e5]"
            aria-label="Fechar"
          >
            ×
          </button>
        </div>

        <div className="space-y-3 px-3 py-3">
          <fieldset className="rounded border border-[#c5c5c5] bg-white px-2.5 pb-2.5 pt-1">
            <legend className="px-1 text-[11px] font-semibold text-[#333]">
              Tamanho da tabela
            </legend>
            <div className="mt-1 grid grid-cols-[1fr_5.5rem] items-center gap-x-2 gap-y-2">
              <label
                htmlFor="word-table-cols"
                className="text-[12px] text-[#222]"
              >
                Número de colunas:
              </label>
              <NumberSpinner
                id="word-table-cols"
                value={cols}
                min={1}
                max={63}
                onChange={setCols}
              />
              <label
                htmlFor="word-table-rows"
                className="text-[12px] text-[#222]"
              >
                Número de linhas:
              </label>
              <NumberSpinner
                id="word-table-rows"
                value={rows}
                min={1}
                max={100}
                onChange={setRows}
              />
            </div>
          </fieldset>

          <fieldset className="rounded border border-[#c5c5c5] bg-white px-2.5 pb-2.5 pt-1">
            <legend className="px-1 text-[11px] font-semibold text-[#333]">
              Comportamento de ajuste automático
            </legend>
            <div className="mt-1 space-y-2">
              <label className="flex items-center gap-2 text-[12px] text-[#222]">
                <input
                  type="radio"
                  name="word-table-autofit"
                  checked={autofit === "fixed"}
                  onChange={() => setAutofit("fixed")}
                />
                <span className="min-w-0 flex-1">Largura de coluna fixa:</span>
                <input
                  type="text"
                  disabled={autofit !== "fixed"}
                  value={fixedWidthInput}
                  onFocus={() => {
                    if (fixedWidth === "auto") setFixedWidthInput("");
                  }}
                  onChange={(e) => {
                    const v = e.target.value;
                    setFixedWidthInput(v);
                    const t = v.trim().toLowerCase();
                    if (!t || t.startsWith("auto") || t === "automático") {
                      setFixedWidth("auto");
                      return;
                    }
                    const n = Number(t.replace(",", ".").replace(/[^\d.]/g, ""));
                    if (Number.isFinite(n) && n > 0) setFixedWidth(n);
                  }}
                  onBlur={() => {
                    if (fixedWidth === "auto") setFixedWidthInput("Automático");
                    else setFixedWidthInput(String(fixedWidth));
                  }}
                  className="h-7 w-[6.5rem] rounded border border-[#ababab] bg-white px-1.5 text-[12px] disabled:bg-[#eee] disabled:text-[#888]"
                  title="Automático ou largura em cm"
                />
              </label>
              <label className="flex items-center gap-2 text-[12px] text-[#222]">
                <input
                  type="radio"
                  name="word-table-autofit"
                  checked={autofit === "contents"}
                  onChange={() => setAutofit("contents")}
                />
                Ajustar-se automaticamente ao conteúdo
              </label>
              <label className="flex items-center gap-2 text-[12px] text-[#222]">
                <input
                  type="radio"
                  name="word-table-autofit"
                  checked={autofit === "window"}
                  onChange={() => setAutofit("window")}
                />
                Ajustar-se automaticamente à janela
              </label>
            </div>
          </fieldset>

          <label className="flex items-center gap-2 text-[12px] text-[#222]">
            <input
              type="checkbox"
              checked={remember}
              onChange={(e) => setRemember(e.target.checked)}
            />
            Lembrar dimensões de novas tabelas
          </label>
        </div>

        <div className="flex justify-end gap-2 border-t border-[#cfcfcf] bg-[#f0f0f0] px-3 py-2.5">
          <button
            type="button"
            onClick={submit}
            className="min-w-[4.5rem] rounded border border-[#2b579a] bg-[#2b579a] px-3 py-1 text-[12px] font-semibold text-white hover:bg-[#1e4a82]"
          >
            OK
          </button>
          <button
            type="button"
            onClick={onClose}
            className="min-w-[4.5rem] rounded border border-[#adadad] bg-white px-3 py-1 text-[12px] text-[#222] hover:bg-[#eee]"
          >
            Cancelar
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
}

function NumberSpinner({
  id,
  value,
  min,
  max,
  onChange,
}: {
  id: string;
  value: number;
  min: number;
  max: number;
  onChange: (n: number) => void;
}) {
  return (
    <div className="flex h-7 overflow-hidden rounded border border-[#ababab] bg-white">
      <input
        id={id}
        type="number"
        min={min}
        max={max}
        value={value}
        onChange={(e) => onChange(clamp(Number(e.target.value), min, max))}
        className="w-full min-w-0 border-0 bg-transparent px-1.5 text-[12px] outline-none [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
      />
      <div className="flex w-5 flex-col border-l border-[#ababab]">
        <button
          type="button"
          tabIndex={-1}
          onPointerDown={keepWordFocus}
          onMouseDown={keepWordFocus}
          onClick={() => onChange(clamp(value + 1, min, max))}
          className="flex flex-1 items-center justify-center text-[8px] leading-none text-[#333] hover:bg-[#e8e8e8]"
          aria-label="Aumentar"
        >
          ▲
        </button>
        <button
          type="button"
          tabIndex={-1}
          onPointerDown={keepWordFocus}
          onMouseDown={keepWordFocus}
          onClick={() => onChange(clamp(value - 1, min, max))}
          className="flex flex-1 items-center justify-center border-t border-[#ababab] text-[8px] leading-none text-[#333] hover:bg-[#e8e8e8]"
          aria-label="Diminuir"
        >
          ▼
        </button>
      </div>
    </div>
  );
}
