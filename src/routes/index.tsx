import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import { LandingPreview } from "@/components/landing-preview";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/")({ component: Home });

const TOOLS = [
  {
    n: "01",
    title: "Chat",
    href: "/studio/chat" as const,
    body: "A working partner for product questions, copy, and the next concrete step — not a novelty bot.",
  },
  {
    n: "02",
    title: "MVP studio",
    href: "/studio/mvp" as const,
    body: "Turn a messy idea into a named product, a short feature list, a realistic stack, and a two-week plan.",
  },
  {
    n: "03",
    title: "Portfolio",
    href: "/studio/portfolio" as const,
    body: "Write the story of the work so a hiring manager understands it in under a minute.",
  },
  {
    n: "04",
    title: "ATS resume",
    href: "/studio/resume" as const,
    body: "Structure a resume for applicant tracking systems and humans. Free, and yours to edit.",
  },
];

const FAQS = [
  {
    q: "Is BuildGPT actually free?",
    a: "The core loop is free: chat, MVP briefs, portfolios, and ATS resumes, saved to your account. No paywall on the desk.",
  },
  {
    q: "Will it invent jobs or degrees?",
    a: "No. The studio is instructed not to fabricate employers, schools, or metrics. Missing facts stay missing so you can fill them honestly.",
  },
  {
    q: "Does my work persist?",
    a: "Yes. Sign in with Google, X, or email. Chats and documents live on your account and are there when you come back.",
  },
  {
    q: "Can I print or copy a resume?",
    a: "Yes. Print a single-column ATS resume from the studio, or copy it as Markdown to paste anywhere.",
  },
];

