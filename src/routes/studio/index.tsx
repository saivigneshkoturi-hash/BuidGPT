import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useMutation, useQuery } from "@tanstack/react-query";
import { ArrowUpRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useCurrentUser } from "@/lib/auth/use-current-user";
import { createConversation } from "@/lib/server/chat";
import {
  createMvp,
  createPortfolio,
  createResume,
  getDashboard,
} from "@/lib/server/studio";
import { CHAT_STARTERS } from "@/lib/starters";
import { formatWhen, isUnauthorized } from "@/lib/utils";

export const Route = createFileRoute("/studio/")({
  component: StudioHome,
});

function StudioHome() {
  const user = useCurrentUser();
  const navigate = useNavigate();
  const dash = useQuery({
    queryKey: ["dashboard"],
    queryFn: () => getDashboard(),
  });

  const newChat = useMutation({
    mutationFn: (seed?: string) =>
      createConversation().then((res) => ({ ...res, seed })),
    onSuccess: (res) =>
      navigate({
        to: "/studio/chat/$id",
        params: { id: String(res.id) },
        search: { seed: res.seed },
      }),
  });
  const newMvp = useMutation({
    mutationFn: () => createMvp(),
    onSuccess: (res) => navigate({ to: "/studio/mvp/$id", params: { id: String(res.id) } }),
  });
  const newPort = useMutation({
    mutationFn: () => createPortfolio(),
    onSuccess: (res) =>
      navigate({ to: "/studio/portfolio/$id", params: { id: String(res.id) } }),
  });
  const newResume = useMutation({
    mutationFn: () => createResume(),
    onSuccess: (res) => navigate({ to: "/studio/resume/$id", params: { id: String(res.id) } }),
  });

  if (dash.error && isUnauthorized(dash.error)) {
    /* layout already gates */
  }

  const name = user?.displayName?.split(" ")[0] ?? "there";
  const data = dash.data;

  return (
    <div className="mx-auto max-w-5xl space-y-10">
      <header className="space-y-2">
        <p className="text-xs font-medium tracking-[0.18em] text-muted uppercase">Overview</p>
        <h1 className="font-display text-4xl tracking-tight sm:text-5xl">
          Good to see you, {name}.
        </h1>
        <p className="max-w-xl text-muted">
          Pick a desk and keep moving. Everything here is saved to your account.
        </p>
      </header>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { label: "Start a chat", run: () => newChat.mutate(undefined), busy: newChat.isPending },
          { label: "New MVP brief", run: () => newMvp.mutate(), busy: newMvp.isPending },
          { label: "New portfolio", run: () => newPort.mutate(), busy: newPort.isPending },
          { label: "New resume", run: () => newResume.mutate(), busy: newResume.isPending },
        ].map((action) => (
          <Button
            key={action.label}
            variant="outline"
            className="h-auto justify-between px-4 py-4 text-left"
            disabled={action.busy}
            onClick={action.run}
          >
            <span>{action.busy ? "Opening…" : action.label}</span>
            <ArrowUpRight className="size-4" />
          </Button>
        ))}
      </div>

      <section className="space-y-3">
        <h2 className="font-display text-2xl tracking-tight">Start from a sentence</h2>
        <div className="flex flex-wrap gap-2">
          {CHAT_STARTERS.map((s) => (
            <button
              key={s.label}
              type="button"
              disabled={newChat.isPending}
              onClick={() => newChat.mutate(s.text)}
              className="h-11 rounded-full bg-card px-4 text-sm text-muted shadow-border transition-[color,transform] duration-150 hover:text-fg active:scale-[0.98] disabled:opacity-60"
            >
              {s.label}
            </button>
          ))}
        </div>
      </section>

      {dash.isPending ? (
        <div className="grid gap-3 sm:grid-cols-2">
          <Skeleton className="h-28" />
          <Skeleton className="h-28" />
        </div>
      ) : data ? (
        <>
          <dl className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {[
              { k: "Chats", v: data.counts.chats },
              { k: "MVPs", v: data.counts.mvps },
              { k: "Portfolios", v: data.counts.portfolios },
              { k: "Resumes", v: data.counts.resumes },
            ].map((s) => (
              <div key={s.k} className="rounded-xl bg-card p-4 shadow-border">
                <dt className="text-xs tracking-[0.14em] text-subtle uppercase">{s.k}</dt>
                <dd className="mt-2 font-mono text-2xl tabular-nums">{s.v}</dd>
              </div>
            ))}
          </dl>

          <section className="space-y-4">
            <h2 className="font-display text-2xl tracking-tight">Recent</h2>
            <div className="grid gap-3 lg:grid-cols-2">
              <RecentChats
                items={data.chats.map((c) => ({
                  id: c.id,
                  name: c.title,
                  when: c.updatedAt,
                }))}
              />
              <RecentBlock
                title="MVPs"
                href="/studio/mvp"
                items={data.mvps.map((c) => ({
                  id: c.id,
                  name: c.name,
                  when: c.updatedAt,
                  to: "/studio/mvp/$id" as const,
                }))}
              />
              <RecentBlock
                title="Portfolios"
                href="/studio/portfolio"
                items={data.portfolios.map((c) => ({
                  id: c.id,
                  name: c.name,
                  when: c.updatedAt,
                  to: "/studio/portfolio/$id" as const,
                }))}
              />
              <RecentBlock
                title="Resumes"
                href="/studio/resume"
                items={data.resumes.map((c) => ({
                  id: c.id,
                  name: c.name,
                  when: c.updatedAt,
                  to: "/studio/resume/$id" as const,
                }))}
              />
            </div>
          </section>
        </>
      ) : (
        <p className="text-sm text-muted">Could not load the studio. Refresh and try again.</p>
      )}
    </div>
  );
}

