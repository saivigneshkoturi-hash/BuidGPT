export const CHAT_MODES = [
  { id: "chat", label: "Chat", hint: "A direct answer." },
  { id: "code", label: "Code", hint: "Working code you can copy." },
  { id: "image", label: "Image", hint: "Describe the picture. It shows up in the thread." },
] as const;

export type ChatMode = (typeof CHAT_MODES)[number]["id"];

export function isChatMode(value: string): value is ChatMode {
  return CHAT_MODES.some((mode) => mode.id === value);
}

export function modePlaceholder(mode: ChatMode): string {
  if (mode === "code") return "Say what the code should do…";
  if (mode === "image") return "Describe the picture…";
  return "Ask for the thing itself…";
}
