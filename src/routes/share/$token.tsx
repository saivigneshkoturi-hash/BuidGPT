import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { Prose } from "@/components/prose";
import { Wordmark } from "@/components/mark";
import { unpackImage } from "@/lib/media";
import { getSharedConversation } from "@/lib/server/chat";

export const Route = createFileRoute("/share/$token")({
  component: SharedChat,
});

function SharedChat() {
  const { token } = Route.useParams();
  const query = useQuery({
    queryKey: ["share", token],
    queryFn: () => getSharedConversation({ data: { token } }),
  });

  return (
    <div className="min-h-screen bg-bg text-fg">
      <header className="flex h-16 items-center justify-between border-b border-line px-4">
        <Link to="/">
          <Wordmark />
        </Link>
        <Link to="/login" search={{ mode: "signup" }} className="text-sm text-muted">
          Make your own
        </Link>
      </header>
      <main className="mx-auto max-w-3xl space-y-5 px-4 py-8">
        {query.isPending ? <p className="text-muted">Loading…</p> : null}
        {query.data === null ? <p className="text-muted">This chat is not shared.</p> : null}
        {query.data ? (
          <>
            <h1 className="font-display text-4xl tracking-tight">{query.data.title}</h1>
            {query.data.messages.map((message) => {
              const image = message.role === "assistant" ? unpackImage(message.content) : null;
              return (
                <article key={message.id} className="space-y-2">
                  <p className="text-[0.65rem] tracking-[0.16em] text-subtle uppercase">
                    {message.role === "user" ? "You" : "BuildGPT"}
                  </p>
                  {image ? (
                    <img src={image.src} alt={image.caption} className="max-h-[28rem] rounded-xl" />
                  ) : message.role === "assistant" ? (
                    <Prose text={message.content} />
                  ) : (
                    <p className="whitespace-pre-wrap text-sm">{message.content.slice(0, 2000)}</p>
                  )}
                </article>
              );
            })}
          </>
        ) : null}
      </main>
    </div>
  );
}
