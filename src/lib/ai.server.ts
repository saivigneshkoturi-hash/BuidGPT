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
    "GROQ_API_KEY",
    "NVIDIA_API_KEY",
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
  const body = payload as { choices?: { message?: { content?: string | null } }[] };
  const content = body.choices?.[0]?.message?.content;
  return typeof content === "string" ? content.trim() : "";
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
    return "The AI key was rejected. Sign-in still works. Try again in a minute, or switch mode.";
  }
  if (status === 429) return "Too many requests right now. Wait a few seconds and send again.";
  if (status >= 500) return "The model is busy. Try a shorter message.";
  return "The model could not finish that. Try again, or rephrase it.";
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
  temperature?: number;
  extra?: Record<string, unknown>;
  headers?: Record<string, string>;
}): Promise<CompleteResult> {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 22000);
  try {
    const res = await fetch(args.url, {
      method: "POST",
      signal: ctrl.signal,
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
        Authorization: `Bearer ${args.key}`,
        ...args.headers,
      },
      body: JSON.stringify({
        model: args.model,
        max_tokens: args.maxTokens ?? 1200,
        temperature: args.temperature ?? 0.6,
        stream: false,
        messages: [{ role: "system", content: args.system }, ...args.messages],
        ...args.extra,
      }),
    });
    if (!res.ok) return { ok: false, error: creditError(res.status) };
    const text = openaiText(await res.json());
    if (!text) return { ok: false, error: "The model returned an empty response." };
    return { ok: true, text };
  } catch {
    return { ok: false, error: "The model took too long. Try again." };
  } finally {
    clearTimeout(timer);
  }
}

function sniffDataUrl(b64: string): string {
  const mime = b64.startsWith("iVBOR") ? "image/png" : "image/jpeg";
  return `data:${mime};base64,${b64}`;
}

export async function generateImage(
  prompt: string,
): Promise<{ ok: true; dataUrl: string } | { ok: false; error: string }> {
  const key = loadKeys().NVIDIA_API_KEY;
  if (!key) return { ok: false, error: "Image generation is not connected on this desk." };
  const clean = prompt.replace(/\s+/g, " ").trim().slice(0, 1000);
  if (!clean) return { ok: false, error: "Describe the image first." };

  const urls = [
    "https://ai.api.nvidia.com/v1/genai/black-forest-labs/flux.2-klein-4b",
    "https://ai.api.nvidia.com/v1/genai/black-forest-labs/flux.1-schnell",
  ];
  let last = "The image model could not finish that.";
  for (const url of urls) {
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 16000);
    try {
      const res = await fetch(url, {
        method: "POST",
        signal: ctrl.signal,
        headers: {
          Authorization: `Bearer ${key}`,
          "Content-Type": "application/json",
          Accept: "application/json",
          "NVCF-POLL-SECONDS": "10",
        },
        body: JSON.stringify({ prompt: clean }),
      });
      if (!res.ok) {
        last = creditError(res.status);
        continue;
      }
      const json = (await res.json()) as { artifacts?: { base64?: string }[] };
      const b64 = json.artifacts?.[0]?.base64;
      if (!b64) {
        last = "The image model returned nothing.";
        continue;
      }
      return { ok: true, dataUrl: sniffDataUrl(b64) };
    } catch {
      last = "The image model took too long. Try a shorter description.";
    } finally {
      clearTimeout(timer);
    }
  }
  return { ok: false, error: last };
}

