import { useState } from "react";
import { SAMPLE_CHAT, SAMPLE_MVP, SAMPLE_PORTFOLIO, SAMPLE_RESUME } from "@/lib/samples";
import { cn } from "@/lib/utils";

const TABS = [
  { id: "resume", label: "Resume" },
  { id: "mvp", label: "MVP" },
  { id: "portfolio", label: "Portfolio" },
  { id: "chat", label: "Chat" },
] as const;

type TabId = (typeof TABS)[number]["id"];

export function LandingPreview() {
  const [tab, setTab] = useState<TabId>("resume");

  return (
    <div className="rounded-xl bg-card p-3 shadow-border">
      <div className="flex items-center gap-1 rounded-lg bg-fill p-1">
        {TABS.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            className={cn(
              "h-10 flex-1 rounded-md text-xs font-medium tracking-[0.12em] uppercase transition-[background-color,color,transform] duration-150",
              tab === t.id ? "bg-card text-fg shadow-border" : "text-muted hover:text-fg",
            )}
          >
            {t.label}
          </button>
        ))}
      </div>
      <div className="mt-3 min-h-72 rounded-lg bg-bg px-5 py-6">
        {tab === "resume" ? <ResumePlate /> : null}
        {tab === "mvp" ? <MvpPlate /> : null}
        {tab === "portfolio" ? <PortfolioPlate /> : null}
        {tab === "chat" ? <ChatPlate /> : null}
      </div>
    </div>
  );
}

function ResumePlate() {
  return (
    <div className="space-y-4">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="font-display text-3xl tracking-tight">{SAMPLE_RESUME.name}</p>
          <p className="mt-1 text-sm text-muted">{SAMPLE_RESUME.role}</p>
        </div>
        <span className="font-mono text-sm tabular-nums text-muted">{SAMPLE_RESUME.score}</span>
      </div>
      <p className="text-sm leading-relaxed text-muted">{SAMPLE_RESUME.summary}</p>
      <div className="flex flex-wrap gap-2">
        {SAMPLE_RESUME.skills.map((s) => (
          <span key={s} className="rounded-full bg-fill px-3 py-1 text-xs text-muted">
            {s}
          </span>
        ))}
      </div>
      <div className="border-t border-line pt-4">
        <p className="text-xs tracking-[0.14em] text-subtle uppercase">Selected work</p>
        <p className="mt-2 text-sm font-medium">{SAMPLE_RESUME.work}</p>
        <p className="text-sm text-muted">{SAMPLE_RESUME.result}</p>
      </div>
    </div>
  );
}

function MvpPlate() {
  return (
    <div className="space-y-4">
      <p className="text-xs tracking-[0.16em] text-subtle uppercase">MVP brief</p>
      <p className="font-display text-3xl tracking-tight">{SAMPLE_MVP.name}</p>
      <p className="text-muted">{SAMPLE_MVP.tagline}</p>
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <p className="text-xs tracking-[0.14em] text-subtle uppercase">Problem</p>
          <p className="mt-2 text-sm leading-relaxed text-muted">{SAMPLE_MVP.problem}</p>
        </div>
        <div>
          <p className="text-xs tracking-[0.14em] text-subtle uppercase">Ship</p>
          <p className="mt-2 text-sm leading-relaxed text-muted">{SAMPLE_MVP.ship}</p>
        </div>
      </div>
    </div>
  );
}

function PortfolioPlate() {
  return (
    <div className="space-y-4">
      <p className="text-xs tracking-[0.16em] text-subtle uppercase">{SAMPLE_PORTFOLIO.role}</p>
      <p className="font-display text-3xl tracking-tight">{SAMPLE_PORTFOLIO.name}</p>
      <p className="text-lg text-muted">{SAMPLE_PORTFOLIO.headline}</p>
      <div className="border-t border-line pt-4">
        <p className="text-xs tracking-[0.14em] text-subtle uppercase">Work</p>
        <p className="mt-2 text-sm text-muted">{SAMPLE_PORTFOLIO.project}</p>
      </div>
    </div>
  );
}

function ChatPlate() {
  return (
    <div className="space-y-4">
      <div className="ml-auto max-w-[min(100%,20rem)] rounded-lg bg-fill px-4 py-3">
        <p className="mb-1 text-[0.65rem] tracking-[0.16em] text-subtle uppercase">You</p>
        <p className="text-sm leading-relaxed">{SAMPLE_CHAT.user}</p>
      </div>
      <div className="max-w-[min(100%,22rem)]">
        <p className="mb-1 text-[0.65rem] tracking-[0.16em] text-subtle uppercase">BuildGPT</p>
        <p className="text-sm leading-relaxed text-muted">{SAMPLE_CHAT.assistant}</p>
      </div>
    </div>
  );
}
