import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ArrowLeft, Copy, Download, Mic, Paperclip, Send, Share2, Trash2, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { Prose } from "@/components/prose";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import { CHAT_MODES, modePlaceholder, type ChatMode } from "@/lib/chat-modes";
import { copyText } from "@/lib/export";
import { splitUserMessage, packUserMessage, unpackImage, type PackedFile } from "@/lib/media";
import {
  deleteConversation,
  getConversation,
  listProjects,
  renameConversation,
  sendChatMessage,
  setConversationProject,
  shareConversation,
} from "@/lib/server/chat";
import { CHAT_STARTERS } from "@/lib/starters";
import { cn } from "@/lib/utils";
import type { MessageRow } from "@/lib/types";

export const Route = createFileRoute("/studio/chat/$id")({
  validateSearch: (search: Record<string, unknown>) => ({
    seed: typeof search.seed === "string" ? search.seed : undefined,
  }),
  component: ChatThread,
});

type Thread = {
  conversation: {
    id: number;
    title: string;
    pinned: boolean;
    projectId: number | null;
    shareToken: string | null;
    createdAt: string;
    updatedAt: string;
  };
  messages: MessageRow[];
};

const TEXT_EXT = new Set(["txt", "md", "csv", "json", "js", "ts", "py", "html", "css", "xml"]);

