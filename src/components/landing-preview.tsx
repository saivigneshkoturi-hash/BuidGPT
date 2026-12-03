export function LandingPreview() {
  return (
    <div className="rounded-xl bg-card p-3 shadow-border">
      <div className="flex items-center justify-between px-2 py-2">
        <p className="text-xs font-medium tracking-[0.16em] text-muted uppercase">BuildGPT</p>
        <p className="text-xs text-subtle">Chat · Code · Image</p>
      </div>
      <div className="space-y-3 rounded-lg bg-bg px-4 py-5">
        <div className="ml-auto max-w-[16rem] rounded-lg bg-fill px-3 py-2 text-sm">
          Write a Python function that adds 18% GST to rupee amounts.
        </div>
        <div className="max-w-[20rem] space-y-2 text-sm text-muted">
          <p>This adds 18% GST and returns the total in rupees.</p>
          <pre className="overflow-x-auto rounded-md bg-fill p-3 font-mono text-xs leading-6 text-fg">{`def with_gst(amounts):
    return round(sum(amounts) * 1.18, 2)`}</pre>
        </div>
        <div className="ml-auto max-w-[16rem] rounded-lg bg-fill px-3 py-2 text-sm">
          Steel tumbler of chai on a wet Mumbai balcony at dusk.
        </div>
        <div className="max-w-[18rem] space-y-2">
          <div className="h-28 rounded-lg bg-[linear-gradient(160deg,#1c140c,#c47a3a_55%,#6d88a8)]" />
          <p className="text-xs text-subtle">Image ready in the thread.</p>
        </div>
      </div>
    </div>
  );
}
