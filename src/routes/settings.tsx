import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useQueryClient } from "@tanstack/react-query";
import { useEffect, useMemo, useState } from "react";
import { Save } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { Section } from "@/components/section";

import { useCurrentTeam } from "@/hooks/use-team";
import { updateTeamProfile } from "@/lib/team.functions";
import { FTC_REGIONS } from "@/lib/ftc-regions";
import { COUNTRIES } from "@/lib/countries";

const EXPERTISE = ["CAD & Design", "Programming", "Hardware", "Outreach", "Strategy", "Business", "Vision", "Autonomous"];

export const Route = createFileRoute("/settings")({
  head: () => ({ meta: [{ title: "Team Settings — Kinect Global" }, { name: "description", content: "Manage your Kinect team profile, contact preferences, and mentorship interests." }, { property: "og:title", content: "Team Settings — Kinect Global" }, { property: "og:description", content: "Manage your Kinect team profile, contact preferences, and mentorship interests." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" }] }),
  component: SettingsPage,
});

function SettingsPage() {
  const { email, team, isLoading, hydrated } = useCurrentTeam();
  const navigate = useNavigate();
  const update = useServerFn(updateTeamProfile);
  const qc = useQueryClient();
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);

  useEffect(() => {
    if (hydrated && !email) navigate({ to: "/signin", search: { redirect: "/settings", verify: "1" } });
  }, [email, hydrated, navigate]);

  const initial = useMemo(() => ({
    contact_name: team?.contact_name ?? "",
    website: team?.website ?? "",
    discord: team?.discord ?? "",
    organization: team?.organization ?? "",
    bio: team?.bio ?? "",
    city: team?.city ?? "",
    ftc_region: team?.ftc_region ?? "",
    country: team?.country ?? "",
    expertise: team?.expertise ?? [],
    seeking_help: team?.seeking_help ?? [],
    interested_mentorship: team?.interested_mentorship ?? false,
    interested_workshops: team?.interested_workshops ?? false,
    available_to_mentor: team?.available_to_mentor ?? false,
    show_contact_publicly: team?.show_contact_publicly ?? false,
    team_size: team?.team_size ?? null as number | null,
  }), [team]);



  const [form, setForm] = useState(initial);
  useEffect(() => { setForm(initial); }, [initial]);

  if (!hydrated || isLoading) {
    return <Section><p className="text-center text-muted-foreground">Loading…</p></Section>;
  }
  if (!email) return null;
  if (!team) {
    return (
      <Section>
        <div className="mx-auto max-w-md text-center">
          <h1 className="text-2xl font-bold">Team profile not found</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            We couldn't load an approved team for <span className="font-medium">{email}</span>.
          </p>
          <div className="mt-4 flex justify-center gap-2">
            <button onClick={() => navigate({ to: "/signin" })} className="rounded-md border border-border px-3 py-2 text-sm">Sign in with a different email</button>
          </div>
        </div>
      </Section>
    );
  }

  const set = <K extends keyof typeof form>(k: K, v: (typeof form)[K]) => setForm((p) => ({ ...p, [k]: v }));
  const toggle = (k: "expertise" | "seeking_help", v: string) =>
    setForm((p) => ({ ...p, [k]: p[k].includes(v) ? p[k].filter((x) => x !== v) : [...p[k], v] }));

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true); setMsg(null);
    const res = await update({ data: { email: email!, patch: form } });
    setSaving(false);
    if (!res.ok) setMsg(res.error);
    else {
      setMsg("Saved.");
      qc.invalidateQueries({ queryKey: ["team"] });
      qc.invalidateQueries({ queryKey: ["network"] });
      qc.invalidateQueries({ queryKey: ["site-stats"] });
    }
  }

  return (
    <Section>
      <div className="mx-auto max-w-2xl">
        <div className="text-xs font-semibold uppercase tracking-wider text-primary">Settings</div>
        <h1 className="mt-1 text-3xl font-bold tracking-tight">Update your team</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Signed in as <span className="font-medium">{email}</span>. Changes save to your team profile immediately.
        </p>

        <form onSubmit={save} className="mt-8 space-y-6 rounded-sm border border-border bg-card p-6">
          <Group title="Contact">
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Contact Name"><Input value={form.contact_name} onChange={(e) => set("contact_name", e.target.value)} /></Field>
              <Field label="Organization"><Input value={form.organization} onChange={(e) => set("organization", e.target.value)} /></Field>
              <Field label="Website"><Input value={form.website} onChange={(e) => set("website", e.target.value)} placeholder="https://" /></Field>
              <Field label="Discord"><Input value={form.discord} onChange={(e) => set("discord", e.target.value)} /></Field>
              <Field label="Students on Team">
                <Input
                  type="number"
                  min={1}
                  max={500}
                  value={form.team_size ?? ""}
                  onChange={(e) => {
                    const v = e.target.value;
                    set("team_size", v === "" ? null : Math.max(1, Math.min(500, parseInt(v, 10) || 0)));
                  }}
                  placeholder="e.g. 15"
                />
              </Field>
            </div>
            <p className="mt-2 text-xs text-muted-foreground">
              Used to power the live “Students Reached” counter across the site.
            </p>
          </Group>

          <Group title="Team Bio">
            <Textarea rows={4} value={form.bio} onChange={(e) => set("bio", e.target.value)}
              placeholder="Share what your team is about, your story, goals, and accomplishments." />
            <p className="mt-2 text-xs text-muted-foreground">Shown on your public team profile.</p>
          </Group>

          <Group title="Public Profile Visibility">
            <label className="flex items-start gap-2 text-sm">
              <Checkbox checked={form.show_contact_publicly}
                onCheckedChange={(c) => set("show_contact_publicly", c === true)} />
              <span>
                Show our website and Discord on our public profile
                <span className="block text-xs text-muted-foreground">By default, contact info is hidden from the public view. Core team info is always visible.</span>
              </span>
            </label>
          </Group>



          <Group title="Location">
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Country">
                <select className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                  value={form.country} onChange={(e) => set("country", e.target.value)}>
                  {COUNTRIES.map((c) => <option key={c} value={c}>{c}</option>)}
                </select>
              </Field>
              <Field label="City"><Input value={form.city} onChange={(e) => set("city", e.target.value)} /></Field>
              <Field label="FTC Region">
                <select className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                  value={form.ftc_region} onChange={(e) => set("ftc_region", e.target.value)}>
                  <option value="">Select…</option>
                  {FTC_REGIONS.map((g) => (
                    <optgroup key={g.group} label={g.group}>
                      {g.regions.map((r) => <option key={r} value={r}>{r}</option>)}
                    </optgroup>
                  ))}
                </select>
              </Field>
            </div>
            <p className="mt-2 text-xs text-muted-foreground">
              Updating city, region, or country re-runs geocoding to update your map pin.
            </p>
          </Group>

          <Group title="Areas of Expertise (what you offer)">
            <Chips options={EXPERTISE} value={form.expertise} onToggle={(v) => toggle("expertise", v)} />
          </Group>

          <Group title="Areas Seeking Help">
            <Chips options={EXPERTISE} value={form.seeking_help} onToggle={(v) => toggle("seeking_help", v)} />
          </Group>

          <Group title="Mentorship & Workshops">
            <div className="space-y-3">
              <label className="flex items-center gap-2 text-sm">
                <Checkbox checked={form.interested_mentorship}
                  onCheckedChange={(c) => set("interested_mentorship", c === true)} />
                Interested in receiving mentorship
              </label>
              <label className="flex items-center gap-2 text-sm">
                <Checkbox checked={form.available_to_mentor}
                  onCheckedChange={(c) => set("available_to_mentor", c === true)} />
                Available to mentor other teams (shown in public Mentor Directory)
              </label>
              <label className="flex items-center gap-2 text-sm">
                <Checkbox checked={form.interested_workshops}
                  onCheckedChange={(c) => set("interested_workshops", c === true)} />
                Interested in workshops
              </label>
            </div>
          </Group>

          {msg && <p className="text-sm text-muted-foreground">{msg}</p>}
          <Button type="submit" disabled={saving} className="w-full bg-primary text-primary-foreground">
            <Save className="mr-1 h-4 w-4" /> {saving ? "Saving…" : "Save changes"}
          </Button>
        </form>
      </div>
    </Section>
  );
}

function Group({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div>
      <div className="mb-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground">{title}</div>
      {children}
    </div>
  );
}
function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return <div className="space-y-1.5"><Label>{label}</Label>{children}</div>;
}
function Chips({ options, value, onToggle }: { options: string[]; value: string[]; onToggle: (v: string) => void }) {
  return (
    <div className="flex flex-wrap gap-2">
      {options.map((o) => {
        const active = value.includes(o);
        return (
          <button type="button" key={o} onClick={() => onToggle(o)}
            className={`rounded-full border px-3 py-1.5 text-xs font-medium transition-all ${
              active
                ? "border-primary bg-primary text-primary-foreground"
                : "border-border bg-background text-muted-foreground hover:border-primary/40 hover:text-foreground"
            }`}>
            {o}
          </button>
        );
      })}
    </div>
  );
}