function RecentChats({
  items,
}: {
  items: { id: number; name: string; when: string }[];
}) {
  return (
    <div className="rounded-xl bg-card p-5 shadow-border">
      <div className="mb-3 flex items-center justify-between">
        <h3 className="text-sm font-medium">Chats</h3>
        <Link to="/studio/chat" className="text-xs text-muted hover:text-fg">
          View all
        </Link>
      </div>
      {items.length === 0 ? (
        <p className="text-sm text-subtle">Nothing here yet.</p>
      ) : (
        <ul className="space-y-2">
          {items.map((item) => (
            <li key={item.id}>
              <Link
                to="/studio/chat/$id"
                params={{ id: String(item.id) }}
                search={{ seed: undefined }}
                className="flex items-center justify-between gap-3 py-1 text-sm"
              >
                <span className="truncate">{item.name}</span>
                <span className="shrink-0 text-xs text-subtle">{formatWhen(item.when)}</span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function RecentBlock({
  title,
  href,
  items,
}: {
  title: string;
  href: "/studio/mvp" | "/studio/portfolio" | "/studio/resume";
  items: {
    id: number;
    name: string;
    when: string;
    to: "/studio/mvp/$id" | "/studio/portfolio/$id" | "/studio/resume/$id";
  }[];
}) {
  return (
    <div className="rounded-xl bg-card p-5 shadow-border">
      <div className="mb-3 flex items-center justify-between">
        <h3 className="text-sm font-medium">{title}</h3>
        <Link to={href} className="text-xs text-muted hover:text-fg">
          View all
        </Link>
      </div>
      {items.length === 0 ? (
        <p className="text-sm text-subtle">Nothing here yet.</p>
      ) : (
        <ul className="space-y-2">
          {items.map((item) => (
            <li key={item.id}>
              <Link
                to={item.to}
                params={{ id: String(item.id) }}
                className="flex items-center justify-between gap-3 py-1 text-sm"
              >
                <span className="truncate">{item.name}</span>
                <span className="shrink-0 text-xs text-subtle">{formatWhen(item.when)}</span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
