import { createServerFn } from "@tanstack/react-start";
import { authMiddleware } from "@/lib/auth/middleware";
import { getSql } from "@/lib/db";
import { parseMvpData, parsePortfolioData, parseResumeData } from "@/lib/parse";
import { clip, toIso } from "@/lib/utils";
import type {
  ConversationRow,
  DashboardPayload,
  MvpData,
  PortfolioData,
  ProjectListItem,
  ResumeData,
} from "@/lib/types";

type Row = {
  id: number;
  name?: string;
  title?: string;
  idea?: string;
  brief?: string;
  source?: string;
  data: string;
  ats_score?: number | null;
  created_at: string | Date;
  updated_at: string | Date;
};

function previewFrom(text: string) {
  return clip(text.replace(/\s+/g, " "), 90);
}

export const getDashboard = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }): Promise<DashboardPayload> => {
    const sql = await getSql();
    const userId = context.userId;
    const [chatCount] = await sql<{ n: number }>`select count(*)::int as n from conversations where user_id = ${userId}`;
    const [mvpCount] = await sql<{ n: number }>`select count(*)::int as n from mvps where user_id = ${userId}`;
    const [portCount] = await sql<{ n: number }>`select count(*)::int as n from portfolios where user_id = ${userId}`;
    const [resCount] = await sql<{ n: number }>`select count(*)::int as n from resumes where user_id = ${userId}`;

    const chats = await sql<{
      id: number;
      title: string;
      pinned: boolean;
      created_at: string | Date;
      updated_at: string | Date;
    }>`
      select id, title, pinned, created_at, updated_at from conversations
      where user_id = ${userId} order by pinned desc, updated_at desc limit 4
    `;
    const mvps = await sql<Row>`
      select id, name, idea, data, created_at, updated_at from mvps
      where user_id = ${userId} order by updated_at desc limit 4
    `;
    const ports = await sql<Row>`
      select id, name, brief, data, created_at, updated_at from portfolios
      where user_id = ${userId} order by updated_at desc limit 4
    `;
    const resumes = await sql<Row>`
      select id, title, source, data, ats_score, created_at, updated_at from resumes
      where user_id = ${userId} order by updated_at desc limit 4
    `;

    return {
      counts: {
        chats: chatCount?.n ?? 0,
        mvps: mvpCount?.n ?? 0,
        portfolios: portCount?.n ?? 0,
        resumes: resCount?.n ?? 0,
      },
      chats: chats.map(
        (c): ConversationRow => ({
          id: c.id,
          title: c.title,
          pinned: Boolean(c.pinned),
          projectId: null,
          shareToken: null,
          createdAt: toIso(c.created_at),
          updatedAt: toIso(c.updated_at),
        }),
      ),
      mvps: mvps.map(
        (r): ProjectListItem => ({
          id: r.id,
          name: r.name ?? "Untitled MVP",
          preview: previewFrom(r.idea ?? ""),
          updatedAt: toIso(r.updated_at),
        }),
      ),
      portfolios: ports.map(
        (r): ProjectListItem => ({
          id: r.id,
          name: r.name ?? "Untitled portfolio",
          preview: previewFrom(r.brief ?? ""),
          updatedAt: toIso(r.updated_at),
        }),
      ),
      resumes: resumes.map(
        (r): ProjectListItem => ({
          id: r.id,
          name: r.title ?? "Untitled resume",
          preview: previewFrom(r.source ?? ""),
          updatedAt: toIso(r.updated_at),
          atsScore: r.ats_score ?? null,
        }),
      ),
    };
  });

export const listMvps = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    const sql = await getSql();
    const rows = await sql<Row>`
      select id, name, idea, data, created_at, updated_at from mvps
      where user_id = ${context.userId} order by updated_at desc
    `;
    return rows.map(
      (r): ProjectListItem => ({
        id: r.id,
        name: r.name ?? "Untitled MVP",
        preview: previewFrom(r.idea ?? ""),
        updatedAt: toIso(r.updated_at),
      }),
    );
  });

export const createMvp = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    const sql = await getSql();
    const rows = await sql<{ id: number }>`
      insert into mvps (user_id, name, idea) values (${context.userId}, 'Untitled MVP', '')
      returning id
    `;
    return { id: rows[0]!.id };
  });

