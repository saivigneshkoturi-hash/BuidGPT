export function DraftingPanel({ message }: { message: string }) {
  return (
    <div className="rounded-xl bg-card p-8 shadow-border">
      <p className="shimmer bg-clip-text text-sm font-medium text-transparent">{message}</p>
      <div className="mt-6 space-y-3">
        <div className="h-3 w-1/3 rounded-full bg-fill" />
        <div className="h-3 w-full rounded-full bg-fill" />
        <div className="h-3 w-5/6 rounded-full bg-fill" />
        <div className="h-3 w-2/3 rounded-full bg-fill" />
      </div>
    </div>
  );
}
