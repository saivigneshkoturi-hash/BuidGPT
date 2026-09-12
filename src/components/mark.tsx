import { cn } from "@/lib/utils";

export function Mark({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 32 32"
      className={cn("size-7", className)}
      aria-hidden="true"
    >
      <rect x="1.5" y="1.5" width="29" height="29" rx="8" className="fill-fg" />
      <path
        d="M10 9.5h7.2c3.1 0 5.1 1.7 5.1 4.3 0 1.7-.9 3-2.4 3.7 1.8.6 2.9 2.1 2.9 4.1 0 2.8-2.2 4.9-5.7 4.9H10V9.5Zm3.4 6.6h3.6c1.4 0 2.2-.7 2.2-1.8s-.8-1.7-2.2-1.7h-3.6v3.5Zm0 7.1h4.1c1.6 0 2.5-.8 2.5-2s-.9-1.9-2.5-1.9h-4.1v3.9Z"
        className="fill-bg"
      />
    </svg>
  );
}

export function Wordmark({ className }: { className?: string }) {
  return (
    <span className={cn("flex items-center gap-2 text-fg", className)}>
      <Mark />
      <span className="font-display text-xl tracking-tight">BuildGPT</span>
    </span>
  );
}
