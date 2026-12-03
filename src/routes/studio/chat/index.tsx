import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Pin, Plus, Search } from "lucide-react";
import { useMemo, useState } from "react";
import { EmptyState } from "@/components/empty-state";
import { StarterChips } from "@/components/starter-chips";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { listConversations, createConversation, createProject, listProjects, setConversationPinned } from "@/lib/server/chat";
import { CHAT_STARTERS } from "@/lib/starters";
import { cn, formatWhen } from "@/lib/utils";

export const Route = createFileRoute("/studio/chat/")({
  component: ChatIndex,
});

function ChatIndex() {
  const navigate = useNavigate();
  const qc = useQueryClient();
  const [query, setQuery] = useState("");
  const [projectId, setProjectId] = useState<number | "all">("all");
  const [projectName, setProjectName] = useState("");
  const list = useQuery({ queryKey: ["chats"], queryFn: () => listConversations() });
  const projects = useQuery({ queryKey: ["projects"], queryFn: () => listProjects() });
  const create = useMutation({
    mutationFn: (seed?: string) =>
      createConversation().then((res) => ({ ...res, seed })),
    onSuccess: (res) =>
      navigate({
        to: "/studio/chat/$id",
        params: { id: String(res.id) },
        search: { seed: res.seed },
      }),
  });
  const pin = useMutation({
    mutationFn: (input: { id: number; pinned: boolean }) => setConversationPinned({ data: input }),
    onSuccess: () => void qc.invalidateQueries({ queryKey: ["chats"] }),
  });

  const shown = useMemo(() => {
    const rows = (list.data ?? []).filter((row) => projectId === "all" || row.projectId === projectId);
    const q = query.trim().toLowerCase();
    if (!q) return rows;
    return rows.filter((row) => row.title.toLowerCase().includes(q));
  }, [list.data, query, projectId]);

  const makeProject = useMutation({
    mutationFn: () => createProject({ data: { name: projectName, brief: "" } }),
    onSuccess: (res) => {
      if (!res.ok) return;
      setProjectName("");
      setProjectId(res.id);
      void qc.invalidateQueries({ queryKey: ["projects"] });
    },
  });

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-xs font-medium tracking-[0.18em] text-muted uppercase">Chat</p>
          <h1 className="font-display text-4xl tracking-tight">Assistant</h1>
          <p className="mt-2 max-w-xl text-sm text-muted">
            English only. Attach a text file, write code, or make an image.
          </p>
        </div>
        <Button onClick={() => create.mutate(undefined)} disabled={create.isPending}>
          <Plus className="size-4" />
          {create.isPending ? "Opening…" : "New chat"}
        </Button>
      </header>

      <StarterChips
        items={CHAT_STARTERS}
        onPick={(i) => create.mutate(CHAT_STARTERS[i]!.text)}
      />

      <div className="flex flex-wrap gap-2">
        <select
          aria-label="Filter by project"
          className="h-11 rounded-md bg-fill px-3 text-sm"
          value={projectId === "all" ? "all" : String(projectId)}
          onChange={(e) => setProjectId(e.target.value === "all" ? "all" : Number(e.target.value))}
        >
          <option value="all">All chats</option>
          {(projects.data ?? []).map((project) => (
            <option key={project.id} value={project.id}>
              {project.name}
            </option>
          ))}
        </select>
        <Input
          value={projectName}
          onChange={(e) => setProjectName(e.target.value)}
          placeholder="New project"
          className="max-w-48"
          aria-label="New project name"
        />
        <Button
          variant="outline"
          disabled={!projectName.trim() || makeProject.isPending}
          onClick={() => makeProject.mutate()}
        >
          Add folder
        </Button>
      </div>
      <div className="relative">
        <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-subtle" />
        <Input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search chats"
          className="pl-9"
          aria-label="Search chats"
        />
      </div>

      {list.isPending ? (
        <div className="space-y-3">
          <Skeleton className="h-20" />
          <Skeleton className="h-20" />
        </div>
      ) : shown.length > 0 ? (
        <ul className="space-y-2">
          {shown.map((c) => (
            <li key={c.id} className="flex items-center gap-2 rounded-xl bg-card px-3 py-2 shadow-border">
              <button
                type="button"
                aria-label={c.pinned ? "Unpin chat" : "Pin chat"}
                className={cn("shrink-0 rounded-md p-2", c.pinned ? "text-fg" : "text-subtle")}
                onClick={() => pin.mutate({ id: c.id, pinned: !c.pinned })}
              >
                <Pin className="size-4" />
              </button>
              <Link
                to="/studio/chat/$id"
                params={{ id: String(c.id) }}
                search={{ seed: undefined }}
                className="flex min-w-0 flex-1 items-center justify-between gap-3 py-2"
              >
                <span className="truncate font-medium">{c.title}</span>
                <span className="shrink-0 text-xs text-subtle">{formatWhen(c.updatedAt)}</span>
              </Link>
            </li>
          ))}
        </ul>
      ) : (
        <EmptyState
          title={query ? "No matching chats" : "No chats yet"}
          body={
            query
              ? "Try a shorter word from the chat title."
              : "Ask in English. You can also attach a .txt, .md, or .py file."
          }
          action={
            <Button onClick={() => create.mutate(undefined)} disabled={create.isPending}>
              New chat
            </Button>
          }
        />
      )}
    </div>
  );
}