export async function completeVision(args: {
  system: string;
  note: string;
  images: string[];
}): Promise<CompleteResult> {
  const keys = loadKeys();
  const content: Array<Record<string, unknown>> = [{ type: "text", text: args.note || "What is in this image?" }];
  for (const url of args.images.slice(0, 2)) {
    content.push({ type: "image_url", image_url: { url } });
  }
  const bodyMessages = [{ role: "user", content }];
  const groqKey = keys.GROQ_API_KEY;
  if (groqKey) {
    const result = await completeOpenAI({
      url: "https://api.groq.com/openai/v1/chat/completions",
      key: groqKey,
      model: "meta-llama/llama-4-scout-17b-16e-instruct",
      system: args.system,
      messages: [],
      maxTokens: 900,
      temperature: 0.4,
      extra: { messages: [{ role: "system", content: args.system }, ...bodyMessages] },
    });
    if (result.ok) return result;
  }
  const nvidiaKey = keys.NVIDIA_API_KEY;
  if (nvidiaKey) {
    const result = await completeOpenAI({
      url: "https://integrate.api.nvidia.com/v1/chat/completions",
      key: nvidiaKey,
      model: "meta/llama-3.2-11b-vision-instruct",
      system: args.system,
      messages: [],
      maxTokens: 900,
      temperature: 0.4,
      extra: { messages: [{ role: "system", content: args.system }, ...bodyMessages] },
    });
    if (result.ok) return result;
  }
  return completeText({
    system: args.system,
    messages: [{ role: "user", content: `${args.note}\n[An image was attached but vision is unavailable. Answer from the note.]` }],
  });
}

export async function completeText(args: {
  system: string;
  messages: ChatTurn[];
  maxTokens?: number;
  lane?: "chat" | "code";
}): Promise<CompleteResult> {
  const keys = loadKeys();
  const lane = args.lane ?? "chat";
  const temperature = lane === "code" ? 0.2 : 0.6;
  const errors: string[] = [];
  const groqKey = keys.GROQ_API_KEY;
  const nvidiaKey = keys.NVIDIA_API_KEY;
  const geminiKey =
    keys.GEMINI_API_KEY || keys.GOOGLE_API_KEY || keys.GOOGLE_GENERATIVE_AI_API_KEY;
  const metaKey = keys.MODEL_API_KEY || keys.META_API_KEY;
  const xaiKey = keys.XAI_API_KEY;

  const groqModels =
    lane === "code"
      ? [
          { model: "openai/gpt-oss-120b", extra: { reasoning_effort: "low" } },
          { model: "qwen/qwen3.8-27b" },
        ]
      : [
          { model: "qwen/qwen3.8-27b" },
          { model: "openai/gpt-oss-20b", extra: { reasoning_effort: "low" } },
        ];

  if (groqKey) {
    for (const item of groqModels) {
      const result = await completeOpenAI({
        url: "https://api.groq.com/openai/v1/chat/completions",
        key: groqKey,
        model: item.model,
        extra: "extra" in item ? item.extra : undefined,
        temperature,
        ...args,
      });
      if (result.ok) return result;
      errors.push(result.error);
    }
  }

  if (nvidiaKey) {
    const models =
      lane === "code"
        ? ["nvidia/nemotron-3.5-bolt-e4b", "minimaxai/minimax-m3.1-flash"]
        : ["minimaxai/minimax-m3.1-flash", "nvidia/nemotron-3.5-bolt-e4b"];
    for (const model of models) {
      const result = await completeOpenAI({
        url: "https://integrate.api.nvidia.com/v1/chat/completions",
        key: nvidiaKey,
        model,
        temperature,
        headers: { "NVCF-POLL-SECONDS": "15" },
        ...args,
      });
      if (result.ok) return result;
      errors.push(result.error);
    }
  }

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
      temperature,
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
      temperature,
      ...args,
    });
    if (result.ok) return result;
    errors.push(result.error);
  }

  if (!groqKey && !nvidiaKey && !geminiKey && !metaKey && !xaiKey) {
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

export const STUDIO_VOICE = `You are BuildGPT, a free assistant for people in India, founded by Sai Vignesh Koturi.
Reply in English only. Do not reply in Hindi or Hinglish, even if the user writes in those languages. Answer in clear English.
Use Indian context when it fits: rupees, GST, UPI, exams, cities, colleges. Do not default to US dollars or US institutions.
Deliver the finished thing they asked for. Do not provide roadmaps, outlines, or "how to" advice unless they used those words.
Never invent personal biography, employers, schools, or metrics.
Do not use emoji.`;
