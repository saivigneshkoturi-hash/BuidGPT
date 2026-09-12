import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useMutation, useQuery } from "@tanstack/react-query";
import { Plus } from "lucide-react";
import { EmptyState } from "@/components/empty-state";
import { ProjectList } from "@/components/project-list";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { createResume, listResumes } from "@/lib/server/studio";

export const Route = createFileRoute("/studio/resume/")({
  component: ResumeIndex,
});

function ResumeIndex() {
  const navigate = useNavigate();
  const list = useQuery({ queryKey: ["resumes"], queryFn: () => listResumes() });
  const create = useMutation({
    mutationFn: () => createResume(),
    onSuccess: (res) => navigate({ to: "/studio/resume/$id", params: { id: String(res.id) } }),
  });

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-xs font-medium tracking-[0.18em] text-muted uppercase">Resume</p>
          <h1 className="font-display text-4xl tracking-tight">ATS-ready, still human</h1>
          <p className="mt-2 max-w-lg text-sm text-muted">
            Single column, standard headings, a score you can actually act on. Free.
          </p>
        </div>
        <Button onClick={() => create.mutate()} disabled={create.isPending}>
          <Plus className="size-4" />
          New resume
        </Button>
      </header>
      {list.isPending ? (
        <Skeleton className="h-32" />
      ) : list.data && list.data.length > 0 ? (
        <ProjectList items={list.data} to="/studio/resume/$id" empty="No resumes yet." />
      ) : (
        <EmptyState
          title="No resumes"
          body="Paste the raw jobs, dates, and skills. BuildGPT will structure a single-column resume and score it against a typical applicant tracking screen."
          action={
            <Button onClick={() => create.mutate()} disabled={create.isPending}>
              New resume
            </Button>
          }
        />
      )}
    </div>
  );
}
