import Link from "next/link";
import { ArrowLeft } from "@/lib/icons/game";

interface BackLinkProps {
  href: string;
  label?: string;
  className?: string;
}

export function BackLink({
  href,
  label = "Voltar",
  className = "",
}: BackLinkProps) {
  return (
    <Link
      href={href}
      className={`inline-flex items-center gap-1.5 min-w-[10rem] py-3 pr-8 text-sm text-muted hover:text-accent transition-colors ${className}`}
    >
      <ArrowLeft size={16} />
      {label}
    </Link>
  );
}
