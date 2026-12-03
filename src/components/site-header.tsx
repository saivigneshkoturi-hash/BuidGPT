import { Link } from "@tanstack/react-router";
import { Menu, X } from "lucide-react";
import { useState } from "react";
import { AuthMenu } from "@/components/auth-menu";
import { Wordmark } from "@/components/mark";
import { ThemeToggle } from "@/components/theme-toggle";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const NAV = [
  { href: "/#edge", label: "Why it stands out" },
  { href: "/#tools", label: "Tools" },
  { href: "/#method", label: "Method" },
  { href: "/about", label: "About", to: "/about" as const },
];

export function SiteHeader() {
  const [open, setOpen] = useState(false);

  return (
    <header className="no-print sticky top-0 z-40 border-b border-line/80 bg-bg/85 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
        <Link to="/" className="flex items-center" onClick={() => setOpen(false)}>
          <Wordmark />
        </Link>
        <nav className="hidden items-center gap-8 text-sm text-muted md:flex">
          {NAV.map((item) =>
            item.to ? (
              <Link
                key={item.href}
                to={item.to}
                className="transition-colors hover:text-fg"
              >
                {item.label}
              </Link>
            ) : (
              <a key={item.href} href={item.href} className="transition-colors hover:text-fg">
                {item.label}
              </a>
            ),
          )}
        </nav>
        <div className="flex items-center gap-1">
          <ThemeToggle />
          <div className="hidden sm:block">
            <AuthMenu />
          </div>
          <button
            type="button"
            className="grid size-11 place-items-center rounded-md hover:bg-fill md:hidden"
            aria-label={open ? "Close menu" : "Open menu"}
            onClick={() => setOpen((v) => !v)}
          >
            {open ? <X className="size-5" /> : <Menu className="size-5" />}
          </button>
        </div>
      </div>
      <div
        className={cn(
          "border-t border-line bg-bg px-4 py-4 md:hidden",
          open ? "block" : "hidden",
        )}
      >
        <div className="flex flex-col gap-3 text-sm">
          {NAV.map((item) =>
            item.to ? (
              <Link
                key={item.href}
                to={item.to}
                className="py-2 text-muted"
                onClick={() => setOpen(false)}
              >
                {item.label}
              </Link>
            ) : (
              <a
                key={item.href}
                href={item.href}
                className="py-2 text-muted"
                onClick={() => setOpen(false)}
              >
                {item.label}
              </a>
            ),
          )}
          <div className="flex items-center gap-2 pt-2">
            <AuthMenu />
          </div>
          <Button asChild className="mt-1 w-full">
            <Link to="/studio" onClick={() => setOpen(false)}>
              Open studio
            </Link>
          </Button>
        </div>
      </div>
    </header>
  );
}
