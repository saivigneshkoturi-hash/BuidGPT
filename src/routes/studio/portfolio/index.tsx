import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useMutation, useQuery } from "@tanstack/react-query";
import { Plus } from "lucide-react";
import { EmptyState } from "@/components/empty-state";
import { ProjectList } from "@/components/project-list";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { createPortfolio, listPortfolios } from "@/lib/server/studio";

export const Route = createFileRoute("/studio/portfolio/")({
  component: PortfolioIndex,
});

function PortfolioIndex() {
  const navigate = useNavigate();
  const list = useQuery({ queryKey: ["portfolios"], queryFn: () => listPortfolios() });
  const create = useMutation({
    mutationFn: () => createPortfolio(),
    onSuccess: (res) =>
      navigate({ to: "/studio/portfolio/$id", params: { id: String(res.id) } }),
  });

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-xs font-medium tracking-[0.18em] text-muted uppercase">Portfolio</p>
          <h1 className="font-display text-4xl tracking-tight">Tell the work clearly</h1>
          <p className="mt-2 max-w-lg text-sm text-muted">
            A page a hiring manager can read in a minute. No fake metrics.
          </p>
        </div>
        <Button onClick={() => create.mutate()} disabled={create.isPending}>
          <Plus className="size-4" />
          New portfolio
        </Button>
      </header>
      {list.isPending ? (
        <Skeleton className="h-32" />
      ) : list.data && list.data.length > 0 ? (
        <ProjectList items={list.data} to="/studio/portfolio/$id" empty="No portfolios yet." />
      ) : (
        <EmptyState
          title="No portfolios"
          body="List the person, the role, and two or three projects. BuildGPT will write a page a hiring manager can actually read."
          action={
            <Button onClick={() => create.mutate()} disabled={create.isPending}>
              New portfolio
            </Button>
          }
        />
      )}
    </div>
  );
}
