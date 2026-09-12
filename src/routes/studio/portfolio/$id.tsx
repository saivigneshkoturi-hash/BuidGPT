import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ArrowLeft, Sparkles, Trash2 } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { DocToolbar } from "@/components/doc-toolbar";
import { DraftingPanel } from "@/components/drafting-panel";
import { PortfolioDoc } from "@/components/portfolio-doc";
import { StarterChips } from "@/components/starter-chips";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import { portfolioToMarkdown, slugFilename } from "@/lib/export";
import {
  deletePortfolio,
  generatePortfolio,
  getPortfolio,
  savePortfolio,
} from "@/lib/server/studio";
import { PORTFOLIO_STARTERS } from "@/lib/starters";
import { BLANK_PORTFOLIO } from "@/lib/blank";
import type { PortfolioData } from "@/lib/types";
import { useAutosave } from "@/lib/use-autosave";

export const Route = createFileRoute("/studio/portfolio/$id")({
  component: PortfolioEditor,
});

function PortfolioEditor() {
  const { id } = Route.useParams();
  const numericId = Number(id);
  const navigate = useNavigate();
  const qc = useQueryClient();
  const [brief, setBrief] = useState("");
  const [direction, setDirection] = useState("");
  const [doc, setDoc] = useState<PortfolioData | null>(null);
  const [hydrated, setHydrated] = useState(false);

  const item = useQuery({
    queryKey: ["portfolio", numericId],
    queryFn: () => getPortfolio({ data: { id: numericId } }),
    enabled: Number.isFinite(numericId),
  });

  useEffect(() => {
    if (!item.data) return;
    setBrief(item.data.brief);
    setDoc(item.data.data);
    setHydrated(true);
  }, [item.data]);

  const generate = useMutation({
    mutationFn: () => generatePortfolio({ data: { id: numericId, brief, direction } }),
    onSuccess: (res) => {
      if (!res.ok) {
        toast.error(res.error);
        return;
      }
      setDoc(res.data);
      toast.success("Portfolio drafted.");
      void qc.invalidateQueries({ queryKey: ["portfolios"] });
      void qc.invalidateQueries({ queryKey: ["dashboard"] });
    },
    onError: () => toast.error("Could not generate the portfolio."),
  });

  const save = useMutation({
    mutationFn: () =>
      savePortfolio({ data: { id: numericId, brief, name: doc?.name, data: doc } }),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ["portfolios"] });
    },
  });

  useAutosave(
    JSON.stringify({ brief, doc }),
    () => save.mutate(),
    Boolean(item.data) && hydrated && !generate.isPending,
  );

  const remove = useMutation({
    mutationFn: () => deletePortfolio({ data: { id: numericId } }),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ["portfolios"] });
      void qc.invalidateQueries({ queryKey: ["dashboard"] });
      void navigate({ to: "/studio/portfolio" });
    },
  });

  if (item.isPending) return <Skeleton className="h-64" />;
  if (!item.data) {
    return (
      <div className="space-y-3">
        <p className="text-muted">This portfolio does not exist.</p>
        <Button asChild variant="outline">
          <Link to="/studio/portfolio">Back</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div className="flex items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-2">
          <Button asChild variant="ghost" size="icon">
            <Link to="/studio/portfolio" aria-label="Back">
              <ArrowLeft />
            </Link>
          </Button>
          <h1 className="truncate font-display text-2xl tracking-tight">
            {doc?.name ?? item.data.name}
          </h1>
        </div>
        <div className="flex flex-wrap items-center justify-end gap-2">
          {save.isPending ? <span className="text-xs text-subtle">Saving…</span> : null}
          {doc ? (
            <DocToolbar
              getMarkdown={() => portfolioToMarkdown(doc)}
              filename={slugFilename(doc.name || "portfolio", "md")}
            />
          ) : null}
          <Button
            variant="outline"
            onClick={() => {
              save.mutate();
              toast.success("Saved.");
            }}
            disabled={save.isPending}
          >
            {save.isPending ? "Saving…" : "Save"}
          </Button>
          <Button
            variant="ghost"
            size="icon"
            aria-label="Delete"
            onClick={() => {
              if (window.confirm("Delete this portfolio?")) remove.mutate();
            }}
          >
            <Trash2 />
          </Button>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,22rem)_1fr]">
        <form
          className="no-print space-y-4"
          onSubmit={(e) => {
            e.preventDefault();
            generate.mutate();
          }}
        >
          <StarterChips
            items={PORTFOLIO_STARTERS}
            onPick={(i) => {
              const s = PORTFOLIO_STARTERS[i]!;
              setBrief(s.body);
              setDirection(s.extra ?? "");
            }}
          />
          <div className="space-y-1.5">
            <Label htmlFor="brief">Source material</Label>
            <Textarea
              id="brief"
              value={brief}
              onChange={(e) => setBrief(e.target.value)}
              placeholder="Name, role, location, 2–4 projects, and anything a hiring manager should not miss. Do not invent credentials."
              className="min-h-52"
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="direction">Voice (optional)</Label>
            <Textarea
              id="direction"
              value={direction}
              onChange={(e) => setDirection(e.target.value)}
              placeholder="Quiet, specific, no buzzwords. Aimed at staff-level product roles."
              className="min-h-24"
            />
          </div>
          <Button type="submit" className="w-full" disabled={generate.isPending || !brief.trim()}>
            <Sparkles className="size-4" />
            {generate.isPending ? "Writing…" : "Write the portfolio"}
          </Button>
          <Button
            type="button"
            variant="outline"
            className="w-full"
            onClick={() => setDoc(BLANK_PORTFOLIO)}
          >
            Write it myself
          </Button>
        </form>
        {generate.isPending ? (
          <DraftingPanel message="Writing a page someone can scan in a minute." />
        ) : doc ? (
          <div className="space-y-3">
            <p className="no-print text-xs text-subtle">Click any line to edit. Changes autosave.</p>
            <PortfolioDoc data={doc} onChange={setDoc} />
          </div>
        ) : (
          <div className="rounded-xl bg-card p-8 text-sm text-muted shadow-border">
            The live page appears here after the first draft.
          </div>
        )}
      </div>
    </div>
  );
}
