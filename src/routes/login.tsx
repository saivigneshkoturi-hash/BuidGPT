import { createFileRoute, Link, Navigate } from "@tanstack/react-router";
import { useEffect, useState, type FormEvent } from "react";
import {
  GROK_PROVIDERS,
  authClient,
  authEnabled,
  signIn,
} from "@/lib/auth/client";
import { useCurrentUserState } from "@/lib/auth/use-current-user";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";

export const Route = createFileRoute("/login")({
  validateSearch: (search: Record<string, unknown>) => ({
    mode: search.mode === "signup" ? ("signup" as const) : ("signin" as const),
  }),
  component: LoginPage,
});

function LoginPage() {
  const { mode } = Route.useSearch();
  const { user, isPending } = useCurrentUserState();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [social, setSocial] = useState(false);

  useEffect(() => {
    const host = window.location.hostname;
    setSocial(
      host === "localhost" ||
        host === "127.0.0.1" ||
        host.endsWith(".grok.me") ||
        host.endsWith(".grok-sandbox.com"),
    );
  }, []);

  if (!isPending && user) {
    return <Navigate to="/studio" />;
  }

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setBusy(true);
    try {
      const result =
        mode === "signup"
          ? await authClient.signUp.email({
              email,
              password,
              name: name.trim() || email.split("@")[0] || "Builder",
            })
          : await authClient.signIn.email({ email, password });
      const session = await authClient.getSession();
      if (result.error && !session.data?.user) {
        const raw = result.error.message ?? "Could not sign in.";
        if (/invalid origin|unable to get session|csrf/i.test(raw)) {
          throw new Error(
            "Sign-in is blocked for this site URL. In Netlify, set BETTER_AUTH_URL to this site’s https://…netlify.app address and redeploy.",
          );
        }
        if (/connect|database|econn|ssl|password/i.test(raw) && /fail|error|denied/i.test(raw)) {
          throw new Error(
            "The database is not connected. Add DATABASE_URL in Netlify environment variables and redeploy.",
          );
        }
        throw new Error(raw);
      }
      window.location.href = "/studio";
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
      setBusy(false);
    }
  }

  return (
    <div className="min-h-screen bg-bg text-fg">
      <SiteHeader />
      <main className="mx-auto grid max-w-6xl gap-10 px-4 py-12 sm:px-6 lg:grid-cols-[1.1fr_0.9fr] lg:items-center">
        <div className="stagger-in max-w-xl space-y-4">
          <p className="text-xs font-medium tracking-[0.18em] text-muted uppercase">
            {mode === "signup" ? "Create account" : "Welcome back"}
          </p>
          <h1 className="font-display text-4xl tracking-tight sm:text-5xl">
            {mode === "signup" ? "Open your chat." : "Pick up the thread."}
          </h1>
          <p className="text-muted">
            One email account keeps your chats. Ask in English, write code, or make
            an image. Founded by Saivignesh Koturi.
          </p>
        </div>

        <div className="rounded-xl bg-card p-6 shadow-border sm:p-8">
          {!authEnabled ? (
            <p className="text-sm text-muted">Sign-in is disabled.</p>
          ) : isPending ? (
            <p className="text-sm text-muted">Checking your session…</p>
          ) : (
            <div className="space-y-5">
              {social ? (
                <>
                  <div className="grid gap-2">
                    {GROK_PROVIDERS.map((p) => (
                      <Button
                        key={p.providerId}
                        type="button"
                        variant="outline"
                        className="w-full"
                        onClick={() => signIn(p.providerId, { callbackURL: "/studio" })}
                      >
                        Continue with {p.label}
                      </Button>
                    ))}
                  </div>
                  <div className="flex items-center gap-3">
                    <Separator className="flex-1" />
                    <span className="text-xs tracking-wide text-subtle uppercase">or email</span>
                    <Separator className="flex-1" />
                  </div>
                </>
              ) : null}
              <form className="space-y-3" onSubmit={onSubmit}>
                {mode === "signup" ? (
                  <div className="space-y-1.5">
                    <Label htmlFor="name">Name</Label>
                    <Input
                      id="name"
                      autoComplete="name"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Saivignesh"
                    />
                  </div>
                ) : null}
                <div className="space-y-1.5">
                  <Label htmlFor="email">Email</Label>
                  <Input
                    id="email"
                    type="email"
                    autoComplete="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@studio.com"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="password">Password</Label>
                  <Input
                    id="password"
                    type="password"
                    autoComplete={mode === "signup" ? "new-password" : "current-password"}
                    required
                    minLength={8}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="At least 8 characters"
                  />
                </div>
                {error ? <p className="text-sm text-danger">{error}</p> : null}
                <Button type="submit" className="w-full" disabled={busy}>
                  {busy
                    ? "Working…"
                    : mode === "signup"
                      ? "Create account"
                      : "Sign in"}
                </Button>
              </form>
              <p className="text-sm text-muted">
                {mode === "signup" ? (
                  <>
                    Already have an account?{" "}
                    <Link
                      to="/login"
                      search={{ mode: "signin" }}
                      className="text-fg underline-offset-4 hover:underline"
                    >
                      Sign in
                    </Link>
                  </>
                ) : (
                  <>
                    New here?{" "}
                    <Link
                      to="/login"
                      search={{ mode: "signup" }}
                      className="text-fg underline-offset-4 hover:underline"
                    >
                      Create an account
                    </Link>
                  </>
                )}
              </p>
            </div>
          )}
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