function Home() {
  return (
    <div className="min-h-screen bg-bg text-fg">
      <SiteHeader />
      <main>
        <section className="mx-auto grid max-w-6xl gap-12 px-4 py-14 sm:px-6 lg:grid-cols-[1.12fr_0.88fr] lg:py-20">
          <div className="stagger-in space-y-6">
            <Badge>Independent studio · free core tools</Badge>
            <h1 className="font-display text-5xl tracking-tight sm:text-6xl lg:text-7xl">
              Build the small thing. Tell the story. Pass the screen.
            </h1>
            <p className="max-w-xl text-lg text-muted">
              BuildGPT is a working studio for MVPs, portfolios, and ATS-ready resumes —
              with a chat that stays on the job. Founded by Saivignesh Koturi.
            </p>
            <div className="flex flex-wrap gap-3">
              <Button asChild size="lg">
                <Link to="/login" search={{ mode: "signup" }}>
                  Create a free account
                  <ArrowRight className="size-4" />
                </Link>
              </Button>
              <Button asChild size="lg" variant="outline">
                <Link to="/studio">Open studio</Link>
              </Button>
            </div>
            <p className="text-sm text-subtle">
              Sign in with Google, X, or email. Light and dark. Your work stays on your account.
            </p>
          </div>
          <LandingPreview />
        </section>

        <section id="tools" className="border-t border-line">
          <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
            <p className="text-xs font-medium tracking-[0.18em] text-muted uppercase">The desk</p>
            <h2 className="mt-3 max-w-2xl font-display text-4xl tracking-tight sm:text-5xl">
              Four tools. One account. No theatre.
            </h2>
            <ol className="mt-12 divide-y divide-line border-y border-line">
              {TOOLS.map((tool) => (
                <li
                  key={tool.n}
                  className="grid gap-3 py-8 sm:grid-cols-[4rem_1fr_auto] sm:items-baseline"
                >
                  <span className="font-mono text-sm tabular-nums text-subtle">{tool.n}</span>
                  <div className="max-w-2xl">
                    <h3 className="font-display text-3xl tracking-tight">{tool.title}</h3>
                    <p className="mt-2 text-muted">{tool.body}</p>
                  </div>
                  <Link
                    to={tool.href}
                    className="text-sm text-fg underline-offset-4 hover:underline"
                  >
                    Open
                  </Link>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section id="method" className="border-t border-line bg-card">
          <div className="mx-auto grid max-w-6xl gap-10 px-4 py-16 sm:px-6 lg:grid-cols-3">
            {[
              {
                n: "Brief",
                t: "Dump the raw material.",
                d: "A half-formed idea, a job description, or a list of projects. The studio does not need it polished.",
              },
              {
                n: "Draft",
                t: "Get a serious first pass.",
                d: "Grok writes a structured brief, a portfolio narrative, or an ATS-shaped resume. You stay in control of every line.",
              },
              {
                n: "Ship",
                t: "Edit, save, print, repeat.",
                d: "Everything lives on your account. Come back tonight or in a month — the desk is still there.",
              },
            ].map((step) => (
              <div key={step.n} className="space-y-3">
                <p className="text-xs font-medium tracking-[0.18em] text-muted uppercase">
                  {step.n}
                </p>
                <h3 className="font-display text-2xl tracking-tight">{step.t}</h3>
                <p className="text-sm leading-relaxed text-muted">{step.d}</p>
              </div>
            ))}
          </div>
        </section>

        <section id="free" className="border-t border-line">
          <div className="mx-auto grid max-w-6xl gap-10 px-4 py-16 sm:px-6 lg:grid-cols-[0.9fr_1.1fr] lg:items-center">
            <div>
              <p className="text-xs font-medium tracking-[0.18em] text-muted uppercase">Price</p>
              <h2 className="mt-3 font-display text-4xl tracking-tight sm:text-5xl">
                Free on purpose.
              </h2>
            </div>
            <ul className="space-y-4 text-muted">
              <li className="border-b border-line pb-4">
                Chat, MVP briefs, portfolios, and ATS resumes — included.
              </li>
              <li className="border-b border-line pb-4">
                Saved to your account. Print and copy as Markdown.
              </li>
              <li>No subscription required to use the core loop.</li>
            </ul>
          </div>
        </section>

        <section id="founder" className="border-t border-line bg-card">
          <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
            <p className="text-xs font-medium tracking-[0.18em] text-muted uppercase">Founder</p>
            <h2 className="mt-3 max-w-3xl font-display text-4xl tracking-tight sm:text-5xl">
              A letter from Saivignesh Koturi
            </h2>
            <div className="mt-10 max-w-2xl space-y-5 text-lg leading-relaxed text-muted">
              <p>
                I built BuildGPT because the people who most need a clean brief, a readable
                portfolio, or a resume that survives a parser are the least served by expensive
                “AI career” products.
              </p>
              <p>
                The studio is small on purpose. Four tools. Honest copy. A chat that would rather
                give you a next step than a pep talk. If you are a student, a freelancer, or a
                founder with two weeks and no team, this desk is for you.
              </p>
              <p>— Saivignesh Koturi</p>
            </div>
            <Button asChild className="mt-8" variant="outline">
              <Link to="/about">Read about the studio</Link>
            </Button>
          </div>
        </section>

        <section id="faq" className="border-t border-line">
          <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
            <p className="text-xs font-medium tracking-[0.18em] text-muted uppercase">FAQ</p>
            <h2 className="mt-3 font-display text-4xl tracking-tight">Straight answers.</h2>
            <div className="mt-10 divide-y divide-line border-y border-line">
              {FAQS.map((item) => (
                <details key={item.q} className="group py-5">
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-left font-display text-2xl tracking-tight">
                    {item.q}
                    <span className="text-subtle transition-transform duration-150 group-open:rotate-45">
                      +
                    </span>
                  </summary>
                  <p className="mt-3 max-w-2xl text-muted">{item.a}</p>
                </details>
              ))}
            </div>
          </div>
        </section>

        <section className="border-t border-line bg-card">
          <div className="mx-auto flex max-w-6xl flex-col gap-6 px-4 py-16 sm:px-6 sm:flex-row sm:items-end sm:justify-between">
            <div className="max-w-xl">
              <h2 className="font-display text-4xl tracking-tight sm:text-5xl">
                Open a desk. Start with one paragraph.
              </h2>
              <p className="mt-4 text-muted">
                Create an account and pick a tool. The first draft is minutes, not a weekend.
              </p>
            </div>
            <Button asChild size="lg">
              <Link to="/login" search={{ mode: "signup" }}>
                Create a free account
                <ArrowRight className="size-4" />
              </Link>
            </Button>
          </div>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
