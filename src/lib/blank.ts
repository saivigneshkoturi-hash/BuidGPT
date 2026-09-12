import type { MvpData, PortfolioData, ResumeData } from "@/lib/types";

export const BLANK_MVP: MvpData = {
  name: "Untitled MVP",
  tagline: "",
  problem: "",
  solution: "",
  audience: "",
  positioning: "",
  features: [{ title: "", detail: "" }],
  stack: [],
  plan: [{ day: "Day 1", focus: "" }],
  risks: [],
  pitch: "",
};

export const BLANK_PORTFOLIO: PortfolioData = {
  name: "",
  role: "",
  location: "",
  headline: "",
  about: "",
  skills: [],
  projects: [{ name: "", summary: "", highlights: [] }],
  experience: [{ role: "", org: "", period: "", detail: "" }],
  contact: { email: "", website: "", note: "" },
};

export const BLANK_RESUME: ResumeData = {
  fullName: "",
  title: "",
  email: "",
  phone: "",
  location: "",
  summary: "",
  skills: [],
  experience: [{ role: "", company: "", dates: "", bullets: [""] }],
  education: [{ school: "", credential: "", dates: "" }],
  extras: [],
  ats: { score: 0, keywords: [], issues: [], suggestions: [] },
};
