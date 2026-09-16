"use client";

import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
  type RefObject,
} from "react";
import {
  applyWordParaIndents,
  readWordParaIndents,
  type WordParaIndents,
} from "@/lib/simulator/word-edit";
import { keepWordFocus } from "@/components/word-online/WordRibbonChrome";

type DragKind = "first" | "hanging" | "left" | "right";

function pxToCm(px: number, contentPx: number, contentCm: number) {
  if (contentPx <= 0) return 0;
  return (px / contentPx) * contentCm;
}

function cmToPx(cm: number, contentPx: number, contentCm: number) {
  if (contentCm <= 0) return 0;
  return (cm / contentCm) * contentPx;
}

function clamp(n: number, min: number, max: number) {
  return Math.max(min, Math.min(max, n));
}

export function WordRuler({
  pagePadLeftPx,
  pagePadRightPx,
  contentWidthCm,
  editorRef,
  onChange,
}: {
  pagePadLeftPx: number;
  pagePadRightPx: number;
  /** Largura útil do texto em cm. */
  contentWidthCm: number;
  editorRef: RefObject<HTMLElement | null>;
  onChange: () => void;
}) {
  const trackRef = useRef<HTMLDivElement>(null);
  const [contentPx, setContentPx] = useState(0);
  const [indents, setIndents] = useState<WordParaIndents>({
    leftCm: 0,
    firstLineCm: 0,
    rightCm: 0,
  });
  const drag = useRef<{
    kind: DragKind;
    startX: number;
    base: WordParaIndents;
  } | null>(null);

  const syncFromSelection = useCallback(() => {
    const root = editorRef.current;
    if (!root) return;
    setIndents(readWordParaIndents(root));
  }, [editorRef]);

  useLayoutEffect(() => {
    const el = trackRef.current;
    if (!el) return;
    const measure = () => {
      const w = el.clientWidth - pagePadLeftPx - pagePadRightPx;
      setContentPx(Math.max(0, w));
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [pagePadLeftPx, pagePadRightPx]);

  useEffect(() => {
    syncFromSelection();
    document.addEventListener("selectionchange", syncFromSelection);
    return () =>
      document.removeEventListener("selectionchange", syncFromSelection);
  }, [syncFromSelection]);

  useEffect(() => {
    function onMove(e: PointerEvent) {
      const d = drag.current;
      if (!d || contentPx <= 0) return;
      e.preventDefault();
      const dxCm = pxToCm(e.clientX - d.startX, contentPx, contentWidthCm);
      const max = Math.max(0.5, contentWidthCm - 0.5);
      const next: WordParaIndents = { ...d.base };

      if (d.kind === "left") {
        const delta = dxCm;
        next.leftCm = clamp(d.base.leftCm + delta, 0, max - d.base.rightCm);
        // firstLine is relative; keep absolute first-line position
        const absFirst = d.base.leftCm + d.base.firstLineCm;
        next.firstLineCm = absFirst - next.leftCm;
      } else if (d.kind === "hanging") {
        next.leftCm = clamp(d.base.leftCm + dxCm, 0, max - d.base.rightCm);
        const absFirst = d.base.leftCm + d.base.firstLineCm;
        next.firstLineCm = absFirst - next.leftCm;
      } else if (d.kind === "first") {
        const absFirst = clamp(
          d.base.leftCm + d.base.firstLineCm + dxCm,
          0,
          max - d.base.rightCm
        );
        next.firstLineCm = absFirst - d.base.leftCm;
      } else if (d.kind === "right") {
        next.rightCm = clamp(
          d.base.rightCm - dxCm,
          0,
          max - d.base.leftCm
        );
      }

      setIndents(next);
      const root = editorRef.current;
      if (root) applyWordParaIndents(root, next);
    }

    function onUp() {
      if (!drag.current) return;
      drag.current = null;
      onChange();
      syncFromSelection();
    }

    window.addEventListener("pointermove", onMove, { passive: false });
    window.addEventListener("pointerup", onUp);
    window.addEventListener("pointercancel", onUp);
    return () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onUp);
    };
  }, [contentPx, contentWidthCm, editorRef, onChange, syncFromSelection]);

  function startDrag(kind: DragKind, e: ReactPointerEvent) {
    e.preventDefault();
    e.stopPropagation();
    keepWordFocus(e);
    drag.current = {
      kind,
      startX: e.clientX,
      base: { ...indents },
    };
  }

  const ticks: number[] = [];
  const maxTick = Math.floor(contentWidthCm);
  for (let i = 0; i <= maxTick; i++) ticks.push(i);

  const leftAbs = indents.leftCm;
  const firstAbs = indents.leftCm + indents.firstLineCm;
  const rightAbs = contentWidthCm - indents.rightCm;

  const leftPx = pagePadLeftPx + cmToPx(leftAbs, contentPx, contentWidthCm);
  const firstPx = pagePadLeftPx + cmToPx(firstAbs, contentPx, contentWidthCm);
  const rightPx = pagePadLeftPx + cmToPx(rightAbs, contentPx, contentWidthCm);

  return (
    <div
      className="word-studio-ruler word-studio-chrome relative mb-0 select-none border border-b-0 border-[#bbb] bg-[#e9e9e9]"
      style={{ height: 14 }}
      onPointerDown={keepWordFocus}
      onMouseDown={keepWordFocus}
      title="Régua — arraste os marcadores para recuar o parágrafo"
    >
      <div ref={trackRef} className="relative h-full w-full">
        {/* margem esquerda */}
        <div
          className="absolute inset-y-0 left-0 bg-[#d7d7d7]"
          style={{ width: pagePadLeftPx }}
        />
        {/* área útil */}
        <div
          className="absolute inset-y-0 bg-white"
          style={{ left: pagePadLeftPx, right: pagePadRightPx }}
        >
          {ticks.map((cm) => {
            const x = cmToPx(cm, contentPx, contentWidthCm);
            return (
              <div key={cm} className="absolute inset-y-0" style={{ left: x }}>
                <span className="absolute bottom-0 left-0 h-[3px] w-px bg-[#888]" />
                {cm > 0 && (
                  <span className="absolute left-0.5 top-px text-[6px] leading-none text-[#555]">
                    {cm}
                  </span>
                )}
                {[0.25, 0.5, 0.75].map((f) => {
                  if (cm + f > contentWidthCm) return null;
                  const sx = cmToPx(f, contentPx, contentWidthCm);
                  const h = f === 0.5 ? 3 : 2;
                  return (
                    <span
                      key={f}
                      className="absolute bottom-0 w-px bg-[#aaa]"
                      style={{ left: sx, height: h }}
                    />
                  );
                })}
              </div>
            );
          })}
        </div>
        {/* margem direita */}
        <div
          className="absolute inset-y-0 right-0 bg-[#d7d7d7]"
          style={{ width: pagePadRightPx }}
        />

        {/* Marcador: primeira linha (triângulo invertido) */}
        <button
          type="button"
          aria-label="Recuo da primeira linha"
          title="Recuo da primeira linha"
          className="absolute z-20 -translate-x-1/2"
          style={{ left: firstPx, top: 0 }}
          onPointerDown={(e) => startDrag("first", e)}
        >
          <FirstLineMarker />
        </button>

        {/* Marcador: recuo à esquerda / deslocado (triângulo + base) */}
        <button
          type="button"
          aria-label="Recuo à esquerda"
          title="Recuo à esquerda (corpo do parágrafo)"
          className="absolute z-10 -translate-x-1/2"
          style={{ left: leftPx, top: 5 }}
          onPointerDown={(e) => startDrag("hanging", e)}
        >
          <HangingMarker />
        </button>
        <button
          type="button"
          aria-label="Mover recuo esquerdo"
          title="Mover recuos esquerdos juntos"
          className="absolute z-[11] -translate-x-1/2"
          style={{ left: leftPx, top: 10 }}
          onPointerDown={(e) => startDrag("left", e)}
        >
          <LeftBaseMarker />
        </button>

        {/* Marcador: recuo à direita */}
        <button
          type="button"
          aria-label="Recuo à direita"
          title="Recuo à direita"
          className="absolute z-10 -translate-x-1/2"
          style={{ left: rightPx, top: 5 }}
          onPointerDown={(e) => startDrag("right", e)}
        >
          <RightMarker />
        </button>
      </div>
    </div>
  );
}

function FirstLineMarker() {
  return (
    <svg width="9" height="6" viewBox="0 0 12 9" aria-hidden>
      <path d="M6 9L0 0h12z" fill="#fff" stroke="#555" strokeWidth="1" />
    </svg>
  );
}

function HangingMarker() {
  return (
    <svg width="9" height="5" viewBox="0 0 12 8" aria-hidden>
      <path d="M6 0L12 8H0z" fill="#fff" stroke="#555" strokeWidth="1" />
    </svg>
  );
}

function LeftBaseMarker() {
  return (
    <svg width="9" height="3" viewBox="0 0 12 5" aria-hidden>
      <rect
        x="0.5"
        y="0.5"
        width="11"
        height="4"
        fill="#fff"
        stroke="#555"
        strokeWidth="1"
      />
    </svg>
  );
}

function RightMarker() {
  return (
    <svg width="9" height="5" viewBox="0 0 12 8" aria-hidden>
      <path d="M6 0L12 8H0z" fill="#fff" stroke="#555" strokeWidth="1" />
    </svg>
  );
}
