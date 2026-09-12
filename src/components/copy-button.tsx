import { Check, Copy } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { copyText } from "@/lib/export";

export function CopyButton({
  getText,
  label = "Copy",
  variant = "outline",
}: {
  getText: () => string;
  label?: string;
  variant?: "outline" | "ghost";
}) {
  const [done, setDone] = useState(false);

  return (
    <Button
      type="button"
      variant={variant}
      onClick={async () => {
        const ok = await copyText(getText());
        if (!ok) {
          toast.error("Could not copy.");
          return;
        }
        setDone(true);
        toast.success("Copied.");
        window.setTimeout(() => setDone(false), 1600);
      }}
    >
      {done ? <Check className="size-4" /> : <Copy className="size-4" />}
      {done ? "Copied" : label}
    </Button>
  );
}
