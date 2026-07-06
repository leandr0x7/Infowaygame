interface OnlineStatusDotProps {
  online?: boolean;
  size?: "sm" | "md";
  className?: string;
}

export function OnlineStatusDot({
  online = false,
  size = "sm",
  className = "",
}: OnlineStatusDotProps) {
  const dim = size === "sm" ? "h-2 w-2" : "h-2.5 w-2.5";

  return (
    <span
      className={`${dim} shrink-0 rounded-full ring-2 ${
        online
          ? "bg-green-400 ring-green-400/30"
          : "bg-zinc-500 ring-zinc-500/30"
      } ${className}`}
      title={online ? "Online" : "Offline"}
      aria-label={online ? "Online" : "Offline"}
    />
  );
}
