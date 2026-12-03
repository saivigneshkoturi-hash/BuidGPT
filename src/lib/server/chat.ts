import { createServerFn } from "@tanstack/react-start";
import { authMiddleware } from "@/lib/auth/middleware";
import { isChatMode, type ChatMode } from "@/lib/chat-modes";
import { getSql } from "@/lib/db";
import { packImage, redactForModel, splitUserMessage } from "@/lib/media";
import { clip, toIso } from "@/lib/utils";
import type { ConversationRow, MessageRow } from "@/lib/types";

type ConversationDb = {
  id: number;
  title: string;
  pinned: boolean;
  project_id: number | null;
  share_token: string | null;
  created_at: string | Date;
  updated_at: string | Date;
};

type MessageDb = {
  id: number;
  role: string;
  content: string;
  created_at: string | Date;
};

function mapConversation(row: ConversationDb): ConversationRow {
  return {
    id: row.id,
    title: row.title,
    pinned: Boolean(row.pinned),
    projectId: row.project_id ?? null,
    shareToken: row.share_token ?? null,
    createdAt: toIso(row.created_at),
    updatedAt: toIso(row.updated_at),
  };
}

function mapMessage(row: MessageDb): MessageRow {
  return {
    id: row.id,
    role: row.role === "assistant" ? "assistant" : "user",
    content: row.content,
    createdAt: toIso(row.created_at),
  };
}

function parseMode(value: unknown): ChatMode {
  return typeof value === "string" && isChatMode(value) ? value : "chat";
}

export const listConversations = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    const sql = await getSql();
    const rows = await sql<ConversationDb>`
      select id, title, pinned, project_id, share_token, created_at, updated_at
      from conversations
      where user_id = ${context.userId}
      order by pinned desc, updated_at desc
    `;
    return rows.map(mapConversation);
  });

export const createConversation = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    const sql = await getSql();
    const rows = await sql<{ id: number }>`
      insert into conversations (user_id, title)
      values (${context.userId}, 'New chat')
      returning id
    `;
    return { id: rows[0]!.id };
  });

export const getConversation = createServerFn({ method: "POST" })
  .validator((input: { id: number }) => input)
  .middleware([authMiddleware])
  .handler(async ({ context, data }) => {
    const sql = await getSql();
    const convos = await sql<ConversationDb>`
      select id, title, pinned, project_id, share_token, created_at, updated_at
      from conversations
      where id = ${data.id} and user_id = ${context.userId}
      limit 1
    `;
    const convo = convos[0];
    if (!convo) return null;
    const messages = await sql<MessageDb>`
      select id, role, content, created_at
      from messages
      where conversation_id = ${data.id} and user_id = ${context.userId}
      order by id asc
      limit 100
    `;
    return {
      conversation: mapConversation(convo),
      messages: messages.map(mapMessage),
    };
  });

export const deleteConversation = createServerFn({ method: "POST" })
  .validator((input: { id: number }) => input)
  .middleware([authMiddleware])
  .handler(async ({ context, data }) => {
    const sql = await getSql();
    await sql`delete from messages where conversation_id = ${data.id} and user_id = ${context.userId}`;
    await sql`delete from conversations where id = ${data.id} and user_id = ${context.userId}`;
    return { ok: true as const };
  });

export const renameConversation = createServerFn({ method: "POST" })
  .validator((input: { id: number; title: string }) => ({
    id: input.id,
    title: input.title.trim().slice(0, 80) || "New chat",
  }))
  .middleware([authMiddleware])
  .handler(async ({ context, data }) => {
    const sql = await getSql();
    const rows = await sql<ConversationDb>`
      update conversations
      set title = ${data.title}, updated_at = now()
      where id = ${data.id} and user_id = ${context.userId}
      returning id, title, pinned, project_id, share_token, created_at, updated_at
    `;
    const row = rows[0];
    if (!row) return { ok: false as const, error: "Chat not found." };
    return { ok: true as const, conversation: mapConversation(row) };
  });

