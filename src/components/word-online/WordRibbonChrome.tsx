"use client";

import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
  type RefObject,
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
  boxRef: RefObject<HTMLDivElement | null>;
  children: ReactNode;
}) {
  return (
    <div
      ref={boxRef}
      className="word-studio-chrome relative z-40 flex w-full min-w-0 max-w-full shrink-0 flex-col bg-[#f3f3f3] px-2 py-1"
    >
      {children}
    </div>
  );
}

const TOOLS_SCROLL_CLASS =
  "flex min-w-0 items-stretch gap-0.5 overflow-x-auto overflow-y-hidden overscroll-x-contain pb-0.5 touch-pan-x [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden";

/**
 * Barra de rolagem horizontal estilo clássico (setas + trilho + polegar).
 * No mobile, indica que há mais ferramentas escondidas à esquerda/direita.
 */
export function RibbonHScrollBar({
  scrollRef,
}: {
  scrollRef: RefObject<HTMLElement | null>;
}) {
  const trackRef = useRef<HTMLDivElement>(null);
  const [max, setMax] = useState(0);
  const [scrollLeft, setScrollLeft] = useState(0);
  const [clientW, setClientW] = useState(0);
  const [scrollW, setScrollW] = useState(0);
  const [trackW, setTrackW] = useState(0);
  const drag = useRef<{ startX: number; startScroll: number } | null>(null);

  const sync = () => {
    const node = scrollRef.current;
    if (!node) return;
    const nextMax = Math.max(0, node.scrollWidth - node.clientWidth);
    setMax(nextMax);
    setScrollLeft(node.scrollLeft);
    setClientW(node.clientWidth);
    setScrollW(node.scrollWidth);
    const track = trackRef.current;
    if (track) {
      const w = track.clientWidth;
      if (w > 0) setTrackW(w);
    }
  };

  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    sync();
    const onScroll = () => sync();
    el.addEventListener("scroll", onScroll, { passive: true });
    const ro = new ResizeObserver(() => sync());
    ro.observe(el);
    // Conteúdo interno (ícones) muda largura após o 1º paint
    const mo = new MutationObserver(() => sync());
    mo.observe(el, { childList: true, subtree: true, attributes: true });
    window.addEventListener("resize", sync);
    const t = window.setTimeout(sync, 50);
    const t2 = window.setTimeout(sync, 200);
    return () => {
      el.removeEventListener("scroll", onScroll);
      ro.disconnect();
      mo.disconnect();
      window.removeEventListener("resize", sync);
      window.clearTimeout(t);
      window.clearTimeout(t2);
    };
  }, [scrollRef]);

  useLayoutEffect(() => {
    if (max <= 8) return;
    const track = trackRef.current;
    if (!track) return;
    const w = track.clientWidth;
    if (w > 0) setTrackW(w);
  }, [max, clientW, scrollW]);

  function setScrollLeftTo(next: number) {
    const el = scrollRef.current;
    if (!el) return;
    const capped = Math.max(0, Math.min(el.scrollWidth - el.clientWidth, next));
    el.scrollLeft = capped;
    setScrollLeft(capped);
    setMax(Math.max(0, el.scrollWidth - el.clientWidth));
  }

  function scrollByDir(dx: number) {
    const el = scrollRef.current;
    if (!el) return;
    const step = Math.max(80, Math.round(el.clientWidth * 0.45));
    setScrollLeftTo(el.scrollLeft + (dx < 0 ? -step : step));
  }

  function onTrackPointerDown(e: ReactPointerEvent<HTMLDivElement>) {
    if ((e.target as HTMLElement).dataset.thumb === "1") return;
    const el = scrollRef.current;
    const track = trackRef.current;
    if (!el || !track) return;
    e.preventDefault();
    const rect = track.getBoundingClientRect();
    const tw = track.clientWidth || trackW;
    const thumb =
      tw > 0 && scrollW > 0
        ? Math.max(28, Math.min(tw, (clientW / scrollW) * tw))
        : 28;
    const travelLocal = Math.max(1, tw - thumb);
    const x = e.clientX - rect.left - thumb / 2;
    const ratio = Math.max(0, Math.min(1, x / travelLocal));
    setScrollLeftTo(ratio * Math.max(0, el.scrollWidth - el.clientWidth));
  }

  function onThumbPointerDown(e: ReactPointerEvent<HTMLDivElement>) {
    const el = scrollRef.current;
    if (!el) return;
    e.preventDefault();
    e.stopPropagation();
    e.currentTarget.setPointerCapture(e.pointerId);
    drag.current = { startX: e.clientX, startScroll: el.scrollLeft };
  }

  function onThumbPointerMove(e: ReactPointerEvent<HTMLDivElement>) {
    const el = scrollRef.current;
    if (!el || !drag.current) return;
    const tw = trackRef.current?.clientWidth || trackW;
    const thumb =
      tw > 0 && scrollW > 0
        ? Math.max(28, Math.min(tw, (clientW / scrollW) * tw))
        : 28;
    const travelLocal = Math.max(1, tw - thumb);
    const dx = e.clientX - drag.current.startX;
    const maxScroll = Math.max(0, el.scrollWidth - el.clientWidth);
    setScrollLeftTo(
      drag.current.startScroll + (dx / travelLocal) * maxScroll
    );
  }

  function onThumbPointerUp(e: ReactPointerEvent<HTMLDivElement>) {
    drag.current = null;
    try {
      e.currentTarget.releasePointerCapture(e.pointerId);
    } catch {
      /* already released */
    }
  }

  if (max <= 8) return null;

  const measuredTrack = trackW > 0 ? trackW : 1;
  const thumbW = Math.max(
    28,
    Math.min(
      measuredTrack,
      scrollW > 0 ? (clientW / scrollW) * measuredTrack : 28
    )
  );
  const travel = Math.max(0, measuredTrack - thumbW);
  const thumbLeft = max > 0 && travel > 0 ? (scrollLeft / max) * travel : 0;

  return (
    <div
      className="flex h-[15px] w-full shrink-0 items-stretch overflow-hidden border border-[#b8b8b8] bg-[#f0f0f0] sm:hidden"
      role="scrollbar"
      aria-orientation="horizontal"
      aria-valuemin={0}
      aria-valuemax={Math.round(max)}
      aria-valuenow={Math.round(scrollLeft)}
      aria-label="Rolagem das ferramentas"
    >
      <button
        type="button"
        title="Rolar para a esquerda"
        aria-label="Rolar ferramentas para a esquerda"
        onMouseDown={(e) => e.preventDefault()}
        onClick={() => scrollByDir(-1)}
        className="flex w-[15px] shrink-0 items-center justify-center border-r border-[#b8b8b8] bg-[#e8e8e8] text-[#444] active:bg-[#d0d0d0]"
      >
        <span
          className="block h-0 w-0 border-y-[4px] border-r-[5px] border-y-transparent border-r-[#555]"
          aria-hidden
        />
      </button>

      <div
        ref={trackRef}
        className="relative min-w-0 flex-1 bg-[#e4e4e4]"
        onPointerDown={onTrackPointerDown}
      >
        <div
          data-thumb="1"
          className="absolute top-[2px] bottom-[2px] touch-none cursor-grab rounded-full border border-[#888] bg-[#a8a8a8] active:cursor-grabbing active:bg-[#909090]"
          style={{ left: thumbLeft, width: thumbW }}
          onPointerDown={onThumbPointerDown}
          onPointerMove={onThumbPointerMove}
          onPointerUp={onThumbPointerUp}
          onPointerCancel={onThumbPointerUp}
        />
      </div>

      <button
        type="button"
        title="Rolar para a direita"
        aria-label="Rolar ferramentas para a direita"
        onMouseDown={(e) => e.preventDefault()}
        onClick={() => scrollByDir(1)}
        className="flex w-[15px] shrink-0 items-center justify-center border-l border-[#b8b8b8] bg-[#e8e8e8] text-[#444] active:bg-[#d0d0d0]"
      >
        <span
          className="block h-0 w-0 border-y-[4px] border-l-[5px] border-y-transparent border-l-[#555]"
          aria-hidden
        />
      </button>
    </div>
  );
}