export const getMvp = createServerFn({ method: "POST" })
  .validator((input: { id: number }) => input)
  .middleware([authMiddleware])
  .handler(async ({ context, data }) => {
    const sql = await getSql();
    const rows = await sql<Row>`
      select id, name, idea, data, created_at, updated_at from mvps
      where id = ${data.id} and user_id = ${context.userId} limit 1
    `;
    const row = rows[0];
    if (!row) return null;
    return {
      id: row.id,
      name: row.name ?? "Untitled MVP",
      idea: row.idea ?? "",
      data: parseMvpData(row.data),
      updatedAt: toIso(row.updated_at),
    };
  });

export const saveMvp = createServerFn({ method: "POST" })
  .validator((input: { id: number; idea: string; name?: string; data?: MvpData | null }) => input)
  .middleware([authMiddleware])
  .handler(async ({ context, data }) => {
    const sql = await getSql();
    const name = data.name?.trim() || clip(data.idea, 40) || "Untitled MVP";
    const payload = data.data ? JSON.stringify(data.data) : undefined;
    if (payload) {
      await sql`
        update mvps
        set idea = ${data.idea}, name = ${name}, data = ${payload}, updated_at = now()
        where id = ${data.id} and user_id = ${context.userId}
      `;
    } else {
      await sql`
        update mvps
        set idea = ${data.idea}, name = ${name}, updated_at = now()
        where id = ${data.id} and user_id = ${context.userId}
      `;
    }
    return { ok: true as const };
  });

export const generateMvp = createServerFn({ method: "POST" })
  .validator((input: { id: number; idea: string; direction?: string }) => ({
    id: input.id,
    idea: input.idea.trim().slice(0, 8000),
    direction: input.direction?.trim().slice(0, 2000) ?? "",
  }))
  .middleware([authMiddleware])
  .handler(async ({ context, data }) => {
    if (!data.idea) return { ok: false as const, error: "Describe the idea first." };
    const { completeText, parseJsonObject, STUDIO_VOICE } = await import("@/lib/ai.server");
    const result = await completeText({
      system: `${STUDIO_VOICE}
Return ONLY JSON with this shape:
{
  "name": string,
  "tagline": string,
  "problem": string,
  "solution": string,
  "audience": string,
  "positioning": string,
  "features": [{"title": string, "detail": string}],
  "stack": string[],
  "pitch": string
}
Write the product itself — name, one-line pitch, what it is, who it is for, the features it has, the stack it runs on, and a short pitch they can paste.
Do not include a roadmap, day plan, build sequence, or guidelines. Features: 4-6. Stack: boring and real.`,
      messages: [
        {
          role: "user",
          content: `Idea:\n${data.idea}${data.direction ? `\n\nDirection:\n${data.direction}` : ""}`,
        },
      ],
      maxTokens: 2000,
    });
    if (!result.ok) return result;
    const parsed = parseMvpData(JSON.stringify(parseJsonObject(result.text) ?? {}));
    if (!parsed) return { ok: false as const, error: "Could not parse the MVP brief. Try again." };
    parsed.plan = [];
    parsed.risks = [];
    const sql = await getSql();
    const name = parsed.name?.trim() || "Untitled MVP";
    await sql`
      update mvps
      set idea = ${data.idea}, name = ${name}, data = ${JSON.stringify(parsed)}, updated_at = now()
      where id = ${data.id} and user_id = ${context.userId}
    `;
    return { ok: true as const, data: parsed, name };
  });

export const deleteMvp = createServerFn({ method: "POST" })
  .validator((input: { id: number }) => input)
  .middleware([authMiddleware])
  .handler(async ({ context, data }) => {
    const sql = await getSql();
    await sql`delete from mvps where id = ${data.id} and user_id = ${context.userId}`;
    return { ok: true as const };
  });

export const listPortfolios = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    const sql = await getSql();
    const rows = await sql<Row>`
      select id, name, brief, data, created_at, updated_at from portfolios
      where user_id = ${context.userId} order by updated_at desc
    `;
    return rows.map(
      (r): ProjectListItem => ({
        id: r.id,
        name: r.name ?? "Untitled portfolio",
        preview: previewFrom(r.brief ?? ""),
        updatedAt: toIso(r.updated_at),
      }),
    );
  });

export const createPortfolio = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    const sql = await getSql();
    const rows = await sql<{ id: number }>`
      insert into portfolios (user_id, name, brief) values (${context.userId}, 'Untitled portfolio', '')
      returning id
    `;
    return { id: rows[0]!.id };
  });

