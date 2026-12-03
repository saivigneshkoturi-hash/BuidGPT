const MARK = "[[buildgpt-image]]";
const FILE_START = "[[buildgpt-files]]";
const FILE_END = "[[/buildgpt-files]]";

export type PackedFile = { name: string; kind: "text" | "image"; body: string };

export function packImage(caption: string, dataUrl: string): string {
  return `${caption.trim()}\n\n${MARK}\n${dataUrl}`;
}

export function unpackImage(text: string): { caption: string; src: string } | null {
  const idx = text.indexOf(MARK);
  if (idx < 0) return null;
  const caption = text.slice(0, idx).trim() || "Here is the image.";
  const src = text.slice(idx + MARK.length).trim();
  if (!src.startsWith("data:image/")) return null;
  return { caption, src };
}

export function packUserMessage(note: string, files: PackedFile[]): string {
  if (!files.length) return note;
  const blocks = files
    .map((file) => `${file.kind}|${file.name.replace(/[\r\n|]/g, " ")}\n${file.body}`)
    .join("\n[[file]]\n");
  return `${FILE_START}\n${blocks}\n${FILE_END}\n${note}`;
}

export function splitUserMessage(text: string): { note: string; files: PackedFile[] } {
  if (!text.startsWith(FILE_START)) return { note: text, files: [] };
  const end = text.indexOf(FILE_END);
  if (end < 0) return { note: text, files: [] };
  const raw = text.slice(FILE_START.length, end).trim();
  const note = text.slice(end + FILE_END.length).replace(/^\n/, "");
  if (!raw) return { note, files: [] };
  const files = raw.split("\n[[file]]\n").flatMap((block) => {
    const nl = block.indexOf("\n");
    if (nl < 0) return [];
    const head = block.slice(0, nl);
    const body = block.slice(nl + 1);
    const bar = head.indexOf("|");
    if (bar < 0) return [];
    const kind = head.slice(0, bar) === "image" ? "image" : "text";
    const name = head.slice(bar + 1).trim() || "file";
    return [{ name, kind, body } satisfies PackedFile];
  });
  return { note, files };
}

export function redactForModel(text: string): string {
  const image = unpackImage(text);
  if (image) return `${image.caption}\n[An image was already shown.]`.slice(0, 800);
  const split = splitUserMessage(text);
  if (!split.files.length) return text.slice(0, 6000);
  const parts = split.files.map((file) =>
    file.kind === "text"
      ? `Attached file ${file.name}:\n${file.body.slice(0, 5000)}`
      : `The user attached an image named ${file.name}. They can see it. You cannot see the pixels, so answer from the filename and their note.`,
  );
  return [...parts, split.note].filter(Boolean).join("\n\n").slice(0, 12000);
}