export const setConversationPinned = createServerFn({ method: "POST" })
  .validator((input: { id: number; pinned: boolean }) => ({
    id: input.id,
    pinned: Boolean(input.pinned),
  }))
  .middleware([authMiddleware])
  .handler(async ({ context, data }) => {
    const sql = await getSql();
    await sql`
      update conversations
      set pinned = ${data.pinned}, updated_at = now()
      where id = ${data.id} and user_id = ${context.userId}
    `;
    return { ok: true as const };
  });

export const sendChatMessage = createServerFn({ method: "POST" })
  .validator((input: { id: number; content: string; mode?: string }) => ({
    id: input.id,
    content: input.content.trim().slice(0, 2_500_000),
    mode: parseMode(input.mode),
  }))
  .middleware([authMiddleware])
  .handler(async ({ context, data }) => {
    if (!data.content) {
      return { ok: false as const, error: "Write a message first." };
    }
    const sql = await getSql();
    const convos = await sql<{ id: number; title: string }>`
      select id, title from conversations
      where id = ${data.id} and user_id = ${context.userId}
      limit 1
    `;
    if (!convos[0]) return { ok: false as const, error: "Chat not found." };

    await sql`
      insert into messages (conversation_id, user_id, role, content)
      values (${data.id}, ${context.userId}, 'user', ${data.content})
    `;

    if (convos[0].title === "New chat") {
      const title = clip(data.content, 48) || "New chat";
      await sql`
        update conversations
        set title = ${title}, updated_at = now()
        where id = ${data.id} and user_id = ${context.userId}
      `;
    } else {
      await sql`
        update conversations set updated_at = now()
        where id = ${data.id} and user_id = ${context.userId}
      `;
    }

    const history = await sql<MessageDb>`
      select id, role, content, created_at
      from messages
      where conversation_id = ${data.id} and user_id = ${context.userId}
      order by id desc
      limit 16
    `;
    const chronological = history.reverse().map((message) => ({
      role: message.role === "assistant" ? ("assistant" as const) : ("user" as const),
      content: redactForModel(message.content),
    }));

    const latest = history.at(-1);
    const attached = latest ? splitUserMessage(latest.content) : { note: "", files: [] };
    const images = attached.files.filter((file) => file.kind === "image").map((file) => file.body);

    const { completeText, completeVision, generateImage, STUDIO_VOICE } = await import("@/lib/ai.server");
    const voice = await voiceFor(context.userId, data.id);
    let result: { ok: true; text: string } | { ok: false; error: string };

    if (data.mode === "image") {
      const asked = [...chronological].reverse().find((message) => message.role === "user")?.content ?? "";
      const image = await generateImage(asked);
      result = image.ok
        ? { ok: true, text: packImage(asked.replace(/\s+/g, " ").trim().slice(0, 220), image.dataUrl) }
        : image;
    } else if (images.length > 0 && data.mode !== "code") {
      result = await completeVision({
        system: `${STUDIO_VOICE}${voice}
Look at the attached image and answer the note in English. If it is a homework or exam question, solve it in English.`,
        note: attached.note || "Describe this image.",
        images,
      });
    } else {
      const code = data.mode === "code";
      result = await completeText({
        lane: code ? "code" : "chat",
        maxTokens: code ? 1800 : 1100,
        system: code
          ? `${STUDIO_VOICE}${voice}
Write the working code they asked for. One fenced block with a language tag, plus at most two sentences on how to run it.
Do not teach a course.`
          : `${STUDIO_VOICE}${voice}
Answer the question directly in English.`,
        messages: chronological,
      });
    }

    const reply = result.ok
      ? result.text
      : result.error;

    await sql`
      insert into messages (conversation_id, user_id, role, content)
      values (${data.id}, ${context.userId}, 'assistant', ${reply})
    `;

    const messages = await sql<MessageDb>`
      select id, role, content, created_at
      from messages
      where conversation_id = ${data.id} and user_id = ${context.userId}
      order by id asc
      limit 100
    `;
    const updated = await sql<ConversationDb>`
      select id, title, pinned, project_id, share_token, created_at, updated_at
      from conversations
      where id = ${data.id} and user_id = ${context.userId}
      limit 1
    `;

    return {
      ok: true as const,
      conversation: mapConversation(updated[0]!),
      messages: messages.map(mapMessage),
      aiOk: result.ok,
    };
  });

