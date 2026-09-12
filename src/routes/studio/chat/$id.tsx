import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ArrowLeft, Copy, Send, Trash2 } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { Prose } from "@/components/prose";
import { StarterChips } from "@/components/starter-chips";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import { copyText } from "@/lib/export";
import {
  deleteConversation,
  getConversation,
  sendChatMessage,
} from "@/lib/server/chat";
import { CHAT_STARTERS } from "@/lib/starters";
import type { MessageRow } from "@/lib/types";

export const Route = createFileRoute("/studio/chat/$id")({
  validateSearch: (search: Record<string, unknown>) => ({
    seed: typeof search.seed === "string" ? search.seed : undefined,
  }),
  component: ChatThread,
});

type Thread = {
  conversation: { id: number; title: string; createdAt: string; updatedAt: string };
  messages: MessageRow[];
};

function ChatThread() {
  const { id } = Route.useParams();
  const { seed } = Route.useSearch();
  const numericId = Number(id);
  const navigate = useNavigate();
  const qc = useQueryClient();
  const [draft, setDraft] = useState(seed ?? "");
  const bottom = useRef<HTMLDivElement>(null);
  const seeded = useRef(false);

  const thread = useQuery({
    queryKey: ["chat", numericId],
    queryFn: () => getConversation({ data: { id: numericId } }),
    enabled: Number.isFinite(numericId),
  });

  useEffect(() => {
    if (!seed || seeded.current) return;
    setDraft(seed);
    seeded.current = true;
    void navigate({
      to: "/studio/chat/$id",
      params: { id },
      search: { seed: undefined },
      replace: true,
    });
  }, [seed, id, navigate]);

  useEffect(() => {
    bottom.current?.scrollIntoView({ behavior: "smooth" });
  }, [thread.data?.messages.length, thread.isFetching]);

  const send = useMutation({
    mutationFn: (content: string) => sendChatMessage({ data: { id: numericId, content } }),
    onMutate: async (content) => {
      await qc.cancelQueries({ queryKey: ["chat", numericId] });
      const previous = qc.getQueryData<Thread | null>(["chat", numericId]);
      if (previous) {
        const optimistic: MessageRow = {
          id: -Date.now(),
          role: "user",
          content,
          createdAt: new Date().toISOString(),
        };
        qc.setQueryData<Thread>(["chat", numericId], {
          ...previous,
          messages: [...previous.messages, optimistic],
        });
      }
      setDraft("");
      return { previous };
    },
    onSuccess: (res, _content, ctx) => {
      if (!res.ok) {
        if (ctx?.previous) qc.setQueryData(["chat", numericId], ctx.previous);
        toast.error(res.error);
        return;
      }
      if (!res.aiOk) {
        toast.error("Saved your message, but the model could not reply.");
      }
      qc.setQueryData(["chat", numericId], {
        conversation: res.conversation,
        messages: res.messages,
      });
      void qc.invalidateQueries({ queryKey: ["chats"] });
      void qc.invalidateQueries({ queryKey: ["dashboard"] });
    },
    onError: (_err, content, ctx) => {
      if (ctx?.previous) qc.setQueryData(["chat", numericId], ctx.previous);
      setDraft(content);
      toast.error("Could not send that message.");
    },
  });

  const remove = useMutation({
    mutationFn: () => deleteConversation({ data: { id: numericId } }),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ["chats"] });
      void qc.invalidateQueries({ queryKey: ["dashboard"] });
      void navigate({ to: "/studio/chat" });
    },
  });

  if (thread.isPending) {
    return (
      <div className="mx-auto max-w-3xl space-y-4">
        <Skeleton className="h-8 w-40" />
        <Skeleton className="h-40" />
      </div>
    );
  }

  if (!thread.data) {
    return (
      <div className="mx-auto max-w-3xl space-y-3">
        <p className="text-muted">This chat does not exist.</p>
        <Button asChild variant="outline">
          <Link to="/studio/chat">Back to chats</Link>
        </Button>
      </div>
    );
  }

  const { conversation, messages } = thread.data;

  function submit() {
    const content = draft.trim();
    if (!content || send.isPending) return;
    send.mutate(content);
  }

  return (
    <div className="mx-auto flex max-w-3xl flex-col gap-4">
      <div className="flex items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-2">
          <Button asChild variant="ghost" size="icon" className="shrink-0">
            <Link to="/studio/chat" aria-label="Back to chats">
              <ArrowLeft />
            </Link>
          </Button>
          <h1 className="truncate font-display text-2xl tracking-tight">{conversation.title}</h1>
        </div>
        <Button
          variant="ghost"
          size="icon"
          aria-label="Delete chat"
          onClick={() => {
            if (window.confirm("Delete this chat?")) remove.mutate();
          }}
        >
          <Trash2 />
        </Button>
      </div>

      <div className="space-y-4 rounded-xl bg-card p-4 shadow-border sm:p-6">
        {messages.length === 0 ? (
          <div className="space-y-4">
            <p className="text-sm text-muted">
              Ask for a product name, a launch plan, a portfolio rewrite, or a resume pass. Be
              specific.
            </p>
            <StarterChips
              items={CHAT_STARTERS}
              onPick={(i) => setDraft(CHAT_STARTERS[i]!.text)}
            />
          </div>
        ) : (
          messages.map((m) => (
            <article
              key={m.id}
              className={
                m.role === "user"
                  ? "ml-auto max-w-[min(100%,36rem)] rounded-lg bg-fill px-4 py-3"
                  : "max-w-[min(100%,40rem)]"
              }
            >
              <div className="mb-1 flex items-center justify-between gap-2">
                <p className="text-[0.65rem] tracking-[0.16em] text-subtle uppercase">
                  {m.role === "user" ? "You" : "BuildGPT"}
                </p>
                {m.role === "assistant" ? (
                  <button
                    type="button"
                    className="text-subtle hover:text-fg"
                    aria-label="Copy reply"
                    onClick={async () => {
                      const ok = await copyText(m.content);
                      toast[ok ? "success" : "error"](ok ? "Copied." : "Could not copy.");
                    }}
                  >
                    <Copy className="size-3.5" />
                  </button>
                ) : null}
              </div>
              {m.role === "assistant" ? (
                <Prose text={m.content} />
              ) : (
                <p className="whitespace-pre-wrap text-sm leading-relaxed">{m.content}</p>
              )}
            </article>
          ))
        )}
        {send.isPending ? (
          <p className="shimmer bg-clip-text text-sm font-medium text-transparent">
            BuildGPT is drafting a reply
          </p>
        ) : null}
        <div ref={bottom} />
      </div>

      <form
        className="sticky bottom-20 z-10 rounded-xl bg-card p-3 shadow-border md:bottom-6"
        onSubmit={(e) => {
          e.preventDefault();
          submit();
        }}
      >
        <Textarea
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          placeholder="Write the next thing you need…"
          className="min-h-24 border-0 bg-transparent shadow-none"
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey) {
              e.preventDefault();
              submit();
            }
          }}
        />
        <div className="mt-2 flex items-center justify-between gap-3">
          <p className="text-xs text-subtle">Enter to send · Shift+Enter for a new line</p>
          <Button type="submit" disabled={send.isPending || !draft.trim()}>
            <Send className="size-4" />
            Send
          </Button>
        </div>
      </form>
    </div>
  );
}
