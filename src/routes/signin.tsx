import { createFileRoute, Link, useNavigate, useSearch } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useEffect, useState } from "react";
import { z } from "zod";
import { Mail, LogIn } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Section } from "@/components/section";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { supabase } from "@/integrations/supabase/client";
import { useVerifiedEmail } from "@/hooks/use-team";
import { getTeamByEmail } from "@/lib/team.functions";

const searchSchema = z.object({
  redirect: z.string().optional(),
  verify: z.string().optional(),
});

export const Route = createFileRoute("/signin")({
  head: () => ({ meta: [{ title: "Team Sign In — Kinect Global" }, { name: "description", content: "Verify your registered team email to sign in to Kinect Global." }, { property: "og:title", content: "Team Sign In — Kinect Global" }, { property: "og:description", content: "Verify your registered team email to sign in to Kinect Global." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" }] }),
  validateSearch: searchSchema,
  component: SignInPage,
});

function SignInPage() {
  const navigate = useNavigate();
  const { redirect, verify } = useSearch({ from: "/signin" });
  const { email: verifiedEmail, hydrated } = useVerifiedEmail();
  const lookup = useServerFn(getTeamByEmail);
  const [value, setValue] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [sent, setSent] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  // Already verified? Bounce to intended destination.
  useEffect(() => {
    if (hydrated && verifiedEmail) {
      navigate({ to: redirect ?? "/dashboard", replace: true });
    }
  }, [hydrated, verifiedEmail, redirect, navigate]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSent(null);
    setBusy(true);
    try {
      const email = value.trim().toLowerCase();
      const team = await lookup({ data: { email } });
      if (!team) {
        setError("No Kinect team is registered with this email.");
        return;
      }
      const redirectTo =
        typeof window !== "undefined"
          ? `${window.location.origin}${redirect ?? "/dashboard"}`
          : undefined;
      const { error: otpError } = await supabase.auth.signInWithOtp({
        email,
        options: { emailRedirectTo: redirectTo, shouldCreateUser: true },
      });
      if (otpError) {
        setError(otpError.message);
        return;
      }
      setSent(email);
    } catch {
      setError("Something went wrong. Please try again.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <Section>
      <div className="mx-auto max-w-md rounded-sm border border-border bg-card p-6">
        <div className="text-center">
          <div className="text-xs font-semibold uppercase tracking-wider text-primary">Team Sign In</div>
          <h1 className="mt-1 font-display text-2xl font-bold">Verify your team email</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Enter the email you used to register your team. We'll send a one-click magic link to verify it.
          </p>
        </div>

        {verify && !sent && (
          <Alert className="mt-4">
            <AlertDescription>Please verify your team email to access this area.</AlertDescription>
          </Alert>
        )}

        {sent ? (
          <div className="mt-6 space-y-3 text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-primary/10 text-primary">
              <Mail className="h-6 w-6" />
            </div>
            <h2 className="font-display text-lg font-semibold">Check your inbox</h2>
            <p className="text-sm text-muted-foreground">
              We sent a magic sign-in link to <span className="font-medium text-foreground">{sent}</span>.
              Click the link in that email to access your team portal.
            </p>
            <button
              type="button"
              onClick={() => { setSent(null); setValue(""); }}
              className="text-xs text-muted-foreground underline hover:text-foreground"
            >
              Use a different email
            </button>
          </div>
        ) : (
          <form onSubmit={submit} className="mt-6 space-y-3">
            <Input
              type="email"
              required
              placeholder="team@example.com"
              value={value}
              onChange={(e) => setValue(e.target.value)}
              autoComplete="email"
            />
            {error && <p className="text-sm text-destructive">{error}</p>}
            <Button
              type="submit"
              className="w-full bg-primary text-primary-foreground"
              disabled={busy || !value}
            >
              <LogIn className="mr-1 h-4 w-4" /> {busy ? "Sending…" : "Send magic link"}
            </Button>
          </form>
        )}
        <p className="mt-4 text-center text-xs text-muted-foreground">
          Not registered yet? <Link to="/join" className="text-primary underline">Join Kinect</Link>
        </p>
      </div>
    </Section>
  );
}
