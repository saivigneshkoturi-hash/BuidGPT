import { Link, Outlet, useRouterState } from "@tanstack/react-router";
import { CircleUser, MessageSquare } from "lucide-react";
import { AuthMenu } from "@/components/auth-menu";
import { Wordmark } from "@/components/mark";
import { ThemeToggle } from "@/components/theme-toggle";
import { cn } from "@/lib/utils";

const ITEMS = [
  { to: "/studio/chat", label: "Chat", icon: MessageSquare, exact: false },
] as const;

function isActive(pathname: string, to: string, exact: boolean) {
  if (exact) return pathname === to;
  return pathname === to || pathname.startsWith(`${to}/`);
}

export function StudioShell() {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const accountActive = pathname.startsWith("/studio/account");
  const isThread = /^\/studio\/chat\/.+/.test(pathname);

  return (
    <div className="min-h-screen bg-bg text-fg">
      <aside className="no-print fixed inset-y-0 left-0 z-30 hidden w-60 flex-col border-r border-line bg-card md:flex">
        <div className="flex h-16 items-center px-5">
          <Link to="/">
            <Wordmark />
          </Link>
        </div>
        <nav className="flex flex-1 flex-col gap-1 px-3 py-2">
          {ITEMS.map((item) => {
            const active = isActive(pathname, item.to, item.exact);
            const Icon = item.icon;
            return (
              <Link
                key={item.to}
                to={item.to}
                className={cn(
                  "flex h-11 items-center gap-3 rounded-md px-3 text-sm transition-colors",
                  active ? "bg-fill text-fg" : "text-muted hover:bg-fill/70 hover:text-fg",
                )}
              >
                <Icon className="size-4" />
                {item.label}
              </Link>
            );
          })}
          <div className="mt-auto">
            <Link
              to="/studio/account"
              className={cn(
                "flex h-11 items-center gap-3 rounded-md px-3 text-sm transition-colors",
                accountActive ? "bg-fill text-fg" : "text-muted hover:bg-fill/70 hover:text-fg",
              )}
            >
              <CircleUser className="size-4" />
              Account
            </Link>
          </div>
        </nav>
        <p className="px-5 pb-5 text-[0.6875rem] leading-5 text-subtle">
          Founded by Saivignesh Koturi
        </p>
      </aside>

      <div className="md:pl-60">
        <header className="no-print sticky top-0 z-20 flex h-16 items-center justify-between border-b border-line bg-bg/85 px-4 backdrop-blur-md">
          <Link to="/" className="md:hidden">
            <Wordmark />
          </Link>
          <p className="hidden font-display text-lg tracking-tight text-muted md:block">
            Chat
          </p>
          <div className="ml-auto flex items-center gap-1">
            <ThemeToggle />
            <AuthMenu />
          </div>
        </header>
        <main
          className={
            isThread
              ? "h-[calc(100dvh-4rem-4rem)] overflow-hidden md:h-[calc(100dvh-4rem)]"
              : "px-4 py-6 pb-24 sm:px-6 md:pb-10"
          }
        >
          <Outlet />
        </main>
      </div>

      <nav className="no-print fixed inset-x-0 bottom-0 z-30 border-t border-line bg-card md:hidden">
        <div className="grid grid-cols-2">
          {ITEMS.map((item) => {
            const active = isActive(pathname, item.to, item.exact);
            const Icon = item.icon;
            return (
              <Link
                key={item.to}
                to={item.to}
                className={cn(
                  "flex h-16 flex-col items-center justify-center gap-1 text-[0.65rem] font-medium",
                  active ? "text-fg" : "text-subtle",
                )}
              >
                <Icon className="size-4" />
                {item.label}
              </Link>
            );
          })}
          <Link
            to="/studio/account"
            className={cn(
              "flex h-16 flex-col items-center justify-center gap-1 text-[0.65rem] font-medium",
              accountActive ? "text-fg" : "text-subtle",
            )}
          >
            <CircleUser className="size-4" />
            Account
          </Link>
        </div>
      </nav>
    </div>
  );
}
