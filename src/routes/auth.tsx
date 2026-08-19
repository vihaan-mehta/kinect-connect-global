import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Section } from "@/components/section";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/auth")({
  head: () => ({
    meta: [
      { title: "Admin sign in — Kinect" },
      {
        name: "description",
        content:
          "Sign in to the Kinect admin area with a secure one-time magic link sent to your email.",
      },
      { property: "og:title", content: "Admin sign in — Kinect" },
      {
        property: "og:description",
        content: "Passwordless magic-link sign in for Kinect organizers.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: AuthPage,
});

function AuthPage() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [sent, setSent] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      if (data.session) navigate({ to: "/admin" });
    });
    const { data: sub } = supabase.auth.onAuthStateChange((_e, session) => {
      if (session) navigate({ to: "/admin" });
    });
    return () => sub.subscription.unsubscribe();
  }, [navigate]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    const { error } = await supabase.auth.signInWithOtp({
      email: email.trim().toLowerCase(),
      options: { emailRedirectTo: window.location.origin + "/admin" },
    });
    setLoading(false);
    if (error) setError(error.message);
    else setSent(true);
  };

  return (
    <Section>
      <div className="mx-auto max-w-md rounded-sm border border-border bg-card p-8">
        <h1 className="text-2xl font-bold">Admin sign in</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Kinect uses passwordless sign in. We'll email you a one-time link.
        </p>

        {sent ? (
          <div className="mt-6 space-y-3">
            <p className="text-sm">
              Check <span className="font-medium">{email}</span> for your sign-in link. It
              opens the admin area directly.
            </p>
            <button
              type="button"
              onClick={() => setSent(false)}
              className="text-xs text-muted-foreground hover:text-foreground"
            >
              Use a different email
            </button>
          </div>
        ) : (
          <form onSubmit={submit} className="mt-6 space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
            {error && <p className="text-sm text-destructive">{error}</p>}
            <Button
              type="submit"
              disabled={loading}
              className="w-full bg-primary text-primary-foreground"
            >
              {loading ? "Sending…" : "Email me a sign-in link"}
            </Button>
          </form>
        )}

        <p className="mt-4 text-xs text-muted-foreground">
          Only accounts granted admin access can view the admin dashboard.
        </p>
      </div>
    </Section>
  );
}
