export type ChatStarter = { label: string; text: string };
export type FieldStarter = { label: string; body: string; extra?: string };

export const CHAT_STARTERS: ChatStarter[] = [
  {
    label: "Name a product",
    text: "I have a rough idea and need a name, a one-line pitch, and a two-week MVP. Idea: a local-first brief tool for solo founders who hate writing specs.",
  },
  {
    label: "Portfolio rewrite",
    text: "Rewrite this project so a hiring manager understands it in 20 seconds. Keep it honest, no buzzwords: I built a waitlist site for a campus marketplace, 180 signups in 10 days, Next.js + Postgres.",
  },
  {
    label: "Resume pass",
    text: "Give me an ATS-friendly rewrite of this experience as 4 bullets with verbs and numbers I actually have. Role: product engineer intern, 2025. I shipped a dashboard used by 12 internal teams and cut report time from a day to an hour.",
  },
  {
    label: "Launch plan",
    text: "Turn this into a 10-day launch plan with daily focus and one risk per day. Product: a free ATS resume builder for students. Constraint: solo, no paid ads, ship a working loop first.",
  },
];

export const MVP_STARTERS: FieldStarter[] = [
  {
    label: "Campus waitlist",
    extra: "Keep it boring: one form, one email, no social feed.",
    body: "A waitlist for a campus-only marketplace so students can sell textbooks and dorm furniture without a public feed. The pain today is WhatsApp groups that die every semester. I can ship a landing page, email capture, and a simple admin list in two weeks. Audience: undergrads at one university. Constraint: solo founder, no payments in v1.",
  },
  {
    label: "Local-first notes",
    extra: "Offline first. No accounts in the first week.",
    body: "A local-first notes app for people who write product briefs. It should open instantly, work offline, and export Markdown. The pain is Notion being slow and too social. Target: solo builders. v1 is editor + folders + export, not collaboration.",
  },
  {
    label: "Freelancer booking",
    extra: "One service, one calendar, no marketplace.",
    body: "A booking page for a freelance designer who only takes 6 clients a month. Visitors pick a slot, leave a brief, and get a confirmation email. Pain today: DMs and Calendly with no context. Constraint: no custom backend if a simple form can do it.",
  },
];

export const PORTFOLIO_STARTERS: FieldStarter[] = [
  {
    label: "Product engineer",
    extra: "Quiet, specific, aimed at product roles.",
    body: "Name: Alex Rivera. Role: Product engineer. Location: Remote. Projects: (1) Harbor — local-first brief tool, cut spec time from a week to an afternoon for 8 beta users. (2) Lamp — campus waitlist, 180 signups in 10 days. (3) Ledgerlite — personal expense CSV importer. Skills: TypeScript, product sense, writing. Experience: intern at a 20-person SaaS, 2025. Contact: alex@example.com. Do not invent employers or metrics.",
  },
  {
    label: "Student builder",
    extra: "Lead with shipped work, not coursework.",
    body: "Name: Jordan Patel. CS junior. Location: Austin. Built a dining-hall wait time bot used by ~400 students, a study-timer PWA, and a research poster site for a lab. Internship: backend intern, summer 2025, wrote tests and a small ingest job. Skills: Python, React, SQL. Keep it human and specific. Do not invent GPAs or awards.",
  },
];

export const RESUME_STARTERS: FieldStarter[] = [
  {
    label: "New grad",
    extra: "Software engineer intern / new grad",
    body: "Jordan Patel. Austin, TX. jordan@example.com. CS B.S. expected 2027, State University. Skills: Python, TypeScript, SQL, React. Internship: Backend intern, Northline, summer 2025 — wrote an ingest job, added tests, reduced failed imports. Projects: Dining wait bot (~400 campus users); study-timer PWA; lab poster site. Do not invent GPAs, employers, or metrics.",
  },
  {
    label: "Career switch",
    extra: "Product engineer, career switcher",
    body: "Alex Rivera. Remote. alex@example.com. 2020–2024 operations analyst at a logistics firm — built internal sheets that cut weekly reporting from a day to an hour. 2025: self-taught TypeScript, shipped Harbor (local-first brief tool, 8 beta users) and Lamp (campus waitlist, 180 signups). Target role: product engineer. Education: B.A. Economics, 2020. Do not invent titles or numbers.",
  },
  {
    label: "Internship",
    extra: "Frontend intern",
    body: "Sam Chen. sam@example.com. Seattle. Skills: React, CSS, accessibility. Education: Informatics B.S., 2026. Project: redesigned a student org site, cut bounce on mobile. Volunteer: taught a 6-week intro to web class, 14 students. Target: frontend intern. No fake internships.",
  },
];