export const getPortfolio = createServerFn({ method: "POST" })
  .validator((input: { id: number }) => input)
  .middleware([authMiddleware])
  .handler(async ({ context, data }) => {
    const sql = await getSql();
    const rows = await sql<Row>`
      select id, name, brief, data, created_at, updated_at from portfolios
      where id = ${data.id} and user_id = ${context.userId} limit 1
    `;
    const row = rows[0];
    if (!row) return null;
    return {
      id: row.id,
      name: row.name ?? "Untitled portfolio",
      brief: row.brief ?? "",
      data: parsePortfolioData(row.data),
      updatedAt: toIso(row.updated_at),
    };
  });

export const savePortfolio = createServerFn({ method: "POST" })
  .validator(
    (input: { id: number; brief: string; name?: string; data?: PortfolioData | null }) => input,
  )
  .middleware([authMiddleware])
  .handler(async ({ context, data }) => {
    const sql = await getSql();
    const name = data.name?.trim() || clip(data.brief, 40) || "Untitled portfolio";
    const payload = data.data ? JSON.stringify(data.data) : undefined;
    if (payload) {
      await sql`
        update portfolios
        set brief = ${data.brief}, name = ${name}, data = ${payload}, updated_at = now()
        where id = ${data.id} and user_id = ${context.userId}
      `;
    } else {
      await sql`
        update portfolios
        set brief = ${data.brief}, name = ${name}, updated_at = now()
        where id = ${data.id} and user_id = ${context.userId}
      `;
    }
    return { ok: true as const };
  });

export const generatePortfolio = createServerFn({ method: "POST" })
  .validator((input: { id: number; brief: string; direction?: string }) => ({
    id: input.id,
    brief: input.brief.trim().slice(0, 8000),
    direction: input.direction?.trim().slice(0, 2000) ?? "",
  }))
  .middleware([authMiddleware])
  .handler(async ({ context, data }) => {
    if (!data.brief) return { ok: false as const, error: "Add a brief of the person and their work." };
    const { completeText, parseJsonObject, STUDIO_VOICE } = await import("@/lib/ai.server");
    const result = await completeText({
      system: `${STUDIO_VOICE}
Return ONLY JSON:
{
  "name": string,
  "role": string,
  "location": string,
  "headline": string,
  "about": string,
  "skills": string[],
  "projects": [{"name": string, "summary": string, "highlights": string[], "url": string}],
  "experience": [{"role": string, "org": string, "period": string, "detail": string}],
  "contact": {"email": string, "website": string, "note": string}
}
Write the finished portfolio page. Not advice, not a structure, not a template. The actual copy a hiring manager reads.
Do not invent employers, schools, or metrics. If a project is thin, write the strongest honest version of it.`,
      messages: [
        {
          role: "user",
          content: `Brief:\n${data.brief}${data.direction ? `\n\nDirection:\n${data.direction}` : ""}`,
        },
      ],
      maxTokens: 2000,
    });
    if (!result.ok) return result;
    const parsed = parsePortfolioData(JSON.stringify(parseJsonObject(result.text) ?? {}));
    if (!parsed) return { ok: false as const, error: "Could not parse the portfolio. Try again." };
    const sql = await getSql();
    const name = parsed.name?.trim() || "Untitled portfolio";
    await sql`
      update portfolios
      set brief = ${data.brief}, name = ${name}, data = ${JSON.stringify(parsed)}, updated_at = now()
      where id = ${data.id} and user_id = ${context.userId}
    `;
    return { ok: true as const, data: parsed, name };
  });

export const deletePortfolio = createServerFn({ method: "POST" })
  .validator((input: { id: number }) => input)
  .middleware([authMiddleware])
  .handler(async ({ context, data }) => {
    const sql = await getSql();
    await sql`delete from portfolios where id = ${data.id} and user_id = ${context.userId}`;
    return { ok: true as const };
  });

export const listResumes = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    const sql = await getSql();
    const rows = await sql<Row>`
      select id, title, source, data, ats_score, created_at, updated_at from resumes
      where user_id = ${context.userId} order by updated_at desc
    `;
    return rows.map(
      (r): ProjectListItem => ({
        id: r.id,
        name: r.title ?? "Untitled resume",
        preview: previewFrom(r.source ?? ""),
        updatedAt: toIso(r.updated_at),
        atsScore: r.ats_score ?? null,
      }),
    );
  });

