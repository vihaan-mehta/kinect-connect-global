import { createFileRoute, Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { motion, AnimatePresence } from "framer-motion";
import { Check, LayoutDashboard, Search } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Textarea } from "@/components/ui/textarea";
import { Section } from "@/components/section";
import { lookupFtcTeam, submitApplication } from "@/lib/applications.functions";
import { FTC_REGIONS } from "@/lib/ftc-regions";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/join")({
  head: () => ({
    meta: [
      { title: "Join the Network — Kinect" },
      {
        name: "description",
        content: "Add your FTC team to the Kinect global network and connect with teams around the world.",
      },
      { property: "og:title", content: "Join the Network — Kinect" },
      { property: "og:description", content: "Add your FTC team to the Kinect global network and connect with teams around the world." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { property: "og:url", content: "/join" },
    ],
    links: [{ rel: "canonical", href: "/join" }],
  }),
  component: JoinPage,
});

const INTERESTS = ["Networking", "Collaboration", "Outreach", "Workshops", "Mentorship", "Events"];
const EXPERTISE = [
  "CAD & Design",
  "Programming",
  "Hardware",
  "Outreach",
  "Strategy",
  "Business",
  "Vision",
  "Autonomous",
];

type Submission = {
  team_number: string;
  team_name: string;
  country: string;
  city: string;
  ftc_region: string;
  contact_name: string;
  email: string;
  organization: string;
  website: string;
  discord: string;
  interests: string[];
  expertise: string[];
  seeking_help: string[];
  interested_mentorship: boolean;
  interested_workshops: boolean;
  team_size: string;
};

const empty: Submission = {
  team_number: "",
  team_name: "",
  country: "",
  city: "",
  ftc_region: "",
  contact_name: "",
  email: "",
  organization: "",
  website: "",
  discord: "",
  interests: [],
  expertise: [],
  seeking_help: [],
  interested_mentorship: false,
  interested_workshops: false,
  team_size: "",
};

