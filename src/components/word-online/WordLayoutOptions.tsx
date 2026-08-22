"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import {
  applyWordObjAnchor,
  applyWordObjectWrap,
  readWordObjAnchor,
  readWordObjWrap,
  type WordImgWrap,
  type WordObjAnchor,
} from "@/lib/simulator/word-edit";
import { keepWordFocus } from "@/components/word-online/WordRibbonChrome";

type LayoutIconId =
  | "inline"
  | "square"
  | "tight"
  | "through"
  | "top"
  | "behind"
  | "front";

const WRAP_BY_ICON: Record<LayoutIconId, WordImgWrap> = {
  inline: "inline",
  square: "left",
  tight: "justa",
  through: "through",
  top: "top",
  behind: "behind",
  front: "front",
};

function iconFromWrap(wrap: WordImgWrap): LayoutIconId {
  if (wrap === "inline") return "inline";
  if (wrap === "left" || wrap === "right") return "square";
  if (wrap === "justa" || wrap === "justa-right") return "tight";
  if (wrap === "through") return "through";
  if (wrap === "top") return "top";
  if (wrap === "behind") return "behind";
  return "front";
}

export function WordLayoutOptionsButton({
  target,
  onChange,
  boxTop,
  boxRight,
}: {
  target: HTMLElement;
  onChange: () => void;
  /** Posição do canto superior direito do objeto (viewport). */
  boxTop: number;
  boxRight: number;
}) {
  const [open, setOpen] = useState(false);
  const panelRef = useRef<HTMLDivElement>(null);
  const wrap = readWordObjWrap(target);
  const anchor = readWordObjAnchor(target);
  const active = iconFromWrap(wrap);

  useEffect(() => {
    if (!open) return;
    function close(e: MouseEvent) {
      const t = e.target as Node;
      if (panelRef.current?.contains(t)) return;
      if (
        t instanceof Element &&
        t.closest("[data-word-layout-btn]")
      ) {
        return;
      }
      setOpen(false);
    }
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, [open]);

  function pickWrap(id: LayoutIconId) {
    applyWordObjectWrap(target, WRAP_BY_ICON[id]);
    if (id === "front" || id === "behind") {
      /* free */
    } else if (anchor === "page") {
      applyWordObjAnchor(target, "text");
    }
    onChange();
  }

  function pickAnchor(a: WordObjAnchor) {
    applyWordObjAnchor(target, a);
    onChange();
  }

  const btnLeft = Math.min(boxRight + 6, window.innerWidth - 36);
  const btnTop = Math.max(8, boxTop);

  return (
    <>
      <button
        type="button"
        data-word-layout-btn
        data-word-object-handles
        title="Opções de Layout"
        aria-label="Opções de Layout"
        aria-expanded={open}
        className="pointer-events-auto absolute z-30 flex h-7 w-7 items-center justify-center rounded-sm border border-[#2b579a] bg-white shadow-md hover:bg-[#eef3fa]"
        style={{
          position: "fixed",
          left: btnLeft,
          top: btnTop,
          zIndex: 72,
        }}
        onPointerDown={keepWordFocus}
        onMouseDown={keepWordFocus}
        onClick={(e) => {
          e.stopPropagation();
          setOpen((v) => !v);
        }}
      >
        <LayoutTriggerIcon />
      </button>

      {open ? (
        <div
          ref={panelRef}
          data-word-object-handles
          data-word-layout-panel
          className="pointer-events-auto fixed z-[73] w-[13.5rem] rounded-sm border border-[#c5c5c5] bg-white shadow-xl"
          style={{
            left: Math.min(btnLeft, window.innerWidth - 230),
            top: Math.min(btnTop + 32, window.innerHeight - 320),
          }}
          onPointerDown={keepWordFocus}
          onMouseDown={keepWordFocus}
        >
          <div className="flex items-center justify-between border-b border-[#e5e5e5] px-2.5 py-1.5">
            <p className="text-[12px] font-semibold text-[#2b579a]">
              Opções de Layout
            </p>
            <button
              type="button"
              className="flex h-5 w-5 items-center justify-center text-[#666] hover:bg-[#eee]"
              aria-label="Fechar"
              onClick={() => setOpen(false)}
            >
              ×
            </button>
          </div>

          <div className="px-2.5 pb-2 pt-2">
            <p className="mb-1 text-[10px] font-bold text-[#555]">
              Alinhado com o Texto
            </p>
            <div className="mb-2 flex gap-1">
              <LayoutPick
                active={active === "inline"}
                title="Alinhado com o Texto"
                onClick={() => pickWrap("inline")}
              >
                <IconInline />
              </LayoutPick>
            </div>

            <p className="mb-1 text-[10px] font-bold text-[#555]">
              Com Disposição do Texto
            </p>
            <div className="mb-2 grid grid-cols-3 gap-1">
              {(
                [
                  ["square", "Quadrado", IconSquare],
                  ["tight", "Justo", IconTight],
                  ["through", "Através", IconThrough],
                  ["top", "Superior e Inferior", IconTopBottom],
                  ["behind", "Atrás do Texto", IconBehind],
                  ["front", "Em Frente ao Texto", IconFront],
                ] as const
              ).map(([id, title, Icon]) => (
                <LayoutPick
                  key={id}
                  active={active === id}
                  title={title}
                  onClick={() => pickWrap(id)}
                >
                  <Icon />
                </LayoutPick>
              ))}
            </div>

            <div className="space-y-1.5 border-t border-[#eee] pt-2">
              <label className="flex items-start gap-2 text-[11px] text-[#222]">
                <input
                  type="radio"
                  name="word-layout-anchor"
                  checked={anchor === "text"}
                  onChange={() => pickAnchor("text")}
                  className="mt-0.5"
                />
                <span>Mover com o texto</span>
              </label>
              <label className="flex items-start gap-2 text-[11px] text-[#222]">
                <input
                  type="radio"
                  name="word-layout-anchor"
                  checked={anchor === "page"}
                  onChange={() => pickAnchor("page")}
                  className="mt-0.5"
                />
                <span>Corrigir a posição na página</span>
              </label>
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}

function LayoutPick({
  active,
  title,
  onClick,
  children,
}: {
  active: boolean;
  title: string;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      title={title}
      onPointerDown={keepWordFocus}
      onMouseDown={keepWordFocus}
      onClick={onClick}
      className={`flex h-11 w-full items-center justify-center rounded border ${
        active
          ? "border-[#2b579a] bg-[#e8eef7] ring-1 ring-[#2b579a]"
          : "border-transparent hover:border-[#bbb] hover:bg-[#f5f5f5]"
      }`}
    >
      {children}
    </button>
  );
}

function LayoutTriggerIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 20 20" aria-hidden>
      <rect x="1" y="1" width="18" height="18" fill="#fff" stroke="#2b579a" />
      <path d="M3 5h14M3 9h5M12 9h5M3 13h14M3 17h8" stroke="#5b9bd5" strokeWidth="1.2" />
      <path d="M9 7.5a3.5 3.5 0 013.5 3.5H9z" fill="#222" />
    </svg>
  );
}

function lines(y: number[], color = "#5b9bd5") {
  return y.map((yy) => (
    <path
      key={yy}
      d={`M2 ${yy}h16`}
      stroke={color}
      strokeWidth="1.2"
      strokeLinecap="round"
    />
  ));
}

function IconInline() {
  return (
    <svg width="28" height="28" viewBox="0 0 28 28" aria-hidden>
      {lines([6, 22])}
      <path d="M8 10h12v8H8z" fill="none" stroke="#222" />
      <path d="M10 14a4 4 0 014-4v8a4 4 0 01-4-4z" fill="#222" />
    </svg>
  );
}

function IconSquare() {
  return (
    <svg width="28" height="28" viewBox="0 0 28 28" aria-hidden>
      {lines([5, 9, 19, 23])}
      <path d="M9 11h10v6H9z" fill="none" stroke="#222" />
      <path d="M11 14a3.5 3.5 0 013.5-3.5v7A3.5 3.5 0 0111 14z" fill="#222" />
    </svg>
  );
}

function IconTight() {
  return (
    <svg width="28" height="28" viewBox="0 0 28 28" aria-hidden>
      <path d="M2 5h7M19 5h7M2 9h6M20 9h6M2 19h6M20 19h6M2 23h7M19 23h7" stroke="#5b9bd5" strokeWidth="1.2" />
      <path d="M10 10h8v8h-8z" fill="none" stroke="#222" />
      <path d="M12 14a3 3 0 013-3v6a3 3 0 01-3-3z" fill="#222" />
    </svg>
  );
}

function IconThrough() {
  return (
    <svg width="28" height="28" viewBox="0 0 28 28" aria-hidden>
      <path d="M2 5h24M2 9h7M19 9h7M2 14h6M20 14h6M2 19h7M19 19h7M2 23h24" stroke="#5b9bd5" strokeWidth="1.2" />
      <path d="M10 10h8v8h-8z" fill="none" stroke="#222" />
      <path d="M12 14a3 3 0 013-3v6a3 3 0 01-3-3z" fill="#222" />
    </svg>
  );
}

function IconTopBottom() {
  return (
    <svg width="28" height="28" viewBox="0 0 28 28" aria-hidden>
      {lines([5, 9, 19, 23])}
      <path d="M8 11h12v6H8z" fill="none" stroke="#222" />
      <path d="M10 14a4 4 0 014-4v8a4 4 0 01-4-4z" fill="#222" />
    </svg>
  );
}

function IconBehind() {
  return (
    <svg width="28" height="28" viewBox="0 0 28 28" aria-hidden>
      <path d="M9 11h10v6H9z" fill="none" stroke="#999" />
      <path d="M11 14a3.5 3.5 0 013.5-3.5v7A3.5 3.5 0 0111 14z" fill="#bbb" />
      {lines([5, 9, 14, 19, 23], "#2b579a")}
    </svg>
  );
}

function IconFront() {
  return (
    <svg width="28" height="28" viewBox="0 0 28 28" aria-hidden>
      {lines([5, 9, 14, 19, 23])}
      <path d="M9 11h10v6H9z" fill="#fff" stroke="#222" />
      <path d="M11 14a3.5 3.5 0 013.5-3.5v7A3.5 3.5 0 0111 14z" fill="#222" />
    </svg>
  );
}
