import { Link } from "@tanstack/react-router";
import { Wordmark } from "@/components/mark";

export function SiteFooter() {
  return (
    <footer className="no-print border-t border-line">
      <div className="mx-auto flex max-w-6xl flex-col gap-8 px-4 py-12 sm:flex-row sm:items-end sm:justify-between sm:px-6">
        <div className="space-y-3">
          <Wordmark />
          <p className="max-w-sm text-sm text-muted">
            A free Indian assistant for chat, code, and images.
            Founded by Saivignesh Koturi.
          </p>
        </div>
        <div className="flex flex-wrap gap-x-6 gap-y-2 text-sm text-muted">
          <Link to="/about" className="hover:text-fg">
            About
          </Link>
          <Link to="/login" search={{ mode: "signin" }} className="hover:text-fg">
            Sign in
          </Link>
          <Link to="/studio" className="hover:text-fg">
            Chat
          </Link>
          <a href="/#faq" className="hover:text-fg">
            FAQ
          </a>
        </div>
      </div>
    </footer>
  );
}
