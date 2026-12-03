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
    body: "Ask in English. You get the answer itself — fees, GST, exams, or a plain question.",
  },
  {
    n: "02",
    title: "Code",
    href: "/studio/chat" as const,
    body: "Ask for a script and get working code you can copy. GST totals, UPI checks, small utilities.",
  },
  {
    n: "03",
    title: "Images",
    href: "/studio/chat" as const,
    body: "Describe the picture. It shows up in the same thread, ready to download.",
  },
];

const EDGE = [
  { n: "01", t: "Vision", d: "Photograph a homework sheet or a screenshot. BuildGPT reads it and answers in English." },
  { n: "02", t: "Memory", d: "Save your name, exam, and notes once. Every later chat already knows them." },
  { n: "03", t: "Share", d: "One tap makes a public read-only link. No ads, no extra account for the reader." },
  { n: "04", t: "Voice", d: "Speak from the mic. The words land in the composer, then go through the same chat." },
  { n: "05", t: "Projects", d: "Group threads into folders — one for an exam, one for a client, one for a script." },
  { n: "06", t: "Code & images", d: "Working code and a picture stay in the same thread as the question." },
];

const FAQS = [
  {
    q: "Is BuildGPT actually free?",
    a: "Yes. Chat, code, and image generation are free on your account. No paywall on the assistant.",
  },
  {
    q: "Which language does it use?",
    a: "English only. It still uses Indian context when that fits — rupees, GST, exams, and cities.",
  },
  {
    q: "How do I sign in?",
    a: "Create an account with email and a password of at least 8 characters. Your chats stay on that account.",
  },
  {
    q: "Where did the resume and portfolio tools go?",
    a: "They are gone. BuildGPT is the assistant now: talk, write code, and make images.",
  },
];

function Home() {
  return (
    <div className="min-h-screen bg-bg text-fg">
      <SiteHeader />
      <main>
        <section className="mx-auto grid max-w-6xl gap-12 px-4 py-14 sm:px-6 lg:grid-cols-[1.12fr_0.88fr] lg:py-20">
          <div className="stagger-in space-y-6">
            <Badge>Indian ChatGPT · free</Badge>
            <h1 className="font-display text-5xl tracking-tight sm:text-6xl lg:text-7xl">
              Talk. Code. Picture it.
            </h1>
            <p className="max-w-xl text-lg text-muted">
              A free assistant built for India — English answers, working code, and images
              in one thread. It remembers you, reads photos, and shares a chat without a
              subscription. Founded by Saivignesh Koturi.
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
              Email and password. Light and dark. Your chats stay on your account.
            </p>
          </div>
          <LandingPreview />
        </section>

        <section id="edge" className="border-t border-line bg-card">
          <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
            <p className="text-xs font-medium tracking-[0.18em] text-muted uppercase">Why it stands out</p>
            <h2 className="mt-3 max-w-2xl font-display text-4xl tracking-tight sm:text-5xl">
              More than a chat box.
            </h2>
            <p className="mt-4 max-w-xl text-muted">
              Six things most free assistants skip, and BuildGPT keeps in the same account.
            </p>
            <ol className="mt-12 grid gap-px overflow-hidden rounded-xl bg-line sm:grid-cols-2 lg:grid-cols-3">
              {EDGE.map((item) => (
                <li key={item.n} className="bg-card p-6">
                  <p className="font-mono text-xs tabular-nums text-subtle">{item.n}</p>
                  <h3 className="mt-3 font-display text-2xl tracking-tight">{item.t}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted">{item.d}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section id="tools" className="border-t border-line">
          <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
            <p className="text-xs font-medium tracking-[0.18em] text-muted uppercase">The assistant</p>
            <h2 className="mt-3 max-w-2xl font-display text-4xl tracking-tight sm:text-5xl">
              One chat. Three ways to use it.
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
                n: "Ask",
                t: "Write it the way you speak.",
                d: "English. A fee question, a GST sum, or a picture you can see.",
              },
              {
                n: "Get",
                t: "The thing itself.",
                d: "An answer, a fenced code block, or an image in the thread. Not a lesson about how to do it.",
              },
              {
                n: "Keep",
                t: "It stays on your account.",
                d: "Sign in with email. Come back tonight — the chat is still there.",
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
                Chat, code, and images — included.
              </li>
              <li className="border-b border-line pb-4">
                English replies, saved to your account.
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
                I started BuildGPT so students, freelancers, and anyone in India could open one
                free assistant and get a finished answer in English — a GST total, a small
                script, or a picture — without another subscription.
              </p>
              <p>
                It is more than a blank chat now. It remembers your name, exam, and notes. It
                reads a photo you upload. You can speak instead of type, group chats into
                projects, and send a read-only link when you want someone else to see the
                thread.
              </p>
              <p>
                Money, exams, and cities stay in an Indian frame when that is what you asked
                about. The reply is the thing itself, not a lesson about how to get it.
              </p>
              <p>— Saivignesh Koturi, founder</p>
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
                Open a chat. Ask the first thing.
              </h2>
              <p className="mt-4 text-muted">
                Start a chat. Ask in the language you already use.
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
