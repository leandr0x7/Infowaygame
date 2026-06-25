export function LearnSkeleton() {
  return (
    <div className="w-full max-w-md mx-auto space-y-8 animate-pulse">
      <div className="space-y-2">
        <div className="h-4 bg-surface-elevated rounded w-1/4" />
        <div className="grid grid-cols-2 gap-2">
          {[0, 1, 2, 3].map((i) => (
            <div
              key={i}
              className="h-28 bg-surface-elevated rounded-2xl border border-surface-border"
            />
          ))}
        </div>
      </div>

      <div className="h-16 bg-surface-elevated rounded-2xl w-full flex items-center px-4 justify-between border border-surface-border">
        <div className="h-6 bg-surface-border rounded w-1/3" />
        <div className="h-8 bg-surface-border rounded-full w-12" />
      </div>

      <div className="space-y-2">
        <div className="h-4 bg-surface-elevated rounded w-1/4" />
        <div className="h-24 bg-surface-elevated rounded-2xl w-full border border-surface-border" />
      </div>

      <div className="flex flex-col items-center space-y-6 pt-6">
        <div className="w-20 h-20 bg-surface-elevated rounded-full translate-x-0" />
        <div className="w-20 h-20 bg-surface-elevated rounded-full translate-x-8" />
        <div className="w-20 h-20 bg-surface-elevated rounded-full translate-x-16" />
        <div className="w-20 h-20 bg-surface-elevated rounded-full translate-x-8" />
        <div className="w-20 h-20 bg-surface-elevated rounded-full translate-x-0" />
      </div>
    </div>
  );
}

export function LearnPathSkeleton() {
  return (
    <div className="space-y-5 animate-pulse">
      <div className="h-7 bg-surface-elevated rounded w-2/3" />
      <div className="h-24 bg-surface-elevated rounded-2xl border border-surface-border" />
      <div className="flex flex-col items-center space-y-6 pt-4">
        <div className="w-16 h-16 bg-surface-elevated rounded-full translate-x-0" />
        <div className="w-16 h-16 bg-surface-elevated rounded-full translate-x-8" />
        <div className="w-16 h-16 bg-surface-elevated rounded-full translate-x-16" />
      </div>
    </div>
  );
}
