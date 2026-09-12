import { createServerFn } from "@tanstack/react-start";
import { authMiddleware } from "@/lib/auth/middleware";
import { getSql } from "@/lib/db";
import { clip, toIso } from "@/lib/utils";
import type { ConversationRow, MessageRow } from "@/lib/types";

type ConversationDb = {
  id: number;
  title: string;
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

export const listConversations = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    const sql = await getSql();
    const rows = await sql<ConversationDb>`
      select id, title, created_at, updated_at
      from conversations
      where user_id = ${context.userId}
      order by updated_at desc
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
      select id, title, created_at, updated_at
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

export const sendChatMessage = createServerFn({ method: "POST" })
  .validator((input: { id: number; content: string }) => ({
    id: input.id,
    content: input.content.trim().slice(0, 8000),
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
    const chronological = history.reverse();

    const { completeText, STUDIO_VOICE } = await import("@/lib/ai.server");
    const result = await completeText({
      system: `${STUDIO_VOICE}
You are in a working chat. If the user is building an MVP, portfolio, or resume, drive toward a shippable draft.
Keep answers tight unless they ask for depth. Use markdown sparingly.`,
      messages: chronological.map((m) => ({
        role: m.role === "assistant" ? ("assistant" as const) : ("user" as const),
        content: m.content,
      })),
      maxTokens: 1100,
    });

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
      select id, title, created_at, updated_at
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
