import type { MvpData, PortfolioData, ResumeData } from "@/lib/types";

export async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    return false;
  }
}

export function slugFilename(name: string, ext: string): string {
  const slug =
    name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 60) || "document";
  return `${slug}.${ext}`;
}

export function downloadText(filename: string, text: string) {
  const blob = new Blob([text], { type: "text/markdown;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

export function mvpToMarkdown(data: MvpData): string {
  const features = data.features
    .map((f) => `- **${f.title}** — ${f.detail}`)
    .join("\n");
  const plan = data.plan.map((p) => `- ${p.day}: ${p.focus}`).join("\n");
  const risks = data.risks.map((r) => `- ${r}`).join("\n");
  return [
    `# ${data.name}`,
    data.tagline,
    "",
    "## Problem",
    data.problem,
    "",
    "## Solution",
    data.solution,
    "",
    "## Audience",
    data.audience,
    "",
    "## Positioning",
    data.positioning,
    "",
    "## Features",
    features,
    "",
    "## Stack",
    data.stack.map((s) => `- ${s}`).join("\n"),
    "",
    "## Plan",
    plan,
    "",
    "## Risks",
    risks,
    "",
    "## Pitch",
    data.pitch,
  ]
    .filter((line) => line !== undefined)
    .join("\n")
    .trim();
}

export function portfolioToMarkdown(data: PortfolioData): string {
  const projects = data.projects
    .map((p) => {
      const highs = p.highlights.map((h) => `  - ${h}`).join("\n");
      const url = p.url ? `\n  ${p.url}` : "";
      return `### ${p.name}\n${p.summary}${url}\n${highs}`;
    })
    .join("\n\n");
  const exp = data.experience
    .map((e) => `### ${e.role} · ${e.org}\n${e.period}\n${e.detail}`)
    .join("\n\n");
  const contact = [data.contact.email, data.contact.website, data.contact.note]
    .filter(Boolean)
    .join(" · ");
  return [
    `# ${data.name}`,
    [data.role, data.location].filter(Boolean).join(" · "),
    "",
    data.headline,
    "",
    "## About",
    data.about,
    "",
    "## Skills",
    data.skills.join(" · "),
    "",
    "## Work",
    projects,
    "",
    "## Experience",
    exp,
    "",
    "## Contact",
    contact,
  ]
    .join("\n")
    .trim();
}

export function resumeToMarkdown(data: ResumeData): string {
  const jobs = data.experience
    .map((job) => {
      const bullets = job.bullets.map((b) => `- ${b}`).join("\n");
      return `### ${job.role} · ${job.company}\n${job.dates}\n${bullets}`;
    })
    .join("\n\n");
  const edu = data.education
    .map((e) => `- ${e.credential} · ${e.school}${e.dates ? ` · ${e.dates}` : ""}`)
    .join("\n");
  return [
    `# ${data.fullName}`,
    data.title,
    [data.email, data.phone, data.location].filter(Boolean).join(" · "),
    "",
    "## Summary",
    data.summary,
    "",
    "## Skills",
    data.skills.join(" · "),
    "",
    "## Experience",
    jobs,
    "",
    "## Education",
    edu,
    "",
    data.extras.length ? "## Additional\n" + data.extras.map((x) => `- ${x}`).join("\n") : "",
  ]
    .join("\n")
    .trim();
}
