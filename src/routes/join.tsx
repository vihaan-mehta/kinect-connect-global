import { createFileRoute } from "@tanstack/react-router";
import { motion, AnimatePresence } from "framer-motion";
import { Check } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Section } from "@/components/section";

export const Route = createFileRoute("/join")({
  head: () => ({
    meta: [
      { title: "Join the Network — Kinect" },
      {
        name: "description",
        content: "Add your FTC team to the Kinect global network. Mentorship, resources, and a worldwide community of teams.",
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

function JoinPage() {
  const [submitted, setSubmitted] = useState(false);
  const [interests, setInterests] = useState<string[]>([]);

  const toggle = (i: string) =>
    setInterests((prev) => (prev.includes(i) ? prev.filter((x) => x !== i) : [...prev, i]));

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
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
            Tell us a bit about your team and we'll match you with mentors, resources,
            and upcoming events that fit.
          </p>
          <ul className="mt-8 space-y-3 text-sm">
            {[
              "Free for any FTC team, anywhere.",
              "Matched mentor within 48 hours.",
              "Access to the full resource library.",
              "Invites to global workshops and events.",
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
              {submitted ? (
                <motion.div
                  key="success"
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0 }}
                  className="py-12 text-center"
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
                    We've got your details. A team coordinator will reach out within 48 hours.
                  </p>
                  <Button
                    variant="outline"
                    className="mt-6"
                    onClick={() => {
                      setSubmitted(false);
                      setInterests([]);
                    }}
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
                      <Input id="team-number" required maxLength={20} placeholder="e.g. 14502" />
                    </div>
                    <div className="space-y-1.5">
                      <Label htmlFor="country">Country</Label>
                      <Input id="country" required maxLength={60} placeholder="e.g. United States" />
                    </div>
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="team-name">Team Name</Label>
                    <Input id="team-name" required maxLength={100} placeholder="KinetIQ" />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="email">Contact Email</Label>
                    <Input id="email" type="email" required maxLength={255} placeholder="captain@team.org" />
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
                  <Button
                    type="submit"
                    size="lg"
                    className="w-full bg-[image:var(--gradient-primary)] text-primary-foreground shadow-elegant hover:opacity-90"
                  >
                    Join Kinect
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