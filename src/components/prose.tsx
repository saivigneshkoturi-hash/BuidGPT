import { cn } from "@/lib/utils";

function renderInline(text: string, keyPrefix: string) {
  const parts = text.split(/(`[^`]+`|\*\*[^*]+\*\*)/g);
  return parts.map((part, i) => {
    const key = `${keyPrefix}-${i}`;
    if (part.startsWith("`") && part.endsWith("`")) {
      return (
        <code key={key} className="rounded-sm bg-fill px-1 py-0.5 font-mono text-[0.85em]">
          {part.slice(1, -1)}
        </code>
      );
    }
    if (part.startsWith("**") && part.endsWith("**")) {
      return (
        <strong key={key} className="font-medium text-fg">
          {part.slice(2, -2)}
        </strong>
      );
    }
    return <span key={key}>{part}</span>;
  });
}

export function Prose({ text, className }: { text: string; className?: string }) {
  const blocks = text.replace(/\r\n/g, "\n").split(/\n{2,}/);
  return (
    <div className={cn("space-y-3 text-sm leading-relaxed text-fg", className)}>
      {blocks.map((block, i) => {
        const lines = block.split("\n");
        if (lines.every((l) => /^[-*]\s+/.test(l))) {
          return (
            <ul key={i} className="list-disc space-y-1 pl-5 text-muted">
              {lines.map((line, j) => (
                <li key={j}>{renderInline(line.replace(/^[-*]\s+/, ""), `${i}-${j}`)}</li>
              ))}
            </ul>
          );
        }
        if (/^#{1,3}\s/.test(block)) {
          const textOnly = block.replace(/^#{1,3}\s/, "");
          return (
            <h3 key={i} className="font-display text-lg tracking-tight">
              {renderInline(textOnly, `${i}`)}
            </h3>
          );
        }
        if (block.startsWith("```")) {
          const inner = block.replace(/^```[a-z]*\n?/, "").replace(/```$/, "");
          return (
            <pre
              key={i}
              className="overflow-x-auto rounded-md bg-fill p-3 font-mono text-xs leading-6"
            >
              {inner}
            </pre>
          );
        }
        return (
          <p key={i} className="text-pretty text-muted">
            {lines.map((line, j) => (
              <span key={j}>
                {renderInline(line, `${i}-${j}`)}
                {j < lines.length - 1 ? <br /> : null}
              </span>
            ))}
          </p>
        );
      })}
    </div>
  );
}
