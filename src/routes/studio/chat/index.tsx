import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useMutation, useQuery } from "@tanstack/react-query";
import { Plus } from "lucide-react";
import { EmptyState } from "@/components/empty-state";
import { StarterChips } from "@/components/starter-chips";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { createConversation, listConversations } from "@/lib/server/chat";
import { CHAT_STARTERS } from "@/lib/starters";
import { formatWhen } from "@/lib/utils";

export const Route = createFileRoute("/studio/chat/")({
  component: ChatIndex,
});

function ChatIndex() {
  const navigate = useNavigate();
  const list = useQuery({ queryKey: ["chats"], queryFn: () => listConversations() });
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

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-xs font-medium tracking-[0.18em] text-muted uppercase">Chat</p>
          <h1 className="font-display text-4xl tracking-tight">Working partner</h1>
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

      {list.isPending ? (
        <div className="space-y-3">
          <Skeleton className="h-20" />
          <Skeleton className="h-20" />
        </div>
      ) : list.data && list.data.length > 0 ? (
        <ul className="space-y-2">
          {list.data.map((c) => (
            <li key={c.id}>
              <Link
                to="/studio/chat/$id"
                params={{ id: String(c.id) }}
                search={{ seed: undefined }}
                className="flex items-center justify-between gap-3 rounded-xl bg-card px-5 py-4 shadow-border"
              >
                <span className="truncate font-medium">{c.title}</span>
                <span className="shrink-0 text-xs text-subtle">{formatWhen(c.updatedAt)}</span>
              </Link>
            </li>
          ))}
        </ul>
      ) : (
        <EmptyState
          title="No chats yet"
          body="Start a thread about the product, the portfolio, or the role you want. BuildGPT will stay on the work."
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