export type MemoryRow = {
  displayName: string;
  exam: string;
  language: string;
  notes: string;
};

async function voiceFor(userId: string, conversationId: number): Promise<string> {
  const sql = await getSql();
  const memory = await sql<{
    display_name: string;
    exam: string;
    language: string;
    notes: string;
  }>`select display_name, exam, language, notes from user_memory where user_id = ${userId} limit 1`;
  const project = await sql<{ name: string; brief: string }>`
    select p.name, p.brief
    from conversations c
    join projects p on p.id = c.project_id and p.user_id = c.user_id
    where c.id = ${conversationId} and c.user_id = ${userId}
    limit 1
  `;
  const lines: string[] = [];
  const row = memory[0];
  if (row?.display_name) lines.push(`Name: ${row.display_name}`);
  if (row?.exam) lines.push(`Exam or goal: ${row.exam}`);
  if (row?.language && !/hindi|hinglish/i.test(row.language)) lines.push(`Preferred language: ${row.language}`);
  if (row?.notes) lines.push(`Notes: ${row.notes}`);
  if (project[0]) lines.push(`Project: ${project[0].name}. ${project[0].brief}`);
  if (!lines.length) return "";
  return `\nUse this memory when it helps. Do not recite it back unless they ask.\n${lines.join("\n")}`;
}

export const getMemory = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }): Promise<MemoryRow> => {
    const sql = await getSql();
    const rows = await sql<{
      display_name: string;
      exam: string;
      language: string;
      notes: string;
    }>`select display_name, exam, language, notes from user_memory where user_id = ${context.userId} limit 1`;
    const row = rows[0];
    return {
      displayName: row?.display_name ?? "",
      exam: row?.exam ?? "",
      language: row?.language ?? "",
      notes: row?.notes ?? "",
    };
  });

export const saveMemory = createServerFn({ method: "POST" })
  .validator((input: MemoryRow) => ({
    displayName: input.displayName.trim().slice(0, 80),
    exam: input.exam.trim().slice(0, 80),
    language: input.language.trim().slice(0, 40),
    notes: input.notes.trim().slice(0, 500),
  }))
  .middleware([authMiddleware])
  .handler(async ({ context, data }) => {
    const sql = await getSql();
    await sql`
      insert into user_memory (user_id, display_name, exam, language, notes)
      values (${context.userId}, ${data.displayName}, ${data.exam}, ${data.language}, ${data.notes})
      on conflict (user_id) do update set
        display_name = excluded.display_name,
        exam = excluded.exam,
        language = excluded.language,
        notes = excluded.notes
    `;
    return { ok: true as const };
  });

export const listProjects = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    const sql = await getSql();
    const rows = await sql<{ id: number; name: string; brief: string }>`
      select id, name, brief from projects
      where user_id = ${context.userId}
      order by id desc
    `;
    return rows;
  });

export const createProject = createServerFn({ method: "POST" })
  .validator((input: { name: string; brief?: string }) => ({
    name: input.name.trim().slice(0, 60),
    brief: (input.brief ?? "").trim().slice(0, 400),
  }))
  .middleware([authMiddleware])
  .handler(async ({ context, data }) => {
    if (!data.name) return { ok: false as const, error: "Name the project." };
    const sql = await getSql();
    const rows = await sql<{ id: number }>`
      insert into projects (user_id, name, brief)
      values (${context.userId}, ${data.name}, ${data.brief})
      returning id
    `;
    return { ok: true as const, id: rows[0]!.id };
  });

