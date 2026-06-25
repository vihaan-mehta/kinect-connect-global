import { createFileRoute } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { motion, AnimatePresence } from "framer-motion";
import { Check } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Section } from "@/components/section";
import { submitApplication } from "@/lib/applications.functions";

export const Route = createFileRoute("/join")({
  head: () => ({
    meta: [
      { title: "Join the Network — Kinect" },
      {
        name: "description",
        content: "Add your FTC team to the Kinect global network and connect with teams around the world.",
      },
      { property: "og:title", content: "Join the Network — Kinect" },
      { property: "og:url", content: "/join" },
    ],
    links: [{ rel: "canonical", href: "/join" }],
  }),
  component: JoinPage,
});

const INTERESTS = [
  "CAD & Design",
  "Programming",
  "Outreach",
  "Mentorship",
  "Workshops",
  "Strategy",
];

type Submission = {
  team_number: string;
  team_name: string;
  country: string;
  email: string;
  interests: string[];
};

function JoinPage() {
  const submit = useServerFn(submitApplication);
  const [submission, setSubmission] = useState<Submission | null>(null);
  const [team_number, setTeamNumber] = useState("");
  const [team_name, setTeamName] = useState("");
  const [country, setCountry] = useState("");
  const [email, setEmail] = useState("");
  const [interests, setInterests] = useState<string[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const toggle = (i: string) =>
    setInterests((prev) => (prev.includes(i) ? prev.filter((x) => x !== i) : [...prev, i]));

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!team_number.trim() || !team_name.trim() || !country.trim() || !email.trim()) {
      setError("Please fill out every required field.");
      return;
    }
    setLoading(true);
    const payload: Submission = { team_number, team_name, country, email, interests };
    try {
      const res = await submit({ data: payload });
      if (!res.ok) {
        setError(res.error);
      } else {
        setSubmission(payload);
        setTeamNumber(""); setTeamName(""); setCountry(""); setEmail(""); setInterests([]);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Section>
      <div className="grid gap-12 lg:grid-cols-2 lg:items-start">
        <div>
          <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/5 px-3 py-1 text-xs font-medium uppercase tracking-wider text-primary">
            Join the Network
          </div>
          <h1 className="text-4xl font-bold tracking-tight sm:text-5xl">
            Let's get your team{" "}
            <span className="text-gradient">connected.</span>
          </h1>
          <p className="mt-4 text-muted-foreground sm:text-lg">
            Tell us about your team and join a global community of FTC teams
            building together.
          </p>
          <ul className="mt-8 space-y-3 text-sm">
            {[
              "Connect with teams around the world",
              "Participate in global workshops and networking events",
              "Join a growing international FTC community",
            ].map((b) => (
              <li key={b} className="flex items-start gap-2">
                <div className="mt-0.5 flex h-5 w-5 items-center justify-center rounded-full bg-primary/10 text-primary">
                  <Check className="h-3 w-3" strokeWidth={3} />
                </div>
                {b}
              </li>
            ))}
          </ul>
        </div>

        <div className="relative">
          <div className="absolute inset-0 -z-10 rounded-3xl bg-[image:var(--gradient-primary)] opacity-10 blur-3xl" />
          <div className="relative overflow-hidden rounded-3xl border border-border bg-card p-6 sm:p-8">
            <AnimatePresence mode="wait">
              {submission ? (
                <motion.div
                  key="success"
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0 }}
                  className="py-6 text-center"
                >
                  <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ type: "spring", stiffness: 200, delay: 0.1 }}
                    className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[image:var(--gradient-primary)] shadow-glow"
                  >
                    <Check className="h-8 w-8 text-primary-foreground" strokeWidth={3} />
                  </motion.div>
                  <h3 className="mt-6 text-2xl font-bold">Welcome to Kinect!</h3>
                  <p className="mt-2 text-muted-foreground">
                    Your team has been added to our global network.
                  </p>
                  <dl className="mt-6 grid gap-2 rounded-2xl border border-border bg-background p-4 text-left text-sm">
                    <Row label="Team Number" value={`#${submission.team_number}`} />
                    <Row label="Team Name" value={submission.team_name} />
                    <Row label="Country" value={submission.country} />
                    <Row label="Email" value={submission.email} />
                    <Row label="Interests" value={submission.interests.length ? submission.interests.join(", ") : "—"} />
                  </dl>
                  <Button
                    variant="outline"
                    className="mt-6"
                    onClick={() => setSubmission(null)}
                  >
                    Submit another team
                  </Button>
                </motion.div>
              ) : (
                <motion.form
                  key="form"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  onSubmit={onSubmit}
                  className="space-y-5"
                >
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div className="space-y-1.5">
                      <Label htmlFor="team-number">Team Number</Label>
                      <Input id="team-number" required maxLength={20} placeholder="e.g. 14502"
                        value={team_number} onChange={(e) => setTeamNumber(e.target.value)} />
                    </div>
                    <div className="space-y-1.5">
                      <Label htmlFor="country">Country</Label>
                      <Input id="country" required maxLength={60} placeholder="e.g. United States"
                        value={country} onChange={(e) => setCountry(e.target.value)} />
                    </div>
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="team-name">Team Name</Label>
                    <Input id="team-name" required maxLength={100} placeholder="KinetIQ"
                      value={team_name} onChange={(e) => setTeamName(e.target.value)} />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="email">Contact Email</Label>
                    <Input id="email" type="email" required maxLength={255} placeholder="captain@team.org"
                      value={email} onChange={(e) => setEmail(e.target.value)} />
                  </div>
                  <div className="space-y-2">
                    <Label>Areas of Interest</Label>
                    <div className="flex flex-wrap gap-2">
                      {INTERESTS.map((i) => {
                        const active = interests.includes(i);
                        return (
                          <button
                            type="button"
                            key={i}
                            onClick={() => toggle(i)}
                            className={`rounded-full border px-3 py-1.5 text-xs font-medium transition-all ${
                              active
                                ? "border-primary bg-[image:var(--gradient-primary)] text-primary-foreground"
                                : "border-border bg-background text-muted-foreground hover:border-primary/40 hover:text-foreground"
                            }`}
                          >
                            {i}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                  {error && <p className="text-sm text-destructive">{error}</p>}
                  <Button
                    type="submit"
                    size="lg"
                    disabled={loading}
                    className="w-full bg-[image:var(--gradient-primary)] text-primary-foreground shadow-elegant hover:opacity-90"
                  >
                    {loading ? "Submitting…" : "Join Kinect"}
                  </Button>
                  <p className="text-center text-xs text-muted-foreground">
                    By submitting you agree to receive occasional Kinect updates.
                  </p>
                </motion.form>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </Section>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-baseline justify-between gap-3 border-b border-border/60 pb-1.5 last:border-0 last:pb-0">
      <dt className="text-xs uppercase tracking-wider text-muted-foreground">{label}</dt>
      <dd className="text-right font-medium">{value}</dd>
    </div>
  );
}
