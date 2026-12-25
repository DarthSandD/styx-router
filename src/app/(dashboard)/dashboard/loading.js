// Instant section shell: painted the moment a nav item is tapped while
// the route chunk and its data stream in, instead of leaving the previous
// section frozen on screen.
export default function DashboardLoading() {
  return (
    <div data-skeleton aria-busy="true" className="w-full">
      <div className="flex flex-wrap gap-2 pb-4">
        <div className="h-9 w-36 animate-pulse rounded-full bg-white/10 dark:bg-white/10" />
        <div className="h-9 w-44 animate-pulse rounded-full bg-white/10 dark:bg-white/10" />
        <div className="h-9 w-28 animate-pulse rounded-full bg-white/10 dark:bg-white/10" />
      </div>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {Array.from({ length: 9 }).map((_, i) => (
          <div
            key={i}
            className="h-28 animate-pulse rounded-2xl border border-white/10 bg-white/5 dark:bg-white/5"
          />
        ))}
      </div>
    </div>
  );
}
