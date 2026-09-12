import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ArrowLeft, Sparkles, Trash2 } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { DocToolbar } from "@/components/doc-toolbar";
import { DraftingPanel } from "@/components/drafting-panel";
import { AtsPanel, ResumeDoc } from "@/components/resume-doc";
import { StarterChips } from "@/components/starter-chips";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import { resumeToMarkdown, slugFilename } from "@/lib/export";
import {
  deleteResume,
  generateResume,
  getResume,
  saveResume,
} from "@/lib/server/studio";
import { RESUME_STARTERS } from "@/lib/starters";
import { BLANK_RESUME } from "@/lib/blank";
import type { ResumeData } from "@/lib/types";
import { useAutosave } from "@/lib/use-autosave";

export const Route = createFileRoute("/studio/resume/$id")({
  component: ResumeEditor,
});

function ResumeEditor() {
  const { id } = Route.useParams();
  const numericId = Number(id);
  const navigate = useNavigate();
  const qc = useQueryClient();
  const [source, setSource] = useState("");
  const [targetRole, setTargetRole] = useState("");
  const [doc, setDoc] = useState<ResumeData | null>(null);
  const [hydrated, setHydrated] = useState(false);

  const item = useQuery({
    queryKey: ["resume", numericId],
    queryFn: () => getResume({ data: { id: numericId } }),
    enabled: Number.isFinite(numericId),
  });

  useEffect(() => {
    if (!item.data) return;
    setSource(item.data.source);
    setDoc(item.data.data);
    setHydrated(true);
  }, [item.data]);

  const generate = useMutation({
    mutationFn: () => generateResume({ data: { id: numericId, source, targetRole } }),
    onSuccess: (res) => {
      if (!res.ok) {
        toast.error(res.error);
        return;
      }
      setDoc(res.data);
      toast.success("Resume drafted.");
      void qc.invalidateQueries({ queryKey: ["resumes"] });
      void qc.invalidateQueries({ queryKey: ["dashboard"] });
    },
    onError: () => toast.error("Could not generate the resume."),
  });

  const save = useMutation({
    mutationFn: () =>
      saveResume({
        data: { id: numericId, source, title: doc?.title || doc?.fullName, data: doc },
      }),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ["resumes"] });
    },
  });

  useAutosave(
    JSON.stringify({ source, doc }),
    () => save.mutate(),
    Boolean(item.data) && hydrated && !generate.isPending,
  );

  const remove = useMutation({
    mutationFn: () => deleteResume({ data: { id: numericId } }),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ["resumes"] });
      void qc.invalidateQueries({ queryKey: ["dashboard"] });
      void navigate({ to: "/studio/resume" });
    },
  });

  if (item.isPending) return <Skeleton className="h-64" />;
  if (!item.data) {
    return (
      <div className="space-y-3">
        <p className="text-muted">This resume does not exist.</p>
        <Button asChild variant="outline">
          <Link to="/studio/resume">Back</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div className="flex items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-2">
          <Button asChild variant="ghost" size="icon">
            <Link to="/studio/resume" aria-label="Back">
              <ArrowLeft />
            </Link>
          </Button>
          <h1 className="truncate font-display text-2xl tracking-tight">
            {doc?.fullName ?? item.data.title}
          </h1>
        </div>
        <div className="flex flex-wrap items-center justify-end gap-2">
          {save.isPending ? <span className="text-xs text-subtle">Saving…</span> : null}
          {doc ? (
            <DocToolbar
              getMarkdown={() => resumeToMarkdown(doc)}
              filename={slugFilename(doc.fullName || "resume", "md")}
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
              if (window.confirm("Delete this resume?")) remove.mutate();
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
            items={RESUME_STARTERS}
            onPick={(i) => {
              const s = RESUME_STARTERS[i]!;
              setSource(s.body);
              setTargetRole(s.extra ?? "");
            }}
          />
          <div className="space-y-1.5">
            <Label htmlFor="role">Target role</Label>
            <Input
              id="role"
              value={targetRole}
              onChange={(e) => setTargetRole(e.target.value)}
              placeholder="Product engineer, frontend, ops…"
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="source">Raw experience</Label>
            <Textarea
              id="source"
              value={source}
              onChange={(e) => setSource(e.target.value)}
              placeholder="Name, contact, jobs with dates, education, skills, and any numbers you actually have. Do not invent."
              className="min-h-56"
            />
          </div>
          <Button type="submit" className="w-full" disabled={generate.isPending || !source.trim()}>
            <Sparkles className="size-4" />
            {generate.isPending ? "Structuring…" : "Build ATS resume"}
          </Button>
          <Button
            type="button"
            variant="outline"
            className="w-full"
            onClick={() => setDoc(BLANK_RESUME)}
          >
            Write it myself
          </Button>
        </form>
        <div className="space-y-4">
          {generate.isPending ? (
            <DraftingPanel message="Structuring a single-column resume and scoring it." />
          ) : doc ? (
            <>
              <AtsPanel data={doc} />
              <p className="no-print text-xs text-subtle">
                Click any line to edit. Changes autosave. Print uses a single column.
              </p>
              <ResumeDoc data={doc} onChange={setDoc} />
            </>
          ) : (
            <div className="rounded-xl bg-card p-8 text-sm text-muted shadow-border">
              The resume and ATS notes appear here after the first pass.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
