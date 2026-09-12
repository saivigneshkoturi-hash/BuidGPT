import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ArrowLeft, Sparkles, Trash2 } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { DocToolbar } from "@/components/doc-toolbar";
import { DraftingPanel } from "@/components/drafting-panel";
import { MvpDoc } from "@/components/mvp-doc";
import { StarterChips } from "@/components/starter-chips";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import { mvpToMarkdown, slugFilename } from "@/lib/export";
import { deleteMvp, generateMvp, getMvp, saveMvp } from "@/lib/server/studio";
import { MVP_STARTERS } from "@/lib/starters";
import { BLANK_MVP } from "@/lib/blank";
import type { MvpData } from "@/lib/types";
import { useAutosave } from "@/lib/use-autosave";

export const Route = createFileRoute("/studio/mvp/$id")({
  component: MvpEditor,
});

function MvpEditor() {
  const { id } = Route.useParams();
  const numericId = Number(id);
  const navigate = useNavigate();
  const qc = useQueryClient();
  const [idea, setIdea] = useState("");
  const [direction, setDirection] = useState("");
  const [doc, setDoc] = useState<MvpData | null>(null);
  const [hydrated, setHydrated] = useState(false);

  const item = useQuery({
    queryKey: ["mvp", numericId],
    queryFn: () => getMvp({ data: { id: numericId } }),
    enabled: Number.isFinite(numericId),
  });

  useEffect(() => {
    if (!item.data) return;
    setIdea(item.data.idea);
    setDoc(item.data.data);
    setHydrated(true);
  }, [item.data]);

  const generate = useMutation({
    mutationFn: () => generateMvp({ data: { id: numericId, idea, direction } }),
    onSuccess: (res) => {
      if (!res.ok) {
        toast.error(res.error);
        return;
      }
      setDoc(res.data);
      toast.success("Brief drafted.");
      void qc.invalidateQueries({ queryKey: ["mvps"] });
      void qc.invalidateQueries({ queryKey: ["dashboard"] });
    },
    onError: () => toast.error("Could not generate the brief."),
  });

  const save = useMutation({
    mutationFn: () =>
      saveMvp({ data: { id: numericId, idea, name: doc?.name, data: doc } }),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ["mvps"] });
    },
  });

  useAutosave(
    JSON.stringify({ idea, doc }),
    () => save.mutate(),
    Boolean(item.data) && hydrated && !generate.isPending,
  );

  const remove = useMutation({
    mutationFn: () => deleteMvp({ data: { id: numericId } }),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ["mvps"] });
      void qc.invalidateQueries({ queryKey: ["dashboard"] });
      void navigate({ to: "/studio/mvp" });
    },
  });

  if (item.isPending) {
    return <Skeleton className="h-64" />;
  }
  if (!item.data) {
    return (
      <div className="space-y-3">
        <p className="text-muted">This brief does not exist.</p>
        <Button asChild variant="outline">
          <Link to="/studio/mvp">Back</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div className="flex items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-2">
          <Button asChild variant="ghost" size="icon">
            <Link to="/studio/mvp" aria-label="Back">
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
              getMarkdown={() => mvpToMarkdown(doc)}
              filename={slugFilename(doc.name || "mvp-brief", "md")}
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
              if (window.confirm("Delete this MVP brief?")) remove.mutate();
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
            items={MVP_STARTERS}
            onPick={(i) => {
              const s = MVP_STARTERS[i]!;
              setIdea(s.body);
              setDirection(s.extra ?? "");
            }}
          />
          <div className="space-y-1.5">
            <Label htmlFor="idea">The idea</Label>
            <Textarea
              id="idea"
              value={idea}
              onChange={(e) => setIdea(e.target.value)}
              placeholder="Who it is for, what hurts today, what you could ship in two weeks."
              className="min-h-44"
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="direction">Direction (optional)</Label>
            <Textarea
              id="direction"
              value={direction}
              onChange={(e) => setDirection(e.target.value)}
              placeholder="Keep it local-first. No social feed. Solo founder."
              className="min-h-24"
            />
          </div>
          <Button type="submit" className="w-full" disabled={generate.isPending || !idea.trim()}>
            <Sparkles className="size-4" />
            {generate.isPending ? "Drafting…" : "Draft the MVP"}
          </Button>
          <Button
            type="button"
            variant="outline"
            className="w-full"
            onClick={() => setDoc(BLANK_MVP)}
          >
            Write it myself
          </Button>
        </form>
        {generate.isPending ? (
          <DraftingPanel message="Drafting a two-week product. This takes a few seconds." />
        ) : doc ? (
          <div className="space-y-3">
            <p className="no-print text-xs text-subtle">Click any line to edit. Changes autosave.</p>
            <MvpDoc data={doc} onChange={setDoc} />
          </div>
        ) : (
          <div className="rounded-xl bg-card p-8 text-sm text-muted shadow-border">
            The brief will land here. Be honest about the constraint — small is the point.
          </div>
        )}
      </div>
    </div>
  );
}