function JoinPage() {
  const submit = useServerFn(submitApplication);
  const lookup = useServerFn(lookupFtcTeam);

  const [submitted, setSubmitted] = useState<Submission | null>(null);
  const [form, setForm] = useState<Submission>(empty);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [lookupLoading, setLookupLoading] = useState(false);
  const [lookupMessage, setLookupMessage] = useState<string | null>(null);
  const [lookupError, setLookupError] = useState<string | null>(null);

  const set = <K extends keyof Submission>(k: K, v: Submission[K]) => {
    setForm((f) => ({ ...f, [k]: v }));
  };

  const toggleArr = (k: "interests" | "expertise" | "seeking_help", v: string) => {
    setForm((f) => ({
      ...f,
      [k]: f[k].includes(v) ? f[k].filter((x) => x !== v) : [...f[k], v],
    }));
  };

  const onLookupTeam = async () => {
    setError(null);
    setLookupError(null);
    setLookupMessage(null);

    const teamNumber = form.team_number.trim();

    if (!/^\d+$/.test(teamNumber)) {
      setLookupError("Please enter a valid numeric FTC team number.");
      return;
    }

    setLookupLoading(true);

    try {
      const res = await lookup({ data: { team_number: teamNumber } });

      if (!res.ok) {
        setLookupError(res.error);
        return;
      }

      setForm((current) => ({
        ...current,
        team_number: res.team.team_number || current.team_number,
        team_name: res.team.team_name || current.team_name,
        organization: res.team.organization || current.organization,
        city: res.team.city || current.city,
        country: res.team.country || current.country,
        ftc_region: res.team.ftc_region || current.ftc_region,
      }));

      setLookupMessage("Team found. Please review the details before submitting.");
    } catch {
      setLookupError("FTC team lookup failed. Please try again.");
    } finally {
      setLookupLoading(false);
    }
  };

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!/^\d+$/.test(form.team_number.trim())) {
      setError("Please enter a valid numeric FTC team number.");
      return;
    }

    const required = ["team_number", "team_name", "country", "city", "ftc_region", "contact_name", "email"] as const;

    for (const r of required) {
      if (!String(form[r]).trim()) {
        setError("Please fill out every required field.");
        return;
      }
    }

    setLoading(true);

    try {
      const parsedSize = form.team_size.trim() ? Number.parseInt(form.team_size, 10) : null;

      const payload = {
        ...form,
        team_size: parsedSize != null && Number.isFinite(parsedSize) && parsedSize > 0 ? parsedSize : null,
      };

      const res = await submit({ data: payload });

      if (!res.ok) {
        setError(res.error);
      } else {
        const redirectTo =
          typeof window !== "undefined" ? `${window.location.origin}/dashboard` : undefined;
        await supabase.auth.signInWithOtp({
          email: form.email.toLowerCase(),
          options: { emailRedirectTo: redirectTo, shouldCreateUser: true },
        });
        setSubmitted(form);
        setForm(empty);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Section>
      <div className="grid gap-12 lg:grid-cols-[1fr_1.4fr] lg:items-start">
        <div className="lg:sticky lg:top-24">
          <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/5 px-3 py-1 text-xs font-medium uppercase tracking-wider text-primary">
            Join the Network
          </div>
          <h1 className="text-4xl font-bold tracking-tight sm:text-5xl">
            Let's get your team <span className="text-primary">connected.</span>
          </h1>
          <p className="mt-4 text-muted-foreground sm:text-lg">
            Tell us about your team and join a global community of FTC teams building together.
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
          <div className="absolute inset-0 -z-10 rounded-sm bg-primary opacity-10 blur-3xl" />
          <div className="relative overflow-hidden rounded-sm border border-border bg-card p-6 sm:p-8">
            <AnimatePresence mode="wait">
              {submitted ? (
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
                    className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-primary"
                  >
                    <Check className="h-8 w-8 text-primary-foreground" strokeWidth={3} />
                  </motion.div>

                  <h3 className="mt-6 text-2xl font-bold">Welcome to Kinect!</h3>
                  <p className="mt-2 text-muted-foreground">
                    Your team has been added to our global network. Check{" "}
                    <span className="font-medium text-foreground">{submitted.email}</span> for a magic
                    sign-in link to access your team dashboard.
                  </p>

                  <dl className="mx-auto mt-6 grid max-w-md gap-2 rounded-sm border border-border bg-background p-4 text-left text-sm">
                    <Row label="Team" value={`#${submitted.team_number} ${submitted.team_name}`} />
                    <Row label="Location" value={`${submitted.city}, ${submitted.country}`} />
                    <Row label="FTC Region" value={submitted.ftc_region} />
                    <Row label="Contact" value={`${submitted.contact_name} (${submitted.email})`} />
                    {submitted.team_size && <Row label="Students on Team" value={submitted.team_size} />}
                    {submitted.expertise.length > 0 && <Row label="Expertise" value={submitted.expertise.join(", ")} />}
                  </dl>

                  <div className="mt-6 flex flex-wrap justify-center gap-2">
                    <Button asChild className="bg-primary text-primary-foreground">
                      <Link to="/dashboard">
                        <LayoutDashboard className="mr-1 h-4 w-4" /> Open Team Dashboard
                      </Link>
                    </Button>
                    <Button variant="outline" onClick={() => setSubmitted(null)}>
                      Submit another team
                    </Button>
                  </div>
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
                  <Fieldset legend="Team">
                    <div className="grid gap-4 sm:grid-cols-2">
                      <Field label="Team Number" required>
                        <div className="flex gap-2">
                          <Input
                            required
                            maxLength={8}
                            inputMode="numeric"
                            placeholder="e.g. 31257"
                            value={form.team_number}
                            onChange={(e) => set("team_number", e.target.value.replace(/[^0-9]/g, ""))}
                          />
                          <Button
                            type="button"
                            variant="outline"
                            disabled={lookupLoading || !form.team_number.trim()}
                            onClick={onLookupTeam}
                          >
                            <Search className="mr-1 h-4 w-4" />
                            {lookupLoading ? "Looking…" : "Lookup"}
                          </Button>
                        </div>
                        {lookupMessage && <p className="mt-1 text-xs text-green-600">{lookupMessage}</p>}
                        {lookupError && <p className="mt-1 text-xs text-destructive">{lookupError}</p>}
                      </Field>

                      <Field label="Team Name" required>
                        <Input required disabled value={form.team_name} />
                      </Field>
                      {lookupError && <p className="mt-1 text-xs text-destructive">{lookupError}</p>}

                      <Field label="City / Town" required>
                        <Input
                          required
                          disabled
                          maxLength={80}
                          placeholder="Boston"
                          value={form.city}
                          onChange={(e) => set("city", e.target.value)}
                        />
                      </Field>

                      <Field label="FTC Region" required>
                        <select
                          required
                          disabled
                          value={form.ftc_region}
                          onChange={(e) => set("ftc_region", e.target.value)}
                          className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                        >
                          <option value="">Select…</option>
                          {FTC_REGIONS.map((g) => (
                            <optgroup key={g.group} label={g.group}>
                              {g.regions.map((r) => (
                                <option key={r} value={r}>
                                  {r}
                                </option>
                              ))}
                            </optgroup>
                          ))}
                        </select>
                      </Field>

                      <Field label="Organization (optional)">
                        <Input
                          maxLength={120}
                          placeholder="School / Club"
                          value={form.organization}
                          onChange={(e) => set("organization", e.target.value)}
                        />
                      </Field>

                      <Field label="Students on Team">
                        <Input
                          type="number"
                          inputMode="numeric"
                          min={1}
                          max={500}
                          placeholder="e.g. 12"
                          value={form.team_size}
                          onChange={(e) => set("team_size", e.target.value.replace(/[^0-9]/g, ""))}
                        />
                      </Field>
                    </div>
                  </Fieldset>

                  <Fieldset legend="Contact">
                    <div className="grid gap-4 sm:grid-cols-2">
                      <Field label="Contact Name" required>
                        <Input
                          required
                          maxLength={100}
                          placeholder="Captain or lead mentor"
                          value={form.contact_name}
                          onChange={(e) => set("contact_name", e.target.value)}
                        />
                      </Field>

                      <Field label="Email" required>
                        <Input
                          type="email"
                          required
                          maxLength={255}
                          placeholder="captain@team.org"
                          value={form.email}
                          onChange={(e) => set("email", e.target.value)}
                        />
                      </Field>

                      <Field label="Website (optional)">
                        <Input
                          maxLength={255}
                          placeholder="https://team.org"
                          value={form.website}
                          onChange={(e) => set("website", e.target.value)}
                        />
                      </Field>

                      <Field label="Discord (optional)">
                        <Input
                          maxLength={80}
                          placeholder="username#0000"
                          value={form.discord}
                          onChange={(e) => set("discord", e.target.value)}
                        />
                      </Field>
                    </div>
                  </Fieldset>

                  <Fieldset legend="What your team offers">
                    <ChipGroup options={EXPERTISE} value={form.expertise} onToggle={(v) => toggleArr("expertise", v)} />
                  </Fieldset>

                  <Fieldset legend="What your team is seeking help with">
                    <ChipGroup
                      options={EXPERTISE}
                      value={form.seeking_help}
                      onToggle={(v) => toggleArr("seeking_help", v)}
                    />
                  </Fieldset>

                  <Fieldset legend="Interests">
                    <ChipGroup options={INTERESTS} value={form.interests} onToggle={(v) => toggleArr("interests", v)} />
                    <div className="mt-4 flex flex-col gap-2 sm:flex-row sm:gap-6">
                      <label className="flex items-center gap-2 text-sm">
                        <Checkbox
                          checked={form.interested_mentorship}
                          onCheckedChange={(c) => set("interested_mentorship", c === true)}
                        />
                        Interested in Mentorship
                      </label>
                      <label className="flex items-center gap-2 text-sm">
                        <Checkbox
                          checked={form.interested_workshops}
                          onCheckedChange={(c) => set("interested_workshops", c === true)}
                        />
                        Interested in Workshops
                      </label>
                    </div>
                  </Fieldset>

                  {error && <p className="text-sm text-destructive">{error}</p>}

                  <Button
                    type="submit"
                    size="lg"
                    disabled={loading}
                    className="w-full bg-primary text-primary-foreground hover:opacity-90"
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

function Fieldset({ legend, children }: { legend: string; children: React.ReactNode }) {
  return (
    <div>
      <div className="mb-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground">{legend}</div>
      {children}
    </div>
  );
}

function Field({ label, required, children }: { label: string; required?: boolean; children: React.ReactNode }) {
  return (
    <div className="space-y-1.5">
      <Label>
        {label}
        {required && <span className="text-destructive"> *</span>}
      </Label>
      {children}
    </div>
  );
}

function SelectNative({
  value,
  onChange,
  options,
  required,
  disabled,
}: {
  value: string;
  onChange: (v: string) => void;
  options: { value: string; label: string }[];
  required?: boolean;
  disabled?: boolean;
}) {
  return (
    <select
      required={required}
      disabled={disabled}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
    >
      {options.map((o) => (
        <option key={o.value} value={o.value}>
          {o.label}
        </option>
      ))}
    </select>
  );
}

function ChipGroup({
  options,
  value,
  onToggle,
}: {
  options: string[];
  value: string[];
  onToggle: (v: string) => void;
}) {
  return (
    <div className="flex flex-wrap gap-2">
      {options.map((i) => {
        const active = value.includes(i);
        return (
          <button
            type="button"
            key={i}
            onClick={() => onToggle(i)}
            className={`rounded-full border px-3 py-1.5 text-xs font-medium transition-all ${
              active
                ? "border-primary bg-primary text-primary-foreground"
                : "border-border bg-background text-muted-foreground hover:border-primary/40 hover:text-foreground"
            }`}
          >
            {i}
          </button>
        );
      })}
    </div>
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

export const _t = Textarea;
