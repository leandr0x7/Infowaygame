"use client";

import Link from "next/link";

interface ComputadorBackLinkProps {
  href?: string;
  label?: string;
}

export function ComputadorBackLink({
  href = "/aprender/computador",
  label = "Computador Online",
}: ComputadorBackLinkProps) {
  return (
    <Link
      href={href}
      className="inline-flex items-center gap-1.5 text-sm text-muted hover:text-sky-400 transition-colors"
    >
      ← {label}
    </Link>
  );
}
