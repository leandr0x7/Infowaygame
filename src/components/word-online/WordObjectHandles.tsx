"use client";

import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
  type PointerEvent as ReactPointerEvent,
} from "react";
import { createPortal } from "react-dom";
import {
  applyWordObjectOffset,
  applyWordObjectSize,
  ensureWordObjectFree,
  readWordObjectSize,
} from "@/lib/simulator/word-edit";
import { WordLayoutOptionsButton } from "@/components/word-online/WordLayoutOptions";

type HandleId =
  | "nw"
  | "n"
  | "ne"
  | "e"
  | "se"
  | "s"
  | "sw"
  | "w";

const HANDLES: { id: HandleId; style: CSSProperties; cursor: string }[] = [
  { id: "nw", style: { left: -5, top: -5 }, cursor: "nwse-resize" },
  { id: "n", style: { left: "50%", top: -5, marginLeft: -5 }, cursor: "ns-resize" },
  { id: "ne", style: { right: -5, top: -5 }, cursor: "nesw-resize" },
  { id: "e", style: { right: -5, top: "50%", marginTop: -5 }, cursor: "ew-resize" },
  { id: "se", style: { right: -5, bottom: -5 }, cursor: "nwse-resize" },
  { id: "s", style: { left: "50%", bottom: -5, marginLeft: -5 }, cursor: "ns-resize" },
  { id: "sw", style: { left: -5, bottom: -5 }, cursor: "nesw-resize" },
  { id: "w", style: { left: -5, top: "50%", marginTop: -5 }, cursor: "ew-resize" },
];

type Box = { left: number; top: number; width: number; height: number };

export function WordObjectHandles({
  target,
  root,
  onChange,
}: {
  target: HTMLElement;
  root: HTMLElement;
  onChange: () => void;
}) {
  const [box, setBox] = useState<Box | null>(null);
  const drag = useRef<
    | {
        kind: "move";
        startX: number;
        startY: number;
        origLeft: number;
        origTop: number;
      }
    | {
        kind: "resize";
        handle: HandleId;
        startX: number;
        startY: number;
        orig: { left: number; top: number; w: number; h: number };
      }
    | null
  >(null);

  function measure() {
    const r = target.getBoundingClientRect();
    if (r.width < 1 || r.height < 1) {
      setBox(null);
      return;
    }
    setBox({
      left: r.left,
      top: r.top,
      width: r.width,
      height: r.height,
    });
  }

  useLayoutEffect(() => {
    measure();
  }, [target]);

  useEffect(() => {
    measure();
    const ro = new ResizeObserver(() => measure());
    ro.observe(target);
    ro.observe(root);
    window.addEventListener("scroll", measure, true);
    window.addEventListener("resize", measure);
    const id = window.setInterval(measure, 250);
    return () => {
      ro.disconnect();
      window.removeEventListener("scroll", measure, true);
      window.removeEventListener("resize", measure);
      window.clearInterval(id);
    };
  }, [target, root]);

  useEffect(() => {
    function onMove(e: PointerEvent) {
      const d = drag.current;
      if (!d) return;
      e.preventDefault();
      if (d.kind === "move") {
        const dx = e.clientX - d.startX;
        const dy = e.clientY - d.startY;
        applyWordObjectOffset(root, target, d.origLeft + dx, d.origTop + dy);
        measure();
        return;
      }
      const dx = e.clientX - d.startX;
      const dy = e.clientY - d.startY;
      let { left, top, w, h } = d.orig;
      const handle = d.handle;
      if (handle.includes("e")) w = d.orig.w + dx;
      if (handle.includes("w")) {
        w = d.orig.w - dx;
        left = d.orig.left + dx;
      }
      if (handle.includes("s")) h = d.orig.h + dy;
      if (handle.includes("n")) {
        h = d.orig.h - dy;
        top = d.orig.top + dy;
      }
      w = Math.max(24, w);
      h = Math.max(16, h);
      ensureWordObjectFree(root, target);
      applyWordObjectOffset(root, target, left, top);
      applyWordObjectSize(target, w, h);
      measure();
    }

    function onUp() {
      if (!drag.current) return;
      drag.current = null;
      onChange();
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
  }, [target, root, onChange]);

  if (!box || typeof document === "undefined") return null;

  function startMove(e: ReactPointerEvent) {
    e.preventDefault();
    e.stopPropagation();
    ensureWordObjectFree(root, target);
    const left = Number.parseFloat(target.style.left) || 0;
    const top = Number.parseFloat(target.style.top) || 0;
    drag.current = {
      kind: "move",
      startX: e.clientX,
      startY: e.clientY,
      origLeft: left,
      origTop: top,
    };
  }

  function startResize(handle: HandleId, e: ReactPointerEvent) {
    e.preventDefault();
    e.stopPropagation();
    ensureWordObjectFree(root, target);
    const size = readWordObjectSize(target);
    const left = Number.parseFloat(target.style.left) || 0;
    const top = Number.parseFloat(target.style.top) || 0;
    drag.current = {
      kind: "resize",
      handle,
      startX: e.clientX,
      startY: e.clientY,
      orig: { left, top, w: size.w, h: size.h },
    };
  }

  return createPortal(
    <div
      data-word-object-handles
      className="pointer-events-none"
      style={{
        position: "fixed",
        left: box.left,
        top: box.top,
        width: box.width,
        height: box.height,
        zIndex: 70,
      }}
    >
      <div
        className="pointer-events-auto absolute inset-0 cursor-move border-2 border-[#2b579a]"
        style={{ background: "transparent" }}
        onPointerDown={startMove}
        title="Arrastar para mover"
      />
      {HANDLES.map((h) => (
        <button
          key={h.id}
          type="button"
          aria-label={`Redimensionar ${h.id}`}
          title="Redimensionar"
          className="pointer-events-auto absolute h-[10px] w-[10px] rounded-full border-2 border-[#2b579a] bg-white shadow-sm"
          style={{ ...h.style, cursor: h.cursor, zIndex: 2 }}
          onPointerDown={(e) => startResize(h.id, e)}
        />
      ))}
      <WordLayoutOptionsButton
        target={target}
        onChange={onChange}
        boxTop={box.top}
        boxRight={box.left + box.width}
      />
    </div>,
    document.body
  );
}
