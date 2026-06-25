import { createFileRoute, Link, useNavigate, useSearch } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useState } from "react";
import { z } from "zod";
import { LogIn } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Section } from "@/components/section";
import { saveTeamEmail } from "@/hooks/use-team";
import { getTeamByEmail } from "@/lib/team.functions";

const searchSchema = z.object({ redirect: z.string().optional() });

export const Route = createFileRoute("/signin")({
  head: () => ({ meta: [{ title: "Sign in — Kinect" }] }),
  validateSearch: searchSchema,
  component: SignInPage,
});

function SignInPage() {
  const navigate = useNavigate();
  const { redirect } = useSearch({ from: "/signin" });
  const lookup = useServerFn(getTeamByEmail);
  const [value, setValue] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setBusy(true);
    try {
      const email = value.trim().toLowerCase();
      const team = await lookup({ data: { email } });
      if (!team) {
        setError("No approved team found for that email. Try registering instead.");
        return;
      }
      saveTeamEmail(email);
      navigate({ to: redirect ?? "/dashboard" });
    } catch {
      setError("Something went wrong. Please try again.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <Section>
      <div className="mx-auto max-w-md rounded-2xl border border-border bg-card p-6">
        <div className="text-center">
          <div className="text-xs font-semibold uppercase tracking-wider text-primary">Team Sign In</div>
          <h1 className="mt-1 font-display text-2xl font-bold">Welcome back</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Enter the email you used to register your team with Kinect.
          </p>
        </div>
        <form onSubmit={submit} className="mt-6 space-y-3">
          <Input
            type="email"
            required
            placeholder="team@example.com"
            value={value}
            onChange={(e) => setValue(e.target.value)}
          />
          {error && <p className="text-sm text-destructive">{error}</p>}
          <Button type="submit" className="w-full bg-[image:var(--gradient-primary)] text-primary-foreground" disabled={busy || !value}>
            <LogIn className="mr-1 h-4 w-4" /> {busy ? "Checking…" : "Sign in"}
          </Button>
        </form>
        <p className="mt-4 text-center text-xs text-muted-foreground">
          Not registered yet? <Link to="/join" className="text-primary underline">Join Kinect</Link>
        </p>
      </div>
    </Section>
  );
}
