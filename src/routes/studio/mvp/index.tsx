import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useMutation, useQuery } from "@tanstack/react-query";
import { Plus } from "lucide-react";
import { EmptyState } from "@/components/empty-state";
import { ProjectList } from "@/components/project-list";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { createMvp, listMvps } from "@/lib/server/studio";

export const Route = createFileRoute("/studio/mvp/")({
  component: MvpIndex,
});

function MvpIndex() {
  const navigate = useNavigate();
  const list = useQuery({ queryKey: ["mvps"], queryFn: () => listMvps() });
  const create = useMutation({
    mutationFn: () => createMvp(),
    onSuccess: (res) => navigate({ to: "/studio/mvp/$id", params: { id: String(res.id) } }),
  });

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-xs font-medium tracking-[0.18em] text-muted uppercase">MVP</p>
          <h1 className="font-display text-4xl tracking-tight">Ship a small product</h1>
          <p className="mt-2 max-w-lg text-sm text-muted">
            Describe the problem. Get a name, features, a boring stack, and a two-week plan.
          </p>
        </div>
        <Button onClick={() => create.mutate()} disabled={create.isPending}>
          <Plus className="size-4" />
          New brief
        </Button>
      </header>
      {list.isPending ? (
        <Skeleton className="h-32" />
      ) : list.data && list.data.length > 0 ? (
        <ProjectList items={list.data} to="/studio/mvp/$id" empty="No briefs yet." />
      ) : (
        <EmptyState
          title="No MVP briefs"
          body="Describe the problem in a paragraph. BuildGPT will return a name, a two-week plan, and a stack you can actually use."
          action={
            <Button onClick={() => create.mutate()} disabled={create.isPending}>
              New brief
            </Button>
          }
        />
      )}
    </div>
  );
}