export const createResume = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    const sql = await getSql();
    const rows = await sql<{ id: number }>`
      insert into resumes (user_id, title, source) values (${context.userId}, 'Untitled resume', '')
      returning id
    `;
    return { id: rows[0]!.id };
  });

export const getResume = createServerFn({ method: "POST" })
  .validator((input: { id: number }) => input)
  .middleware([authMiddleware])
  .handler(async ({ context, data }) => {
    const sql = await getSql();
    const rows = await sql<Row>`
      select id, title, source, data, ats_score, created_at, updated_at from resumes
      where id = ${data.id} and user_id = ${context.userId} limit 1
    `;
    const row = rows[0];
    if (!row) return null;
    return {
      id: row.id,
      title: row.title ?? "Untitled resume",
      source: row.source ?? "",
      data: parseResumeData(row.data),
      atsScore: row.ats_score ?? null,
      updatedAt: toIso(row.updated_at),
    };
  });

export const saveResume = createServerFn({ method: "POST" })
  .validator(
    (input: {
      id: number;
      source: string;
      title?: string;
      data?: ResumeData | null;
    }) => input,
  )
  .middleware([authMiddleware])
  .handler(async ({ context, data }) => {
    const sql = await getSql();
    const title = data.title?.trim() || clip(data.source, 40) || "Untitled resume";
    const score = data.data?.ats?.score ?? null;
    const payload = data.data ? JSON.stringify(data.data) : undefined;
    if (payload) {
      await sql`
        update resumes
        set source = ${data.source}, title = ${title}, data = ${payload}, ats_score = ${score}, updated_at = now()
        where id = ${data.id} and user_id = ${context.userId}
      `;
    } else {
      await sql`
        update resumes
        set source = ${data.source}, title = ${title}, updated_at = now()
        where id = ${data.id} and user_id = ${context.userId}
      `;
    }
    return { ok: true as const };
  });

export const generateResume = createServerFn({ method: "POST" })
  .validator((input: { id: number; source: string; targetRole?: string }) => ({
    id: input.id,
    source: input.source.trim().slice(0, 10000),
    targetRole: input.targetRole?.trim().slice(0, 200) ?? "",
  }))
  .middleware([authMiddleware])
  .handler(async ({ context, data }) => {
    if (!data.source) return { ok: false as const, error: "Paste the raw experience first." };
    const { completeText, parseJsonObject, STUDIO_VOICE } = await import("@/lib/ai.server");
    const result = await completeText({
      system: `${STUDIO_VOICE}
Return ONLY JSON:
{
  "fullName": string,
  "title": string,
  "email": string,
  "phone": string,
  "location": string,
  "summary": string,
  "skills": string[],
  "experience": [{"role": string, "company": string, "dates": string, "bullets": string[]}],
  "education": [{"school": string, "credential": string, "dates": string}],
  "extras": string[],
  "ats": {
    "score": number,
    "keywords": string[],
    "issues": string[],
    "suggestions": string[]
  }
}
Write the finished ATS resume, not tips on how to write one. Standard section names, no tables, no columns, no icons, strong verbs, numbers only when the user supplied them.
Never invent employers, dates, degrees, or metrics. ats.issues and ats.suggestions are missing facts on THIS resume only — never writing advice.
Score ats.score 0-100 honestly against a typical software/product screen.
Target role: ${data.targetRole || "general professional"}.`,
      messages: [{ role: "user", content: `Source material:\n${data.source}` }],
      maxTokens: 2500,
    });
    if (!result.ok) return result;
    const parsed = parseResumeData(JSON.stringify(parseJsonObject(result.text) ?? {}));
    if (!parsed) return { ok: false as const, error: "Could not parse the resume. Try again." };
    const sql = await getSql();
    const title = parsed.title?.trim() || parsed.fullName || "Untitled resume";
    await sql`
      update resumes
      set source = ${data.source}, title = ${title}, data = ${JSON.stringify(parsed)}, ats_score = ${parsed.ats.score}, updated_at = now()
      where id = ${data.id} and user_id = ${context.userId}
    `;
    return { ok: true as const, data: parsed, title };
  });

export const deleteResume = createServerFn({ method: "POST" })
  .validator((input: { id: number }) => input)
  .middleware([authMiddleware])
  .handler(async ({ context, data }) => {
    const sql = await getSql();
    await sql`delete from resumes where id = ${data.id} and user_id = ${context.userId}`;
    return { ok: true as const };
  });
