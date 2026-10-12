"use client";

import { useEffect, useId, useRef, useState } from "react";

interface OnlineStatusDotProps {
  online?: boolean;
  size?: "sm" | "md";
  className?: string;
  /** Se true, clique mostra o rótulo Online/Offline. */
  interactive?: boolean;
  labelSide?: "right" | "left" | "top" | "bottom";
}

export function OnlineStatusDot({
  online = false,
  size = "sm",
  className = "",
  interactive = false,
  labelSide = "right",
}: OnlineStatusDotProps) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLSpanElement>(null);
  const labelId = useId();
  const dim = size === "sm" ? "h-2.5 w-2.5" : "h-3 w-3";
  const label = online ? "Online" : "Offline";

  useEffect(() => {
    if (!open) return;
    function onDocPointer(e: PointerEvent) {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false);
    }
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") setOpen(false);
    }
    document.addEventListener("pointerdown", onDocPointer);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onDocPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const labelPos =
    labelSide === "left"
      ? "right-full top-1/2 mr-1.5 -translate-y-1/2"
      : labelSide === "top"
        ? "bottom-full left-1/2 mb-1.5 -translate-x-1/2"
        : labelSide === "bottom"
          ? "top-full left-1/2 mt-1.5 -translate-x-1/2"
          : "left-full top-1/2 ml-1.5 -translate-y-1/2";

  const dotClass = `${dim} shrink-0 rounded-full ${
    online ? "bg-green-400" : "bg-zinc-500"
  }`;

  if (!interactive) {
    return (
      <span
        className={`${dotClass} ${className}`}
        title={label}
        aria-label={label}
      />
    );
  }

  return (
    <span ref={rootRef} className={`relative inline-flex shrink-0 ${className}`}>
      <button
        type="button"
        className={`${dotClass} focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-400/50`}
        aria-label={label}
        aria-expanded={open}
        aria-controls={open ? labelId : undefined}
        title={label}
        onClick={(e) => {
          e.preventDefault();
          e.stopPropagation();
          setOpen((v) => !v);
        }}
        onPointerDown={(e) => e.stopPropagation()}
      />
      {open ? (
        <span
          id={labelId}
          role="tooltip"
          className={`absolute z-30 whitespace-nowrap rounded-md border border-green-500/35 bg-surface-elevated px-2 py-0.5 text-[11px] font-bold text-green-200 shadow-lg ${labelPos}`}
        >
          {label}
        </span>
      ) : null}
    </span>
  );
}