function ChatThread() {
  const { id } = Route.useParams();
  const { seed } = Route.useSearch();
  const numericId = Number(id);
  const navigate = useNavigate();
  const qc = useQueryClient();
  const [draft, setDraft] = useState(seed ?? "");
  const [mode, setMode] = useState<ChatMode>("chat");
  const [files, setFiles] = useState<PackedFile[]>([]);
  const [titleDraft, setTitleDraft] = useState<string | null>(null);
  const [fail, setFail] = useState<string | null>(null);
  const [hearing, setHearing] = useState(false);
  const bottom = useRef<HTMLDivElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);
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
    mutationFn: (content: string) =>
      sendChatMessage({ data: { id: numericId, content, mode } }),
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
        setFail("The model could not reply. Try a shorter message.");
      } else {
        setFail(null);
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
      const split = splitUserMessage(content);
      setDraft(split.note);
      setFiles(split.files);
      setFail("Could not send. Check your connection and try again.");
    },
  });

  const rename = useMutation({
    mutationFn: (title: string) => renameConversation({ data: { id: numericId, title } }),
    onSuccess: (res) => {
      if (!res.ok) {
        toast.error(res.error);
        return;
      }
      qc.setQueryData<Thread | null>(["chat", numericId], (prev) =>
        prev ? { ...prev, conversation: res.conversation } : prev,
      );
      void qc.invalidateQueries({ queryKey: ["chats"] });
    },
  });

  const projects = useQuery({ queryKey: ["projects"], queryFn: () => listProjects() });

  const share = useMutation({
    mutationFn: () => shareConversation({ data: { id: numericId } }),
    onSuccess: async (res) => {
      if (!res.ok) {
        toast.error(res.error);
        return;
      }
      const url = `${window.location.origin}/share/${res.token}`;
      const ok = await copyText(url);
      toast[ok ? "success" : "error"](ok ? "Share link copied." : url);
    },
  });

  const assign = useMutation({
    mutationFn: (projectId: number | null) => setConversationProject({ data: { id: numericId, projectId } }),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ["chat", numericId] });
      void qc.invalidateQueries({ queryKey: ["chats"] });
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
    const note = draft.trim();
    if ((!note && files.length === 0) || send.isPending) return;
    const content = packUserMessage(note || "Look at the attached file.", files);
    setFiles([]);
    send.mutate(content);
  }

  function listen() {
    type Rec = {
      lang: string;
      interimResults: boolean;
      onstart: (() => void) | null;
      onend: (() => void) | null;
      onerror: (() => void) | null;
      onresult: ((event: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
      start: () => void;
    };
    const host = window as unknown as {
      SpeechRecognition?: new () => Rec;
      webkitSpeechRecognition?: new () => Rec;
    };
    const Ctor = host.SpeechRecognition ?? host.webkitSpeechRecognition;
    if (!Ctor) {
      toast.error("Voice input needs Chrome or Edge.");
      return;
    }
    const rec = new Ctor();
    rec.lang = "en-IN";
    rec.interimResults = false;
    rec.onstart = () => setHearing(true);
    rec.onend = () => setHearing(false);
    rec.onerror = () => setHearing(false);
    rec.onresult = (event) => {
      const said = event.results[0]?.[0]?.transcript ?? "";
      setDraft((prev) => (prev ? `${prev} ${said}` : said));
    };
    rec.start();
  }

  async function onPickFiles(list: FileList | null) {
    if (!list) return;
    const next: PackedFile[] = [];
    for (const file of Array.from(list).slice(0, 3)) {
      const ext = file.name.split(".").pop()?.toLowerCase() ?? "";
      if (file.type.startsWith("image/")) {
        if (file.size > 25 * 1024 * 1024) {
          toast.error(`${file.name} is too large. Use an image under 25 MB.`);
          continue;
        }
        try {
          const body = await shrinkImage(file);
          next.push({ name: file.name, kind: "image", body });
        } catch {
          toast.error(`${file.name} could not be read. Try a JPG or PNG under 25 MB.`);
        }
        continue;
      }
      if (!TEXT_EXT.has(ext)) {
        toast.error(`${file.name} is not a text file I can read.`);
        continue;
      }
      if (file.size > 80_000) {
        toast.error(`${file.name} is too large. Keep text files under 80 KB.`);
        continue;
      }
      next.push({ name: file.name, kind: "text", body: await file.text() });
    }
    setFiles((prev) => [...prev, ...next].slice(0, 3));
    if (fileRef.current) fileRef.current.value = "";
  }

  return (
    <div className="mx-auto flex h-full max-w-3xl flex-col">
      <div className="flex shrink-0 items-center justify-between gap-2 border-b border-line px-3 py-2">
        <div className="flex min-w-0 items-center gap-1">
          <Button asChild variant="ghost" size="icon" className="size-11 shrink-0">
            <Link to="/studio/chat" aria-label="Back to chats">
              <ArrowLeft />
            </Link>
          </Button>
          {titleDraft === null ? (
            <button
              type="button"
              className="truncate text-left font-display text-xl tracking-tight"
              onClick={() => setTitleDraft(conversation.title)}
            >
              {conversation.title}
            </button>
          ) : (
            <input
              autoFocus
              value={titleDraft}
              onChange={(e) => setTitleDraft(e.target.value)}
              onBlur={() => {
                const next = titleDraft.trim();
                setTitleDraft(null);
                if (next && next !== conversation.title) rename.mutate(next);
              }}
              onKeyDown={(e) => {
                if (e.key === "Enter") (e.target as HTMLInputElement).blur();
              }}
              className="min-w-0 flex-1 bg-transparent font-display text-xl tracking-tight outline-none"
              aria-label="Rename chat"
            />
          )}
        </div>
        <div className="flex items-center gap-1">
          <select
            aria-label="Project"
            className="hidden h-11 max-w-36 rounded-md bg-fill px-2 text-xs sm:block"
            value={conversation.projectId ?? ""}
            onChange={(e) => assign.mutate(e.target.value ? Number(e.target.value) : null)}
          >
            <option value="">No project</option>
            {(projects.data ?? []).map((project) => (
              <option key={project.id} value={project.id}>
                {project.name}
              </option>
            ))}
          </select>
          <Button variant="ghost" size="icon" className="size-11" aria-label="Copy share link" onClick={() => share.mutate()}>
            <Share2 />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            className="size-11"
            aria-label="Delete chat"
            onClick={() => {
              if (window.confirm("Delete this chat?")) remove.mutate();
            }}
          >
            <Trash2 />
          </Button>
        </div>
      </div>

      <div className="min-h-0 flex-1 space-y-5 overflow-y-auto px-3 py-4 sm:px-4">
        {messages.length === 0 ? (
          <div className="mx-auto flex max-w-lg flex-col gap-3 pt-8">
            <p className="text-center font-display text-3xl tracking-tight">Ask anything</p>
            <p className="text-center text-sm text-muted">English only. Code and images stay in this thread.</p>
            <div className="mt-4 grid gap-2">
              {CHAT_STARTERS.map((starter, i) => (
                <button
                  key={starter.label}
                  type="button"
                  className="rounded-xl bg-card px-4 py-3 text-left text-sm shadow-border"
                  onClick={() => {
                    if (starter.mode) setMode(starter.mode);
                    setDraft(starter.text);
                  }}
                >
                  <span className="block text-xs tracking-wide text-subtle uppercase">{starter.label}</span>
                  <span className="mt-1 block text-fg">{starter.text}</span>
                </button>
              ))}
            </div>
          </div>
        ) : (
          messages.map((m) => {
            const image = m.role === "assistant" ? unpackImage(m.content) : null;
            return (
            <article
              key={m.id}
              className={
                m.role === "user"
                  ? "ml-auto max-w-[min(100%,32rem)] rounded-2xl bg-fill px-4 py-3"
                  : "max-w-[min(100%,40rem)] rounded-2xl px-1 py-1"
              }
            >
              <div className="mb-1 flex items-center justify-between gap-2">
                <p className="text-[0.65rem] tracking-[0.16em] text-subtle uppercase">
                  {m.role === "user" ? "You" : "BuildGPT"}
                </p>
                {m.role === "assistant" ? (
                  <div className="flex items-center gap-2">
                    {image ? (
                      <a
                        href={image.src}
                        download="buildgpt-image.jpg"
                        className="inline-flex size-9 items-center justify-center text-subtle hover:text-fg"
                        aria-label="Download image"
                      >
                        <Download className="size-3.5" />
                      </a>
                    ) : null}
                    <button
                      type="button"
                      className="inline-flex size-9 items-center justify-center text-subtle hover:text-fg"
                      aria-label="Copy reply"
                      onClick={async () => {
                        const ok = await copyText(image ? image.caption : m.content);
                        toast[ok ? "success" : "error"](ok ? "Copied." : "Could not copy.");
                      }}
                    >
                      <Copy className="size-3.5" />
                    </button>
                  </div>
                ) : null}
              </div>
              {image ? (
                <figure className="space-y-2">
                  <img
                    src={image.src}
                    alt={image.caption}
                    className="max-h-[28rem] w-full rounded-xl bg-fill object-contain"
                  />
                  <figcaption className="text-sm text-muted">{image.caption}</figcaption>
                </figure>
              ) : m.role === "assistant" ? (
                <Prose text={m.content} />
              ) : (
                <UserBubble content={m.content} />
              )}
            </article>
            );
          })
        )}
        {send.isPending ? (
          <p className="shimmer bg-clip-text text-sm font-medium text-transparent">
            {mode === "image" ? "Making the image…" : mode === "code" ? "Writing the code…" : "Thinking…"}
          </p>
        ) : null}
        {fail && !send.isPending ? (
          <p className="rounded-xl bg-fill px-4 py-3 text-sm text-muted">{fail}</p>
        ) : null}
        <div ref={bottom} />
      </div>

      <form
        className="shrink-0 border-t border-line bg-bg px-3 py-2"
        onSubmit={(e) => {
          e.preventDefault();
          submit();
        }}
      >
        <div className="mb-1 flex gap-1 overflow-x-auto">
          {CHAT_MODES.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setMode(item.id)}
              className={cn(
                "h-11 shrink-0 rounded-full px-4 text-xs font-medium",
                mode === item.id ? "bg-primary text-primary-fg" : "bg-fill text-muted",
              )}
            >
              {item.label}
            </button>
          ))}
        </div>
        <Textarea
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          placeholder={modePlaceholder(mode)}
          className="min-h-12 border-0 bg-transparent px-1 shadow-none sm:min-h-16"
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey) {
              e.preventDefault();
              submit();
            }
          }}
        />
        {files.length > 0 ? (
          <ul className="mt-1 flex flex-wrap gap-2">
            {files.map((file) => (
              <li key={file.name} className="flex items-center gap-1 rounded-full bg-fill px-3 py-1 text-xs">
                {file.name}
                <button
                  type="button"
                  aria-label={`Remove ${file.name}`}
                  className="inline-flex size-8 items-center justify-center"
                  onClick={() => setFiles((prev) => prev.filter((item) => item !== file))}
                >
                  <X className="size-3" />
                </button>
              </li>
            ))}
          </ul>
        ) : null}
        <div className="mt-1 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <input
              ref={fileRef}
              type="file"
              className="hidden"
              accept=".txt,.md,.csv,.json,.js,.ts,.py,.html,.css,.xml,image/*"
              multiple
              onChange={(e) => void onPickFiles(e.target.files)}
            />
            <Button type="button" variant="ghost" size="icon" className="size-11" aria-label="Attach a file" onClick={() => fileRef.current?.click()}>
              <Paperclip />
            </Button>
            <Button type="button" variant="ghost" size="icon" className="size-11" aria-label="Voice input" onClick={listen}>
              <Mic className={hearing ? "text-fg" : undefined} />
            </Button>
            <p className="hidden text-xs text-subtle sm:block">Enter to send</p>
          </div>
          <Button type="submit" className="h-11 px-5" disabled={send.isPending || (!draft.trim() && files.length === 0)}>
            <Send className="size-4" />
            Send
          </Button>
        </div>
      </form>
    </div>
  );
}

function shrinkImage(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      const max = 1600;
      const scale = Math.min(1, max / Math.max(img.width, img.height));
      const canvas = document.createElement("canvas");
      canvas.width = Math.max(1, Math.round(img.width * scale));
      canvas.height = Math.max(1, Math.round(img.height * scale));
      const ctx = canvas.getContext("2d");
      if (!ctx) {
        URL.revokeObjectURL(url);
        reject(new Error("canvas"));
        return;
      }
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      URL.revokeObjectURL(url);
      resolve(canvas.toDataURL("image/jpeg", 0.82));
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("image"));
    };
    img.src = url;
  });
}

function UserBubble({ content }: { content: string }) {
  const split = splitUserMessage(content);
  return (
    <div className="space-y-2">
      {split.files.map((file) =>
        file.kind === "image" ? (
          <img key={file.name} src={file.body} alt={file.name} className="max-h-48 rounded-md object-contain" />
        ) : (
          <p key={file.name} className="text-xs text-subtle">
            Attached {file.name}
          </p>
        ),
      )}
      {split.note ? <p className="whitespace-pre-wrap text-sm leading-relaxed">{split.note}</p> : null}
    </div>
  );
}
