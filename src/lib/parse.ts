import type { MvpData, PortfolioData, ResumeData } from "@/lib/types";

function asString(value: unknown, fallback = ""): string {
  return typeof value === "string" ? value : fallback;
}

function asStringArray(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  return value.map((item) => String(item)).filter(Boolean);
}

export function parseMvpData(raw: string): MvpData | null {
  try {
    const v = JSON.parse(raw) as Partial<MvpData>;
    if (!v || typeof v !== "object") return null;
    if (!v.name && !v.pitch) return null;
    return {
      name: asString(v.name, "Untitled MVP"),
      tagline: asString(v.tagline),
      problem: asString(v.problem),
      solution: asString(v.solution),
      audience: asString(v.audience),
      positioning: asString(v.positioning),
      features: Array.isArray(v.features)
        ? v.features.map((f) => ({
            title: asString((f as { title?: string }).title),
            detail: asString((f as { detail?: string }).detail),
          }))
        : [],
      stack: asStringArray(v.stack),
      plan: Array.isArray(v.plan)
        ? v.plan.map((p) => ({
            day: asString((p as { day?: string }).day),
            focus: asString((p as { focus?: string }).focus),
          }))
        : [],
      risks: asStringArray(v.risks),
      pitch: asString(v.pitch),
    };
  } catch {
    return null;
  }
}

export function parsePortfolioData(raw: string): PortfolioData | null {
  try {
    const v = JSON.parse(raw) as Partial<PortfolioData>;
    if (!v || typeof v !== "object") return null;
    if (!v.name && !v.headline) return null;
    return {
      name: asString(v.name, "Untitled"),
      role: asString(v.role),
      location: asString(v.location),
      headline: asString(v.headline),
      about: asString(v.about),
      skills: asStringArray(v.skills),
      projects: Array.isArray(v.projects)
        ? v.projects.map((p) => ({
            name: asString((p as { name?: string }).name),
            summary: asString((p as { summary?: string }).summary),
            highlights: asStringArray((p as { highlights?: unknown }).highlights),
            url: asString((p as { url?: string }).url) || undefined,
          }))
        : [],
      experience: Array.isArray(v.experience)
        ? v.experience.map((e) => ({
            role: asString((e as { role?: string }).role),
            org: asString((e as { org?: string }).org),
            period: asString((e as { period?: string }).period),
            detail: asString((e as { detail?: string }).detail),
          }))
        : [],
      contact: {
        email: asString((v.contact as { email?: string } | undefined)?.email) || undefined,
        website: asString((v.contact as { website?: string } | undefined)?.website) || undefined,
        note: asString((v.contact as { note?: string } | undefined)?.note) || undefined,
      },
    };
  } catch {
    return null;
  }
}

export function parseResumeData(raw: string): ResumeData | null {
  try {
    const v = JSON.parse(raw) as Partial<ResumeData>;
    if (!v || typeof v !== "object") return null;
    if (!v.fullName && !v.summary) return null;
    const ats = v.ats ?? { score: 0, keywords: [], issues: [], suggestions: [] };
    return {
      fullName: asString(v.fullName, "Your name"),
      title: asString(v.title),
      email: asString(v.email),
      phone: asString(v.phone),
      location: asString(v.location),
      summary: asString(v.summary),
      skills: asStringArray(v.skills),
      experience: Array.isArray(v.experience)
        ? v.experience.map((e) => ({
            role: asString((e as { role?: string }).role),
            company: asString((e as { company?: string }).company),
            dates: asString((e as { dates?: string }).dates),
            bullets: asStringArray((e as { bullets?: unknown }).bullets),
          }))
        : [],
      education: Array.isArray(v.education)
        ? v.education.map((e) => ({
            school: asString((e as { school?: string }).school),
            credential: asString((e as { credential?: string }).credential),
            dates: asString((e as { dates?: string }).dates),
          }))
        : [],
      extras: asStringArray(v.extras),
      ats: {
        score: Math.max(0, Math.min(100, Number(ats.score) || 0)),
        keywords: asStringArray(ats.keywords),
        issues: asStringArray(ats.issues),
        suggestions: asStringArray(ats.suggestions),
      },
    };
  } catch {
    return null;
  }
}
