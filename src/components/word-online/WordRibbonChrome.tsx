"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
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
      if (!box.current?.contains(e.target as Node)) setOpen(null);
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
      className="word-studio-chrome relative z-30 flex shrink-0 items-stretch gap-1 overflow-visible bg-[#f3f3f3] px-2 py-1"
    >
      {children}
    </div>
  );
}

export function SetupBtn({
  label,
  open,
  stacked,
  onClick,
  children,
}: {
  label: string;
  open: boolean;
  stacked?: boolean;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      onPointerDown={keepWordFocus}
      onMouseDown={keepWordFocus}
      onClick={onClick}
      aria-expanded={open}
      className={`flex items-center rounded-md px-1.5 py-0.5 text-[#2b579a] hover:bg-[#e6e6e6] ${
        stacked
          ? "h-full min-w-[4.5rem] flex-col justify-center gap-0.5"
          : "h-7 w-full gap-1.5"
      } ${open ? "bg-[#c5d3e8]" : ""}`}
    >
      {children}
      <span
        className={`flex items-center gap-0.5 text-[10px] font-semibold leading-none text-[#333] ${
          stacked ? "flex-col" : ""
        }`}
      >
        {label}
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
}: {
  children: ReactNode;
  wide?: boolean;
  side?: "left" | "right";
  scroll?: boolean;
}) {
  return (
    <div
      className={`absolute z-50 mt-1 rounded-md border border-[#c5c5c5] bg-white py-1 shadow-xl ${
        side === "right" ? "right-0" : "left-0"
      } ${wide ? "min-w-[14rem]" : "min-w-[12.5rem]"} ${
        scroll ? "max-h-[min(58vh,22rem)] overflow-y-auto" : ""
      }`}
    >
      {children}
    </div>
  );
}

export function MenuItem({
  children,
  active,
  onClick,
}: {
  children: ReactNode;
  active?: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onPointerDown={keepWordFocus}
      onMouseDown={keepWordFocus}
      onClick={onClick}
      className={`block w-full px-3 py-1.5 text-left text-xs ${
        active
          ? "bg-[#c5d3e8] font-semibold text-[#1b4f8a]"
          : "text-[#333] hover:bg-[#eee]"
      }`}
    >
      {children}
    </button>
  );
}
