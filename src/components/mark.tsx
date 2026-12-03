import { cn } from "@/lib/utils";

export function Mark({ className }: { className?: string }) {
  return (
    <img
      src="/brand/buildgpt-logo.png"
      alt=""
      className={cn("h-8 w-auto dark:invert", className)}
    />
  );
}

export function Wordmark({ className }: { className?: string }) {
  return (
    <span className={cn("flex items-center text-fg", className)}>
      <img
        src="/brand/buildgpt-logo.png"
        alt="BuildGPT"
        className="h-9 w-auto dark:invert"
      />
    </span>
  );
}
