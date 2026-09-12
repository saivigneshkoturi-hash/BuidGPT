import { Download, Printer } from "lucide-react";
import { CopyButton } from "@/components/copy-button";
import { Button } from "@/components/ui/button";
import { downloadText } from "@/lib/export";

export function DocToolbar({
  getMarkdown,
  filename,
}: {
  getMarkdown: () => string;
  filename: string;
}) {
  return (
    <>
      <CopyButton label="Copy" getText={getMarkdown} />
      <Button
        type="button"
        variant="outline"
        onClick={() => downloadText(filename, getMarkdown())}
      >
        <Download className="size-4" />
        Markdown
      </Button>
      <Button type="button" variant="outline" onClick={() => window.print()}>
        <Printer className="size-4" />
        Print
      </Button>
    </>
  );
}
