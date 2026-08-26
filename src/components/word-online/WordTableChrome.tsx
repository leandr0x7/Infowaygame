"use client";

import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
} from "react";
import { createPortal } from "react-dom";
import {
  moveWordTableToPoint,
  resizeWordTableBoxFrom,
  resizeWordTableColumnAtEdge,
  resizeWordTableRowAtEdge,
  snapshotWordTableBox,
  wordTableColumnCount,
  type WordTableBoxSnapshot,
} from "@/lib/simulator/word-table-ops";

type Box = { left: number; top: number; width: number; height: number };

type Hint =
  | { kind: "row-resize"; edgeIndex: number; y: number }
  | { kind: "col-resize"; edgeIndex: number; x: number }
  | null;

type Drag =
  | {
      kind: "move";
      startX: number;
      startY: number;
      moved: boolean;
    }
  | {
      kind: "col";
      edgeIndex: number;
      lastX: number;
    }
  | {
      kind: "row";
      edgeIndex: number;
      lastY: number;
    }
  | {
      kind: "box";
      startX: number;
      startY: number;
      snap: WordTableBoxSnapshot;
    };

interface WordTableChromeProps {
  table: HTMLTableElement;
  onChange: () => void;
}

const EDGE = 8;
const MOVE_THRESHOLD = 4;

