import { Link } from "@tanstack/react-router";
import { formatWhen } from "@/lib/utils";
import type { ProjectListItem } from "@/lib/types";

export function ProjectList({
  items,
  to,
  empty,
}: {
  items: ProjectListItem[];
  to: "/studio/mvp/$id" | "/studio/portfolio/$id" | "/studio/resume/$id";
  empty: string;
}) {
  if (items.length === 0) {
    return <p className="text-sm text-muted">{empty}</p>;
  }

  return (
    <ul className="grid gap-3 sm:grid-cols-2">
      {items.map((item) => (
        <li key={item.id}>
          <Link
            to={to}
            params={{ id: String(item.id) }}
            className="block rounded-xl bg-card p-5 shadow-border transition-[box-shadow,transform] duration-150 hover:shadow-[var(--shadow-border)] active:scale-[0.99]"
          >
            <div className="flex items-start justify-between gap-3">
              <h3 className="font-display text-xl tracking-tight">{item.name}</h3>
              {typeof item.atsScore === "number" ? (
                <span className="font-mono text-sm tabular-nums text-muted">{item.atsScore}</span>
              ) : null}
            </div>
            <p className="mt-2 line-clamp-2 text-sm text-muted">{item.preview || "No notes yet"}</p>
            <p className="mt-4 text-xs text-subtle">{formatWhen(item.updatedAt)}</p>
          </Link>
        </li>
      ))}
    </ul>
  );
}
