import { cn } from "@/lib/utils";

export function StarterChips({
  items,
  onPick,
  className,
}: {
  items: { label: string }[];
  onPick: (index: number) => void;
  className?: string;
}) {
  return (
    <div className={cn("flex flex-wrap gap-2", className)}>
      {items.map((item, i) => (
        <button
          key={item.label}
          type="button"
          onClick={() => onPick(i)}
          className="h-11 rounded-full bg-fill px-4 text-sm text-muted transition-[background-color,color,transform] duration-150 hover:bg-card hover:text-fg hover:shadow-border active:scale-[0.98]"
        >
          {item.label}
        </button>
      ))}
    </div>
  );
}