/** Faixa rolável no mobile: arrasta para o lado + barra de rolagem horizontal clássica. */
export function RibbonToolsScroll({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  const toolsScrollRef = useRef<HTMLDivElement>(null);

  return (
    <div className={`flex min-w-0 flex-1 flex-col gap-0.5 ${className}`}>
      <div className="relative min-w-0">
        <div ref={toolsScrollRef} className={TOOLS_SCROLL_CLASS}>
          {children}
        </div>
        <p
          className="pointer-events-none absolute inset-y-0 right-0 w-6 bg-gradient-to-l from-[#f3f3f3] to-transparent sm:hidden"
          aria-hidden
        />
      </div>
      <RibbonHScrollBar scrollRef={toolsScrollRef} />
    </div>
  );
}

/** Grupo da faixa (rótulo embaixo, como no Word). No mobile o rótulo some p/ ganhar espaço. */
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
      <span className="hidden max-w-[5.5rem] truncate text-center text-[9px] font-semibold uppercase tracking-wide text-[#666] sm:block">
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
      // Prefere alinhar à esquerda do botão; se não couber, empurra para caber na tela.
      let left = r.left;
      if (left + maxW > vw - 8) left = Math.max(8, vw - maxW - 8);
      if (left < 8) left = 8;
      if (side === "right") {
        // Ancora na direita do botão, mas nunca corta fora da viewport.
        const rightEdge = r.right;
        left = Math.max(8, Math.min(rightEdge - maxW, vw - maxW - 8));
      }
      const next: CSSProperties = {
        position: "fixed",
        top,
        left,
        right: "auto",
        zIndex: 90,
        visibility: "visible",
        maxWidth: maxW,
        maxHeight: `min(62vh, ${Math.max(160, vh - top - 12)}px)`,
      };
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
