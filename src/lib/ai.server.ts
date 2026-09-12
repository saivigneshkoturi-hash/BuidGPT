import { readFileSync } from "node:fs";
import { join } from "node:path";

export type ChatTurn = { role: "user" | "assistant"; content: string };
type CompleteResult = { ok: true; text: string } | { ok: false; error: string };

const GEMINI_MODELS = ["gemini-3.5-flash", "gemini-3.1-flash-lite"] as const;

function loadKeys(): Record<string, string> {
  const out: Record<string, string> = {};
  const names = [
    "GEMINI_API_KEY",
    "GOOGLE_API_KEY",
    "GOOGLE_GENERATIVE_AI_API_KEY",
    "MODEL_API_KEY",
    "META_API_KEY",
    "XAI_API_KEY",
  ];
  for (const name of names) {
    const value = process.env[name]?.trim();
    if (value) out[name] = value;
  }
  try {
    const raw = readFileSync(join(process.cwd(), ".data/ai-keys.json"), "utf8");
    const parsed = JSON.parse(raw) as Record<string, unknown>;
    for (const [key, value] of Object.entries(parsed)) {
      if (typeof value === "string" && value.trim() && !out[key]) out[key] = value.trim();
    }
  } catch {
    // Secrets file is optional.
  }
  return out;
}

function openaiText(payload: unknown): string {
  const body = payload as { choices?: { message?: { content?: string } }[] };
  return body.choices?.[0]?.message?.content?.trim() ?? "";
}

function geminiText(payload: unknown): string {
  const body = payload as {
    candidates?: { content?: { parts?: { text?: string }[] } }[];
  };
  const parts = body.candidates?.[0]?.content?.parts ?? [];
  return parts
    .map((part) => part.text ?? "")
    .filter(Boolean)
    .join("\n")
    .trim();
}

function creditError(status: number): string {
  if (status === 401 || status === 403) {
    return "AI is paused on this desk (credits or access). You can still write, edit, and save by hand.";
  }
  return `The model could not complete that request (${status}). Try again in a moment.`;
}

async function completeGemini(args: {
  system: string;
  messages: ChatTurn[];
  maxTokens?: number;
  key: string;
}): Promise<CompleteResult | null> {
  const contents = args.messages
    .filter((message) => message.content.trim())
    .map((message) => ({
      role: message.role === "assistant" ? "model" : "user",
      parts: [{ text: message.content }],
    }));
  if (!contents.length) return { ok: false, error: "Write a message first." };

  let last: CompleteResult | null = null;
  for (const model of GEMINI_MODELS) {
    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(args.key)}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          system_instruction: { parts: [{ text: args.system }] },
          contents,
          generationConfig: {
            maxOutputTokens: args.maxTokens ?? 1200,
            temperature: 0.6,
            thinkingConfig: { thinkingBudget: 0 },
          },
        }),
      },
    );
    if (!res.ok) {
      last = { ok: false, error: creditError(res.status) };
      continue;
    }
    const text = geminiText(await res.json());
    if (text) return { ok: true, text };
    last = { ok: false, error: "The model returned an empty response." };
  }
  return last;
}

async function completeOpenAI(args: {
  url: string;
  key: string;
  model: string;
  system: string;
  messages: ChatTurn[];
  maxTokens?: number;
}): Promise<CompleteResult> {
  const res = await fetch(args.url, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${args.key}`,
    },
    body: JSON.stringify({
      model: args.model,
      max_tokens: args.maxTokens ?? 1200,
      temperature: 0.6,
      messages: [{ role: "system", content: args.system }, ...args.messages],
    }),
  });
  if (!res.ok) return { ok: false, error: creditError(res.status) };
  const text = openaiText(await res.json());
  if (!text) return { ok: false, error: "The model returned an empty response." };
  return { ok: true, text };
}

export async function completeText(args: {
  system: string;
  messages: ChatTurn[];
  maxTokens?: number;
}): Promise<CompleteResult> {
  const keys = loadKeys();
  const geminiKey =
    keys.GEMINI_API_KEY || keys.GOOGLE_API_KEY || keys.GOOGLE_GENERATIVE_AI_API_KEY;
  const metaKey = keys.MODEL_API_KEY || keys.META_API_KEY;
  const xaiKey = keys.XAI_API_KEY;

  const errors: string[] = [];

  if (geminiKey) {
    const result = await completeGemini({ ...args, key: geminiKey });
    if (result?.ok) return result;
    if (result?.error) errors.push(result.error);
  }

  if (metaKey) {
    const result = await completeOpenAI({
      url: "https://api.meta.ai/v1/chat/completions",
      key: metaKey,
      model: "muse-spark-1.3",
      ...args,
    });
    if (result.ok) return result;
    errors.push(result.error);
  }

  if (xaiKey) {
    const result = await completeOpenAI({
      url: "https://api.x.ai/v1/chat/completions",
      key: xaiKey,
      model: "grok-4.5",
      ...args,
    });
    if (result.ok) return result;
    errors.push(result.error);
  }

  if (!geminiKey && !metaKey && !xaiKey) {
    return {
      ok: false,
      error: "AI is not available in this environment. You can still write and save by hand.",
    };
  }

  return {
    ok: false,
    error: errors[0] ?? "AI is paused on this desk. You can still write, edit, and save by hand.",
  };
}

export function parseJsonObject<T>(text: string): T | null {
  try {
    const fenced = text.match(/```(?:json)?\s*([\s\S]*?)```/);
    const raw = (fenced?.[1] ?? text).trim();
    const start = raw.indexOf("{");
    const end = raw.lastIndexOf("}");
    if (start < 0 || end <= start) return null;
    return JSON.parse(raw.slice(start, end + 1)) as T;
  } catch {
    return null;
  }
}

export const STUDIO_VOICE = `You are BuildGPT, an independent product studio assistant founded by Sai Vignesh Koturi.
You help people ship small MVPs, write portfolios, and produce ATS-ready resumes.
Be concrete, concise, and opinionated. Prefer working copy, named next steps, and constraints over theory.
Never invent personal biography, employers, or credentials the user did not provide. If a field is missing, leave a clear placeholder.
Do not use emoji.`;
