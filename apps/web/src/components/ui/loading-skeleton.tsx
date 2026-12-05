type SkeletonProps = { className?: string };

export function LoadingSkeleton({ className = "" }: SkeletonProps) {
  return <span aria-hidden="true" className={`block animate-pulse rounded-md bg-[#e8eef3] ${className}`} />;
}

export function ListLoadingSkeleton({ rows = 6 }: { rows?: number }) {
  return <div aria-label="Loading" className="space-y-3 p-4" role="status">
    {Array.from({ length: rows }, (_, index) => <div className="grid grid-cols-[2fr_1.5fr_1.5fr_1fr] items-center gap-4 rounded-lg border border-[#edf1f5] px-4 py-4" key={index}>
      <LoadingSkeleton className="h-4 w-3/4" /><LoadingSkeleton className="h-4 w-2/3" /><LoadingSkeleton className="h-4 w-2/3" /><LoadingSkeleton className="ml-auto h-4 w-16" />
    </div>)}
  </div>;
}

export function DetailLoadingSkeleton({ label = "Loading" }: { label?: string }) {
  return <div aria-label={label} className="space-y-4 p-4" role="status">
    <div className="flex items-center gap-4 rounded-xl border border-[#dbe4ed] p-4"><LoadingSkeleton className="h-12 w-12 rounded-full" /><div className="min-w-0 flex-1 space-y-2"><LoadingSkeleton className="h-6 w-48" /><LoadingSkeleton className="h-4 w-72 max-w-full" /></div></div>
    <div className="rounded-xl border border-[#dbe4ed] p-4"><LoadingSkeleton className="mb-5 h-5 w-40" /><div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">{Array.from({ length: 8 }, (_, index) => <LoadingSkeleton className="h-12 w-full" key={index} />)}</div></div>
  </div>;
}
