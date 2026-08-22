"use client";

import {
  useEffect,
  useLayoutEffect,
  useState,
  type PointerEvent as ReactPointerEvent,
} from "react";
import { createPortal } from "react-dom";
import {
  insertWordTableColumnAt,
  insertWordTableRowAt,
  wordTableColumnCount,
} from "@/lib/simulator/word-table-ops";

type Box = { left: number; top: number; width: number; height: number };

type Hint =
  | { kind: "row"; afterIndex: number; y: number }
  | { kind: "col"; afterIndex: number; x: number }
  | null;

interface WordTableChromeProps {
  table: HTMLTableElement;
  onChange: () => void;
}

const EDGE = 12;

export function WordTableChrome({ table, onChange }: WordTableChromeProps) {
  const [box, setBox] = useState<Box | null>(null);
  const [hint, setHint] = useState<Hint>(null);
  const [rowEdges, setRowEdges] = useState<number[]>([]);
  const [colEdges, setColEdges] = useState<number[]>([]);

  function measure() {
    if (!table.isConnected) {
      setBox(null);
      return;
    }
    const r = table.getBoundingClientRect();
    if (r.width < 2 || r.height < 2) {
      setBox(null);
      return;
    }
    setBox({ left: r.left, top: r.top, width: r.width, height: r.height });

    const rows = Array.from(table.rows);
    const ys: number[] = [0];
    for (const row of rows) {
      const rr = row.getBoundingClientRect();
      ys.push(rr.bottom - r.top);
    }
    setRowEdges(ys);

    const cols = wordTableColumnCount(table);
    const xs: number[] = [0];
    if (rows[0]) {
      for (const cell of Array.from(rows[0].cells)) {
        const cr = cell.getBoundingClientRect();
        xs.push(cr.right - r.left);
      }
      while (xs.length < cols + 1) {
        xs.push(r.width * (xs.length / cols));
      }
    } else {
      for (let i = 1; i <= cols; i++) xs.push((r.width * i) / cols);
    }
    setColEdges(xs);
  }

  useLayoutEffect(() => {
    measure();
  }, [table]);

  useEffect(() => {
    measure();
    const ro = new ResizeObserver(() => measure());
    ro.observe(table);
    window.addEventListener("scroll", measure, true);
    window.addEventListener("resize", measure);
    const id = window.setInterval(measure, 300);
    return () => {
      ro.disconnect();
      window.removeEventListener("scroll", measure, true);
      window.removeEventListener("resize", measure);
      window.clearInterval(id);
    };
  }, [table]);

  useEffect(() => {
    function onMove(e: PointerEvent) {
      if (!box) {
        setHint(null);
        return;
      }
      const lx = e.clientX - box.left;
      const ly = e.clientY - box.top;
      const pad = 28;
      if (
        lx < -pad ||
        ly > box.height + pad ||
        lx > box.width + pad ||
        ly < -pad
      ) {
        setHint(null);
        return;
      }

      let bestRow: Hint = null;
      let bestRowDist = EDGE;
      for (let i = 0; i < rowEdges.length; i++) {
        const d = Math.abs(ly - rowEdges[i]);
        if (d < bestRowDist) {
          bestRowDist = d;
          bestRow = { kind: "row", afterIndex: i - 1, y: rowEdges[i] };
        }
      }

      let bestCol: Hint = null;
      let bestColDist = EDGE;
      for (let i = 0; i < colEdges.length; i++) {
        const d = Math.abs(lx - colEdges[i]);
        if (d < bestColDist) {
          bestColDist = d;
          bestCol = { kind: "col", afterIndex: i - 1, x: colEdges[i] };
        }
      }

      if (bestRow && bestCol) {
        setHint(bestRowDist <= bestColDist ? bestRow : bestCol);
      } else {
        setHint(bestRow ?? bestCol);
      }
    }

    window.addEventListener("pointermove", onMove);
    return () => window.removeEventListener("pointermove", onMove);
  }, [box, rowEdges, colEdges]);

  if (!box || typeof document === "undefined") return null;

  function insertRow(afterIndex: number, e: ReactPointerEvent) {
    e.preventDefault();
    e.stopPropagation();
    insertWordTableRowAt(table, afterIndex);
    onChange();
    requestAnimationFrame(measure);
  }

  function insertCol(afterIndex: number, e: ReactPointerEvent) {
    e.preventDefault();
    e.stopPropagation();
    insertWordTableColumnAt(table, afterIndex);
    onChange();
    requestAnimationFrame(measure);
  }

  return createPortal(
    <div
      data-word-table-chrome
      className="pointer-events-none"
      style={{
        position: "fixed",
        left: box.left,
        top: box.top,
        width: box.width,
        height: box.height,
        zIndex: 72,
      }}
    >
      <div className="pointer-events-none absolute inset-0 border-2 border-[#2b579a]" />

      <button
        type="button"
        title="Tabela"
        aria-label="Tabela selecionada"
        className="pointer-events-auto absolute -left-3 -top-3 flex h-5 w-5 items-center justify-center rounded-[3px] border border-[#2b579a] bg-white shadow-sm"
        onPointerDown={(e) => {
          e.preventDefault();
          e.stopPropagation();
        }}
      >
        <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden>
          <path
            d="M6 1v10M1 6h10M3 3l6 6M9 3L3 9"
            stroke="#2b579a"
            strokeWidth="1.2"
            strokeLinecap="round"
          />
        </svg>
      </button>

      <div className="pointer-events-none absolute -bottom-1.5 -right-1.5 h-3 w-3 border border-[#2b579a] bg-white" />

      {hint?.kind === "row" ? (
        <>
          <div
            className="pointer-events-none absolute left-0 right-0 h-0.5 bg-[#2b579a]"
            style={{ top: hint.y - 1 }}
          />
          <button
            type="button"
            title="Inserir linha"
            aria-label="Inserir linha"
            className="pointer-events-auto absolute flex h-5 w-5 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-2 border-[#2b579a] bg-white text-[#2b579a] shadow"
            style={{ left: 0, top: hint.y }}
            onPointerDown={(e) => insertRow(hint.afterIndex, e)}
          >
            <span className="text-sm font-bold leading-none">+</span>
          </button>
        </>
      ) : null}

      {hint?.kind === "col" ? (
        <>
          <div
            className="pointer-events-none absolute top-0 bottom-0 w-0.5 bg-[#2b579a]"
            style={{ left: hint.x - 1 }}
          />
          <button
            type="button"
            title="Inserir coluna"
            aria-label="Inserir coluna"
            className="pointer-events-auto absolute flex h-5 w-5 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-2 border-[#2b579a] bg-white text-[#2b579a] shadow"
            style={{ left: hint.x, top: 0 }}
            onPointerDown={(e) => insertCol(hint.afterIndex, e)}
          >
            <span className="text-sm font-bold leading-none">+</span>
          </button>
        </>
      ) : null}
    </div>,
    document.body
  );
}