export function WordTableChrome({ table, onChange }: WordTableChromeProps) {
  const [box, setBox] = useState<Box | null>(null);
  const [hint, setHint] = useState<Hint>(null);
  const [rowEdges, setRowEdges] = useState<number[]>([]);
  const [colEdges, setColEdges] = useState<number[]>([]);
  const [dragging, setDragging] = useState(false);
  const drag = useRef<Drag | null>(null);
  const changed = useRef(false);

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
        const span = cell.colSpan || 1;
        const cr = cell.getBoundingClientRect();
        const piece = cr.width / span;
        for (let s = 0; s < span; s++) {
          xs.push(xs[xs.length - 1]! + piece);
        }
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
      const d = drag.current;
      if (d) {
        e.preventDefault();
        if (d.kind === "move") {
          const dist = Math.hypot(e.clientX - d.startX, e.clientY - d.startY);
          if (dist >= MOVE_THRESHOLD) d.moved = true;
          if (d.moved) {
            const root = table.closest(
              "[contenteditable]"
            ) as HTMLElement | null;
            if (root) {
              const ok = moveWordTableToPoint(root, table, e.clientX, e.clientY);
              if (ok) changed.current = true;
              measure();
            }
          }
          return;
        }
        if (d.kind === "col") {
          const delta = e.clientX - d.lastX;
          if (delta !== 0) {
            resizeWordTableColumnAtEdge(table, d.edgeIndex, delta);
            d.lastX = e.clientX;
            changed.current = true;
            measure();
          }
          return;
        }
        if (d.kind === "row") {
          const delta = e.clientY - d.lastY;
          if (delta !== 0) {
            resizeWordTableRowAtEdge(table, d.edgeIndex, delta);
            d.lastY = e.clientY;
            changed.current = true;
            measure();
          }
          return;
        }
        if (d.kind === "box") {
          const dx = e.clientX - d.startX;
          const dy = e.clientY - d.startY;
          // Escala proporcional: um único fator a partir do eixo que mais mudou.
          const scaleW = (d.snap.width + dx) / d.snap.width;
          const scaleH = (d.snap.height + dy) / d.snap.height;
          const scale =
            Math.abs(scaleW - 1) >= Math.abs(scaleH - 1) ? scaleW : scaleH;
          const clamped = Math.max(0.25, Math.min(4, scale));
          resizeWordTableBoxFrom(
            table,
            d.snap,
            d.snap.width * clamped,
            d.snap.height * clamped
          );
          changed.current = true;
          measure();
          return;
        }
        return;
      }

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

      let bestRowDist = EDGE;
      let bestRowEdge = -1;
      for (let i = 1; i < rowEdges.length; i++) {
        const dist = Math.abs(ly - rowEdges[i]!);
        if (dist < bestRowDist) {
          bestRowDist = dist;
          bestRowEdge = i;
        }
      }

      let bestColDist = EDGE;
      let bestColEdge = -1;
      for (let i = 1; i < colEdges.length; i++) {
        const dist = Math.abs(lx - colEdges[i]!);
        if (dist < bestColDist) {
          bestColDist = dist;
          bestColEdge = i;
        }
      }

      if (bestRowEdge >= 0 || bestColEdge >= 0) {
        if (
          bestColEdge >= 0 &&
          (bestRowEdge < 0 || bestColDist <= bestRowDist)
        ) {
          setHint({
            kind: "col-resize",
            edgeIndex: bestColEdge,
            x: colEdges[bestColEdge]!,
          });
        } else {
          setHint({
            kind: "row-resize",
            edgeIndex: bestRowEdge,
            y: rowEdges[bestRowEdge]!,
          });
        }
        return;
      }

      setHint(null);
    }

    function onUp() {
      if (!drag.current) return;
      drag.current = null;
      setDragging(false);
      if (changed.current) {
        changed.current = false;
        onChange();
      }
      measure();
    }

    window.addEventListener("pointermove", onMove, { passive: false });
    window.addEventListener("pointerup", onUp);
    window.addEventListener("pointercancel", onUp);
    return () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onUp);
    };
  }, [box, rowEdges, colEdges, table, onChange]);

  if (!box || typeof document === "undefined") return null;

  function startMove(e: ReactPointerEvent) {
    e.preventDefault();
    e.stopPropagation();
    (e.currentTarget as HTMLElement).setPointerCapture?.(e.pointerId);
    changed.current = false;
    drag.current = {
      kind: "move",
      startX: e.clientX,
      startY: e.clientY,
      moved: false,
    };
    setDragging(true);
    setHint(null);
  }

  function startColResize(edgeIndex: number, e: ReactPointerEvent) {
    e.preventDefault();
    e.stopPropagation();
    changed.current = false;
    drag.current = { kind: "col", edgeIndex, lastX: e.clientX };
    setDragging(true);
  }

  function startRowResize(edgeIndex: number, e: ReactPointerEvent) {
    e.preventDefault();
    e.stopPropagation();
    changed.current = false;
    drag.current = { kind: "row", edgeIndex, lastY: e.clientY };
    setDragging(true);
  }

  function startBoxResize(e: ReactPointerEvent) {
    e.preventDefault();
    e.stopPropagation();
    (e.currentTarget as HTMLElement).setPointerCapture?.(e.pointerId);
    changed.current = false;
    drag.current = {
      kind: "box",
      startX: e.clientX,
      startY: e.clientY,
      snap: snapshotWordTableBox(table),
    };
    setDragging(true);
    setHint(null);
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
        title="Arrastar tabela"
        aria-label="Arrastar tabela"
        className="pointer-events-auto absolute -left-8 -top-3 flex h-5 w-5 cursor-move items-center justify-center rounded-[3px] border border-[#2b579a] bg-white shadow-sm hover:bg-[#eef3fa]"
        onPointerDown={startMove}
      >
        <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden>
          <path
            d="M6 1v10M1 6h10M6 1l-1.5 1.5M6 1l1.5 1.5M6 11l-1.5-1.5M6 11l1.5-1.5M1 6l1.5-1.5M1 6l1.5 1.5M11 6l-1.5-1.5M11 6l-1.5 1.5"
            fill="none"
            stroke="#2b579a"
            strokeWidth="1.15"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </button>

      <button
        type="button"
        title="Redimensionar tabela (proporcional)"
        aria-label="Redimensionar tabela"
        className="pointer-events-auto absolute -bottom-1.5 -right-1.5 h-3.5 w-3.5 cursor-nwse-resize border border-[#2b579a] bg-white shadow-sm hover:bg-[#eef3fa]"
        onPointerDown={startBoxResize}
      />

      {!dragging && hint?.kind === "row-resize" ? (
        <>
          <div
            className="pointer-events-none absolute left-0 right-0 h-0.5 bg-[#2b579a]"
            style={{ top: hint.y - 1 }}
          />
          <button
            type="button"
            title="Redimensionar linha"
            aria-label="Redimensionar linha"
            className="pointer-events-auto absolute flex h-5 w-7 -translate-x-1/2 -translate-y-1/2 cursor-ns-resize items-center justify-center rounded border border-[#2b579a] bg-white shadow"
            style={{ left: box.width / 2, top: hint.y }}
            onPointerDown={(e) => startRowResize(hint.edgeIndex, e)}
          >
            <svg width="14" height="10" viewBox="0 0 14 10" aria-hidden>
              <path
                d="M7 1v8M4.5 2.5L7 1l2.5 1.5M4.5 7.5L7 9l2.5-1.5"
                fill="none"
                stroke="#2b579a"
                strokeWidth="1.2"
                strokeLinecap="round"
              />
            </svg>
          </button>
        </>
      ) : null}

      {!dragging && hint?.kind === "col-resize" ? (
        <>
          <div
            className="pointer-events-none absolute top-0 bottom-0 w-0.5 bg-[#2b579a]"
            style={{ left: hint.x - 1 }}
          />
          <button
            type="button"
            title="Redimensionar coluna"
            aria-label="Redimensionar coluna"
            className="pointer-events-auto absolute flex h-7 w-5 -translate-x-1/2 -translate-y-1/2 cursor-ew-resize items-center justify-center rounded border border-[#2b579a] bg-white shadow"
            style={{ left: hint.x, top: box.height / 2 }}
            onPointerDown={(e) => startColResize(hint.edgeIndex, e)}
          >
            <svg width="10" height="14" viewBox="0 0 10 14" aria-hidden>
              <path
                d="M1 7h8M2.5 4.5L1 7l1.5 2.5M7.5 4.5L9 7l-1.5 2.5"
                fill="none"
                stroke="#2b579a"
                strokeWidth="1.2"
                strokeLinecap="round"
              />
            </svg>
          </button>
        </>
      ) : null}
    </div>,
    document.body
  );
}
