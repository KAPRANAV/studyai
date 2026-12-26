export function DocumentSkeleton() {
  return (
    <div className="surface-card p-5">
      <div className="flex items-start gap-3.5">
        <div className="skeleton w-10 h-10 shrink-0 rounded-lg" />
        <div className="flex-1 space-y-2.5 pt-0.5">
          <div className="skeleton h-4 w-3/4" />
          <div className="skeleton h-3 w-2/5" />
        </div>
      </div>
      <div className="mt-5 pt-3 border-t border-border flex justify-end">
        <div className="skeleton h-4 w-16" />
      </div>
    </div>
  );
}
