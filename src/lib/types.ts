export type MvpFeature = { title: string; detail: string };
export type MvpPlanItem = { day: string; focus: string };

export type MvpData = {
  name: string;
  tagline: string;
  problem: string;
  solution: string;
  audience: string;
  positioning: string;
  features: MvpFeature[];
  stack: string[];
  plan: MvpPlanItem[];
  risks: string[];
  pitch: string;
};

export type PortfolioProject = {
  name: string;
  summary: string;
  highlights: string[];
  url?: string;
};

export type PortfolioExperience = {
  role: string;
  org: string;
  period: string;
  detail: string;
};

export type PortfolioData = {
  name: string;
  role: string;
  location: string;
  headline: string;
  about: string;
  skills: string[];
  projects: PortfolioProject[];
  experience: PortfolioExperience[];
  contact: { email?: string; website?: string; note?: string };
};

export type ResumeExperience = {
  role: string;
  company: string;
  dates: string;
  bullets: string[];
};

export type ResumeEducation = {
  school: string;
  credential: string;
  dates: string;
};

export type AtsReport = {
  score: number;
  keywords: string[];
  issues: string[];
  suggestions: string[];
};

export type ResumeData = {
  fullName: string;
  title: string;
  email: string;
  phone: string;
  location: string;
  summary: string;
  skills: string[];
  experience: ResumeExperience[];
  education: ResumeEducation[];
  extras: string[];
  ats: AtsReport;
};

export type ConversationRow = {
  id: number;
  title: string;
  pinned: boolean;
  projectId: number | null;
  shareToken: string | null;
  createdAt: string;
  updatedAt: string;
};

export type MessageRow = {
  id: number;
  role: "user" | "assistant";
  content: string;
  createdAt: string;
};

export type ProjectListItem = {
  id: number;
  name: string;
  preview: string;
  updatedAt: string;
  atsScore?: number | null;
};

export type DashboardPayload = {
  counts: { chats: number; mvps: number; portfolios: number; resumes: number };
  chats: ConversationRow[];
  mvps: ProjectListItem[];
  portfolios: ProjectListItem[];
  resumes: ProjectListItem[];
};