export const setConversationProject = createServerFn({ method: "POST" })
  .validator((input: { id: number; projectId: number | null }) => ({
    id: input.id,
    projectId: input.projectId,
  }))
  .middleware([authMiddleware])
  .handler(async ({ context, data }) => {
    const sql = await getSql();
    await sql`
      update conversations
      set project_id = ${data.projectId}, updated_at = now()
      where id = ${data.id} and user_id = ${context.userId}
    `;
    return { ok: true as const };
  });

export const shareConversation = createServerFn({ method: "POST" })
  .validator((input: { id: number }) => input)
  .middleware([authMiddleware])
  .handler(async ({ context, data }) => {
    const sql = await getSql();
    const existing = await sql<{ share_token: string | null }>`
      select share_token from conversations
      where id = ${data.id} and user_id = ${context.userId}
      limit 1
    `;
    if (!existing[0]) return { ok: false as const, error: "Chat not found." };
    const token = existing[0].share_token ?? crypto.randomUUID().replace(/-/g, "");
    if (!existing[0].share_token) {
      await sql`
        update conversations set share_token = ${token}
        where id = ${data.id} and user_id = ${context.userId}
      `;
    }
    return { ok: true as const, token };
  });

export const getSharedConversation = createServerFn({ method: "GET" })
  .validator((input: { token: string }) => ({ token: input.token.slice(0, 80) }))
  .handler(async ({ data }) => {
    if (!data.token) return null;
    const sql = await getSql();
    const convos = await sql<{ id: number; title: string }>`
      select id, title from conversations where share_token = ${data.token} limit 1
    `;
    const convo = convos[0];
    if (!convo) return null;
    const messages = await sql<MessageDb>`
      select id, role, content, created_at
      from messages
      where conversation_id = ${convo.id}
      order by id asc
      limit 100
    `;
    return { title: convo.title, messages: messages.map(mapMessage) };
  });

export async function openChatStream(userId: string, data: { id: number; content: string; mode: ChatMode }) {
  const sql = await getSql();
  const convos = await sql<{ id: number; title: string }>`
    select id, title from conversations
    where id = ${data.id} and user_id = ${userId}
    limit 1
  `;
  if (!convos[0]) return { ok: false as const, error: "Chat not found." };
  await sql`
    insert into messages (conversation_id, user_id, role, content)
    values (${data.id}, ${userId}, 'user', ${data.content})
  `;
  if (convos[0].title === "New chat") {
    await sql`
      update conversations set title = ${clip(data.content, 48) || "New chat"}, updated_at = now()
      where id = ${data.id} and user_id = ${userId}
    `;
  }
  const history = await sql<MessageDb>`
    select id, role, content, created_at from messages
    where conversation_id = ${data.id} and user_id = ${userId}
    order by id desc limit 16
  `;
  const chronological = history.reverse().map((message) => ({
    role: message.role === "assistant" ? ("assistant" as const) : ("user" as const),
    content: redactForModel(message.content),
  }));
  const { STUDIO_VOICE } = await import("@/lib/ai.server");
  const voice = await voiceFor(userId, data.id);
  const code = data.mode === "code";
  const system = code
    ? `${STUDIO_VOICE}${voice}\nWrite the working code they asked for. One fenced block, plus at most two sentences.`
    : `${STUDIO_VOICE}${voice}\nAnswer directly in English.`;
  return { ok: true as const, system, messages: chronological, lane: code ? ("code" as const) : ("chat" as const) };
}

export async function saveAssistantMessage(userId: string, conversationId: number, reply: string) {
  const sql = await getSql();
  await sql`
    insert into messages (conversation_id, user_id, role, content)
    values (${conversationId}, ${userId}, 'assistant', ${reply})
  `;
}
