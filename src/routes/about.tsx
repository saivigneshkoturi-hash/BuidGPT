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
          A studio desk, not a content mill.
        </h1>
        <div className="mt-10 space-y-6 text-lg leading-relaxed text-muted">
          <p>
            BuildGPT is an independent product founded by Saivignesh Koturi. It exists for
            people who need to ship a small thing, present the work, and get past an applicant
            tracking system — without renting a dozen tools to do it.
          </p>
          <p>
            The core loop is free: a working chat, an MVP brief, a portfolio page, and an
            ATS-shaped resume. You sign in, the work stays on your account, and you can come
            back tonight or in a month. Light and dark. Google, X, or email.
          </p>
          <p>
            The model is a partner, not a ghostwriter of fake careers. It will not invent
            employers, degrees, or metrics. If a field is missing, it leaves a hole you can
            see. That is the point.
          </p>
          <p>
            The bet is modest: a student, a freelancer, or a first-time founder should be able
            to draft, edit, save, and print the artifacts that actually move a week forward.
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
