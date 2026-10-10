"use client";

import { useEffect, useId, useRef, useState } from "react";
import Image from "next/image";
import type { UserRole } from "@/types/database";

/** Asset do selo — contas com role teacher (cadastro como professor). */
export const TEACHER_VERIFIED_ICON = "/badges/verificado-professor.png";

/** Asset do selo — contas admin (ex.: username 67). */
export const ADMIN_VERIFIED_ICON = "/badges/verificado-admin.png";

/** Conta criada como professor (escolheu o próprio nome no cadastro). */
export function isTeacherAccount(role?: UserRole | string | null): boolean {
  return role === "teacher";
}

/** Conta admin — selo A verificado. */
export function isAdminAccount(role?: UserRole | string | null): boolean {
  return role === "admin";
}

export function hasVerifiedRoleBadge(role?: UserRole | string | null): boolean {
  return isTeacherAccount(role) || isAdminAccount(role);
}

type VerifiedKind = "teacher" | "admin";

const VERIFIED: Record<
  VerifiedKind,
  { icon: string; label: string; ring: string; tip: string; /** Zoom no glyph (A tem mais margem que o P). */ scale: number }
> = {
  teacher: {
    icon: TEACHER_VERIFIED_ICON,
    label: "Professor",
    ring: "focus-visible:ring-amber-400/60",
    tip: "border-amber-500/35 text-amber-200",
    scale: 1,
  },
  admin: {
    icon: ADMIN_VERIFIED_ICON,
    label: "Administrador",
    ring: "focus-visible:ring-sky-400/60",
    tip: "border-sky-500/35 text-sky-200",
    // PNG do A tem margem preta maior; ~1.28 alinha o glyph ao P dourado.
    scale: 1.28,
  },
};

interface RoleVerifiedBadgeProps {
  kind: VerifiedKind;
  size?: number;
  className?: string;
  /** Posição do rótulo ao clicar. */
  labelSide?: "right" | "left" | "top" | "bottom";
}

function RoleVerifiedBadge({
  kind,
  size = 18,
  className = "",
  labelSide = "right",
}: RoleVerifiedBadgeProps) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLSpanElement>(null);
  const labelId = useId();
  const meta = VERIFIED[kind];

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

  return (
    <span ref={rootRef} className={`relative inline-flex shrink-0 ${className}`}>
      <button
        type="button"
        className={`inline-flex items-center justify-center rounded-sm focus-visible:outline-none focus-visible:ring-2 ${meta.ring}`}
        style={{ width: size, height: size }}
        aria-label={meta.label}
        aria-expanded={open}
        aria-controls={open ? labelId : undefined}
        title={meta.label}
        onClick={(e) => {
          e.preventDefault();
          e.stopPropagation();
          setOpen((v) => !v);
        }}
        onPointerDown={(e) => e.stopPropagation()}
      >
        <Image
          src={meta.icon}
          alt=""
          width={size}
          height={size}
          className="h-full w-full object-contain drop-shadow-[0_1px_2px_rgba(0,0,0,0.55)]"
          style={
            meta.scale !== 1
              ? { transform: `scale(${meta.scale})`, transformOrigin: "center" }
              : undefined
          }
          unoptimized
        />
      </button>
      {open ? (
        <span
          id={labelId}
          role="tooltip"
          className={`absolute z-30 whitespace-nowrap rounded-md border bg-surface-elevated px-2 py-0.5 text-[11px] font-bold shadow-lg ${meta.tip} ${labelPos}`}
        >
          {meta.label}
        </span>
      ) : null}
    </span>
  );
}

interface TeacherVerifiedBadgeProps {
  size?: number;
  className?: string;
  labelSide?: "right" | "left" | "top" | "bottom";
}

/**
 * Miniatura do verificado de professor.
 * Clique (sem navegar) exibe a palavra "Professor".
 */
export function TeacherVerifiedBadge(props: TeacherVerifiedBadgeProps) {
  return <RoleVerifiedBadge kind="teacher" {...props} />;
}

/**
 * Miniatura do verificado de administrador (ícone A).
 * Clique exibe "Administrador".
 */
export function AdminVerifiedBadge(props: TeacherVerifiedBadgeProps) {
  return <RoleVerifiedBadge kind="admin" {...props} />;
}

/** Selo certo para teacher ou admin; null para aluno. */
export function VerifiedRoleBadge({
  role,
  size = 18,
  className = "",
  labelSide = "right",
}: TeacherVerifiedBadgeProps & { role?: UserRole | string | null }) {
  if (isAdminAccount(role)) {
    return (
      <AdminVerifiedBadge size={size} className={className} labelSide={labelSide} />
    );
  }
  if (isTeacherAccount(role)) {
    return (
      <TeacherVerifiedBadge size={size} className={className} labelSide={labelSide} />
    );
  }
  return null;
}
