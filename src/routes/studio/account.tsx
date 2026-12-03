import { createFileRoute, Link } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useState, useSyncExternalStore } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { authEnabled, signOut } from "@/lib/auth/client";
import { hasGateSessionMarker } from "@/lib/auth/gate-session-marker";
import { useCurrentUser } from "@/lib/auth/use-current-user";
import { getMemory, saveMemory } from "@/lib/server/chat";
import { useTheme } from "@/lib/theme";

const subscribeToNothing = () => () => {};
const noGateOnServer = () => false;

export const Route = createFileRoute("/studio/account")({
  component: AccountPage,
});

function AccountPage() {
  const user = useCurrentUser();
  const { theme, setTheme } = useTheme();
  const [signingOut, setSigningOut] = useState(false);
  const gate = useSyncExternalStore(
    subscribeToNothing,
    hasGateSessionMarker,
    noGateOnServer,
  );
  const memory = useQuery({ queryKey: ["memory"], queryFn: () => getMemory() });
  const qc = useQueryClient();
  const [name, setName] = useState("");
  const [exam, setExam] = useState("");
  const [language, setLanguage] = useState("");
  const [notes, setNotes] = useState("");
  useEffect(() => {
    if (!memory.data) return;
    setName(memory.data.displayName);
    setExam(memory.data.exam);
    setLanguage(memory.data.language);
    setNotes(memory.data.notes);
  }, [memory.data]);
  const save = useMutation({
    mutationFn: () => saveMemory({ data: { displayName: name, exam, language, notes } }),
    onSuccess: () => {
      toast.success("Memory saved.");
      void qc.invalidateQueries({ queryKey: ["memory"] });
    },
  });
  const label = user?.displayName ?? user?.primaryEmail ?? "Account";
  const initial = label.charAt(0).toUpperCase();

  return (
    <div className="mx-auto max-w-xl space-y-8">
      <header className="space-y-2">
        <p className="text-xs font-medium tracking-[0.18em] text-muted uppercase">Account</p>
        <h1 className="font-display text-4xl tracking-tight">Your desk</h1>
        <p className="text-muted">Saved work stays on this account. Theme is local to this browser.</p>
      </header>

      <section className="rounded-xl bg-card p-6 shadow-border">
        <div className="flex items-center gap-4">
          {user?.profileImageUrl ? (
            <img
              src={user.profileImageUrl}
              alt=""
              className="size-14 rounded-full object-cover"
            />
          ) : (
            <span className="grid size-14 place-items-center rounded-full bg-fg text-lg font-medium text-bg">
              {initial}
            </span>
          )}
          <div className="min-w-0">
            <p className="truncate font-display text-2xl tracking-tight">{label}</p>
            {user?.primaryEmail ? (
              <p className="truncate text-sm text-muted">{user.primaryEmail}</p>
            ) : null}
          </div>
        </div>
      </section>

      <section className="space-y-3 rounded-xl bg-card p-6 shadow-border">
        <h2 className="text-xs font-medium tracking-[0.16em] text-subtle uppercase">Memory</h2>
        <p className="text-sm text-muted">BuildGPT uses this in every chat. Leave a field blank to skip it.</p>
        <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="Name" aria-label="Name" />
        <Input value={exam} onChange={(e) => setExam(e.target.value)} placeholder="Exam or goal, like NEET" aria-label="Exam or goal" />
        <Input value={language} onChange={(e) => setLanguage(e.target.value)} placeholder="English" aria-label="Language" />
        <Textarea value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Anything else to remember" className="min-h-24" />
        <Button type="button" onClick={() => save.mutate()} disabled={save.isPending}>
          Save memory
        </Button>
      </section>

      <section className="space-y-3 rounded-xl bg-card p-6 shadow-border">
        <h2 className="text-xs font-medium tracking-[0.16em] text-subtle uppercase">Theme</h2>
        <div className="grid grid-cols-2 gap-2">
          {(["light", "dark"] as const).map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setTheme(t)}
              className={
                theme === t
                  ? "h-12 rounded-md bg-primary text-sm font-medium text-primary-fg"
                  : "h-12 rounded-md bg-fill text-sm font-medium text-muted hover:text-fg"
              }
            >
              {t === "light" ? "Light" : "Dark"}
            </button>
          ))}
        </div>
      </section>

      <div className="flex flex-wrap gap-3">
        <Button asChild variant="outline">
          <Link to="/studio">Back to overview</Link>
        </Button>
        {authEnabled && !gate ? (
          <Button
            variant="outline"
            disabled={signingOut}
            onClick={() => {
              setSigningOut(true);
              void signOut("/").catch(() => {
                setSigningOut(false);
                toast.error("Could not sign out.");
              });
            }}
          >
            {signingOut ? "Signing out…" : "Sign out"}
          </Button>
        ) : null}
      </div>
    </div>
  );
}
