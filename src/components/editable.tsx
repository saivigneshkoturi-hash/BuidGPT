import { cn } from "@/lib/utils";

type Tag = "h2" | "h3" | "p" | "span";

export function Editable({
  value,
  onChange,
  className,
  placeholder = "",
  multiline = false,
  as: Tag = "p",
}: {
  value: string;
  onChange?: (value: string) => void;
  className?: string;
  placeholder?: string;
  multiline?: boolean;
  as?: Tag;
}) {
  if (!onChange) {
    if (!value) return null;
    return <Tag className={className}>{value}</Tag>;
  }

  const shared = cn(
    "m-0 w-full rounded-sm border-0 bg-transparent p-0 text-inherit shadow-none outline-none",
    "placeholder:text-subtle/80 focus-visible:bg-fill/60",
    className,
  );

  if (multiline) {
    const rows = Math.min(12, Math.max(2, value.split("\n").length, Math.ceil((value.length || 24) / 72)));
    return (
      <textarea
        value={value}
        rows={rows}
        placeholder={placeholder}
        onChange={(e) => onChange(e.target.value)}
        className={cn(shared, "block resize-none leading-relaxed")}
      />
    );
  }

  return (
    <input
      value={value}
      placeholder={placeholder}
      onChange={(e) => onChange(e.target.value)}
      className={shared}
    />
  );
}

export function splitList(value: string): string[] {
  return value
    .split(/[·,\n;]/)
    .map((item) => item.trim())
    .filter(Boolean);
}
