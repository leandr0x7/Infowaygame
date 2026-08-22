"use client";

import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
} from "react";
import { createPortal } from "react-dom";
import { ChevronDown } from "lucide-react";

export function keepWordFocus(e: { preventDefault: () => void }) {
  e.preventDefault();
}

export function useRibbonMenu<T extends string>() {
  const [open, setOpen] = useState<T | null>(null);
  const box = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    function close(e: MouseEvent) {
      const t = e.target as Node;
      if (box.current?.contains(t)) return;
      if (
        t instanceof Element &&
        t.closest("[data-word-ribbon-menu]")
      ) {
        return;
      }
      setOpen(null);
    }
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, [open]);

  return { open, setOpen, box };
}

export function RibbonBar({
  boxRef,
  children,
}: {
  boxRef: React.RefObject<HTMLDivElement | null>;
  children: ReactNode;
}) {
  return (
    <div
      ref={boxRef}
      className="word-studio-chrome relative z-40 flex shrink-0 items-stretch gap-1 overflow-visible bg-[#f3f3f3] px-2 py-1"
    >
      {children}
    </div>
  );
}

/** Grupo da faixa (rótulo embaixo, como no Word). */
export function RibbonGroup({
  label,
  children,
}: {
  label: string;
  children: ReactNode;
}) {
  return (
    <div className="flex shrink-0 flex-col items-center justify-end gap-0.5 px-0.5">
      <div className="flex items-stretch gap-0.5">{children}</div>
      <span className="max-w-[5.5rem] truncate text-center text-[9px] font-semibold uppercase tracking-wide text-[#666]">
        {label}
      </span>
    </div>
  );
}

export function RibbonDivider() {
  return <span className="mx-0.5 my-1 w-px shrink-0 self-stretch bg-[#d0d0d0]" />;
}

export function SetupBtn({
  label,
  open,
  stacked,
  onClick,
  children,
  compact,
  shortLabel,
}: {
  label: string;
  open: boolean;
  stacked?: boolean;
  onClick: () => void;
  children: ReactNode;
  /** Botão menor para caber no mobile. */
  compact?: boolean;
  /** Rótulo curto no mobile (ex.: "Caixa" em vez de "Caixa de Texto"). */
  shortLabel?: string;
}) {
  return (
    <button
      type="button"
      onPointerDown={keepWordFocus}
      onMouseDown={keepWordFocus}
      onClick={onClick}
      aria-expanded={open}
      className={`flex items-center rounded-md text-[#2b579a] hover:bg-[#e6e6e6] ${
        stacked
          ? compact
            ? "h-full min-w-[3.2rem] max-w-[4.6rem] flex-col justify-center gap-0.5 px-1 py-0.5 sm:min-w-[3.4rem] sm:max-w-none"
            : "h-full min-w-[4.2rem] flex-col justify-center gap-0.5 px-1.5 py-0.5"
          : "h-7 w-full gap-1.5 px-1.5 py-0.5"
      } ${open ? "bg-[#c5d3e8]" : ""}`}
    >
      {children}
      <span
        className={`flex items-center gap-0.5 font-semibold leading-none text-[#333] ${
          stacked ? "flex-col text-[9px] sm:text-[10px]" : "text-[10px]"
        }`}
      >
        {shortLabel ? (
          <>
            <span className="max-w-[4.2rem] truncate text-center sm:hidden">
              {shortLabel}
            </span>
            <span className="hidden max-w-[4.2rem] truncate text-center sm:inline">
              {label}
            </span>
          </>
        ) : (
          <span className="max-w-[4.2rem] truncate text-center">{label}</span>
        )}
        <ChevronDown size={10} className="text-[#555]" />
      </span>
    </button>
  );
}

export function Menu({
  children,
  wide,
  side = "left",
  scroll,
  minWidthClass,
}: {
  children: ReactNode;
  wide?: boolean;
  side?: "left" | "right";
  scroll?: boolean;
  minWidthClass?: string;
}) {
  const anchorRef = useRef<HTMLSpanElement>(null);
  const [style, setStyle] = useState<CSSProperties>({
    position: "fixed",
    top: 0,
    left: 0,
    visibility: "hidden",
    zIndex: 80,
  });

  useLayoutEffect(() => {
    const wrap = anchorRef.current?.parentElement;
    if (!wrap) return;

    function place() {
      const r = wrap!.getBoundingClientRect();
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const maxW = Math.min(vw - 16, 360);
      const top = Math.min(r.bottom + 4, vh - 24);
      const next: CSSProperties = {
        position: "fixed",
        top,
        zIndex: 80,
        visibility: "visible",
        maxWidth: maxW,
        maxHeight: `min(62vh, ${Math.max(160, vh - top - 12)}px)`,
      };
      if (side === "right") {
        next.right = Math.max(8, vw - r.right);
        next.left = "auto";
      } else {
        next.left = Math.max(8, Math.min(r.left, vw - maxW - 8));
        next.right = "auto";
      }
      setStyle(next);
    }

    place();
    window.addEventListener("resize", place);
    window.addEventListener("scroll", place, true);
    return () => {
      window.removeEventListener("resize", place);
      window.removeEventListener("scroll", place, true);
    };
  }, [side, children]);

  const menu = (
    <div
      data-word-ribbon-menu
      className={`overflow-x-hidden rounded-md border border-[#c5c5c5] bg-white py-1 shadow-xl ${
        minWidthClass
          ? minWidthClass
          : wide
            ? "min-w-[min(14rem,92vw)]"
            : "min-w-[min(12.5rem,92vw)]"
      } ${scroll ? "overflow-y-auto" : "overflow-y-auto"}`}
      style={style}
    >
      {children}
    </div>
  );

  return (
    <>
      <span ref={anchorRef} className="pointer-events-none absolute inset-0" aria-hidden />
      {typeof document !== "undefined"
        ? createPortal(menu, document.body)
        : null}
    </>
  );
}

export function MenuItem({
  children,
  active,
  onClick,
  icon,
}: {
  children: ReactNode;
  active?: boolean;
  onClick: () => void;
  icon?: ReactNode;
}) {
  return (
    <button
      type="button"
      onPointerDown={keepWordFocus}
      onMouseDown={keepWordFocus}
      onClick={onClick}
      className={`flex w-full items-center gap-2 px-2.5 py-1.5 text-left text-xs ${
        active
          ? "bg-[#c5d3e8] font-semibold text-[#1b4f8a]"
          : "text-[#333] hover:bg-[#eee]"
      }`}
    >
      {icon ? (
        <span className="flex h-5 w-5 shrink-0 items-center justify-center text-[#2b579a]">
          {icon}
        </span>
      ) : null}
      <span className="min-w-0 flex-1 leading-snug">{children}</span>
    </button>
  );
}
