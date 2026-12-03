import { createFileRoute, Link } from "@tanstack/react-router";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/about")({ component: AboutPage });

function AboutPage() {
  return (
    <div className="min-h-screen bg-bg text-fg">
      <SiteHeader />
      <main className="mx-auto max-w-3xl px-4 py-14 sm:px-6 sm:py-20">
        <p className="text-xs font-medium tracking-[0.18em] text-muted uppercase">About</p>
        <h1 className="mt-3 font-display text-5xl tracking-tight sm:text-6xl">
          A free assistant, built in India.
        </h1>
        <div className="mt-10 space-y-6 text-lg leading-relaxed text-muted">
          <p>
            BuildGPT is an independent product founded by Saivignesh Koturi. It is a free
            English assistant for India: a straight answer, working code, or an image in the
            same thread.
          </p>
          <p>
            Your account keeps the conversation. You can store a short memory (name, exam,
            notes), upload a photo for the model to read, speak into the composer, group
            chats into projects, and share a read-only link.
          </p>
          <p>
            The model answers the question you asked. It does not turn a simple request into
            a lecture, and it keeps money, exams, and cities in an Indian frame when that is
            what you are talking about.
          </p>
        </div>
        <div className="mt-12 flex flex-wrap gap-3">
          <Button asChild size="lg">
            <Link to="/login" search={{ mode: "signup" }}>
              Create a free account
            </Link>
          </Button>
          <Button asChild size="lg" variant="outline">
            <Link to="/studio">Open studio</Link>
          </Button>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
