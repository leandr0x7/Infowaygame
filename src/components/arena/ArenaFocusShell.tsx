"use client";

import type { ReactNode } from "react";

interface ArenaFocusShellProps {
  active: boolean;
  children: ReactNode;
}

/** Fullscreen wrapper during competitive match — hides distractions via AppShell + local layout */
export function ArenaFocusShell({ active, children }: ArenaFocusShellProps) {
  if (!active) return <>{children}</>;

  return (
    <div className="fixed inset-0 z-40 flex flex-col overflow-y-auto bg-background">
      <div className="safe-top mx-auto flex w-full max-w-lg flex-1 flex-col px-4 pb-6 md:max-w-3xl lg:max-w-5xl">
        {children}
      </div>
    </div>
  );
}
