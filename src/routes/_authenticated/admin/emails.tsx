import { createFileRoute, Link } from '@tanstack/react-router';
import { useServerFn } from '@tanstack/react-start';
import { queryOptions, useSuspenseQuery, useQueryClient } from '@tanstack/react-query';
import { useMemo, useRef, useState } from 'react';
import { ArrowLeft, Bold, Italic, List, Link as LinkIcon, Mail, Send, ChevronDown, Check, Loader2, History, Eye, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from '@/components/ui/dialog';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { checkIsAdmin } from '@/lib/applications.functions';
import { getCampaignSetup, createCampaign, dispatchCampaignBatch, sendCampaignTest } from '@/lib/campaigns.functions';
import { selectRecipients, type AudienceMode } from '@/lib/campaign-audience';

const setupOptions = () => queryOptions({ queryKey: ['admin-email-setup'], queryFn: () => getCampaignSetup() });
const modes: { value: AudienceMode; label: string }[] = [{ value: 'all', label: 'All Teams' }, { value: 'teams', label: 'Specific Teams' }, { value: 'regions', label: 'States / Regions' }, { value: 'countries', label: 'Countries' }];

export const Route = createFileRoute('/_authenticated/admin/emails')({
  beforeLoad: async () => {
    const { isAdmin } = await checkIsAdmin();
    return { emailAdmin: isAdmin };
  },
  loader: ({ context }) => context.emailAdmin ? context.queryClient.ensureQueryData(setupOptions()) : undefined,
  head: () => ({ meta: [
    { title: 'Admin Email Broadcasts — Kinect Global' },
    { name: 'description', content: 'Create targeted team email broadcasts and review campaign history in Kinect Global.' },
    { property: 'og:title', content: 'Admin Email Broadcasts — Kinect Global' },
    { property: 'og:description', content: 'Create targeted team email broadcasts and review campaign history in Kinect Global.' },
    { property: 'og:type', content: 'website' }, { name: 'twitter:card', content: 'summary' }, { name: 'robots', content: 'noindex' },
  ] }),
  pendingComponent: () => <section className="mx-auto max-w-6xl px-6 py-16"><p role="status">Loading email workspace…</p></section>,
  errorComponent: ({ error }) => <section className="mx-auto max-w-6xl px-6 py-16"><h1 className="text-3xl">Email workspace unavailable</h1><p role="alert" className="my-4 text-destructive">{error instanceof Error ? error.message : 'Please try again.'}</p><Button asChild variant="outline"><Link to="/admin">Back to admin</Link></Button></section>,
  component: EmailsPage,
});

function EmailsPage() {
  const { emailAdmin } = Route.useRouteContext();
  return emailAdmin ? <EmailWorkspace /> : <section className="mx-auto max-w-xl px-6 py-20"><h1 className="text-3xl">Access denied</h1><p className="my-4">Only administrators can access email broadcasts.</p><Button asChild variant="outline"><Link to="/">Back to Kinect</Link></Button></section>;
}

function EmailWorkspace() {
  const { data: setup } = useSuspenseQuery(setupOptions());
  const qc = useQueryClient();
  const create = useServerFn(createCampaign);
  const dispatch = useServerFn(dispatchCampaignBatch);
  const sendTest = useServerFn(sendCampaignTest);
  const [mode, setMode] = useState<AudienceMode>('all');
  const [values, setValues] = useState<string[]>([]);
  const [search, setSearch] = useState('');
  const [subject, setSubject] = useState('');
  const [body, setBody] = useState('');
  const [busy, setBusy] = useState(false);
  const [testing, setTesting] = useState(false);
  const [confirm, setConfirm] = useState(false);
  const [acknowledged, setAcknowledged] = useState(false);
  const [notice, setNotice] = useState('');
  const [error, setError] = useState('');
  const [progress, setProgress] = useState<{ sent: number; total: number } | null>(null);
  const [historyItem, setHistoryItem] = useState<(typeof setup.history)[number] | null>(null);
  const [linkOpen, setLinkOpen] = useState(false);
  const [linkUrl, setLinkUrl] = useState('');
  const editor = useRef<HTMLTextAreaElement>(null);
  const sending = useRef(false);
  const recipients = useMemo(() => selectRecipients(setup.entries, mode, values), [setup.entries, mode, values]);
  const teamCount = new Set(recipients.flatMap(r => r.team_ids)).size;
  const choices = useMemo(() => {
    const map = new Map<string, string>();
    for (const entry of setup.entries) {
      const value = mode === 'teams' ? entry.team_id : mode === 'regions' ? entry.region : entry.country;
      if (value) map.set(value, mode === 'teams' ? `${entry.team_name} · #${entry.team_number}` : value);
    }
    return [...map].map(([value, label]) => ({ value, label })).sort((a, b) => a.label.localeCompare(b.label));
  }, [setup.entries, mode]);
  const filteredChoices = choices.filter(c => c.label.toLowerCase().includes(search.toLowerCase()));
  const selectedLabels = choices.filter(c => values.includes(c.value)).map(c => c.label);
  const filterLabel = mode === 'all' ? 'All registered teams and accounts' : `${modes.find(m => m.value === mode)?.label}: ${selectedLabels.join(', ')}`;
  const valid = subject.trim().length > 0 && body.trim().length > 0 && !/[\r\n]/.test(subject) && setup.configured;
  const compose = () => ({ subject, body, filter_type: mode, filter_values: values });

  function insert(before: string, after = '', fallback = '') {
    const start = editor.current?.selectionStart ?? body.length;
    const end = editor.current?.selectionEnd ?? start;
    const selection = body.slice(start, end) || fallback;
    setBody(body.slice(0, start) + before + selection + after + body.slice(end));
    requestAnimationFrame(() => { editor.current?.focus(); editor.current?.setSelectionRange(start + before.length, start + before.length + selection.length); });
  }
  async function test() {
    setTesting(true); setError(''); setNotice('');
    try { const result = await sendTest({ data: compose() }); setNotice(`Test email accepted by Resend for ${result.email}.`); }
    catch (e) { setError(e instanceof Error ? e.message : 'Test email could not be sent.'); }
    finally { setTesting(false); }
  }
  async function run(id?: string) {
    if (sending.current) return;
    sending.current = true; setBusy(true); setError(''); setNotice(''); setConfirm(false);
    try {
      const campaign = id ? { id } : await create({ data: { ...compose(), expected_emails: recipients.map(r => r.email) } });
      let rateRetries = 0;
      for (;;) {
        const result = await dispatch({ data: { id: campaign.id } });
        setProgress({ sent: result.sent, total: result.total });
        if (result.done) { setNotice(`Broadcast completed: ${result.total} recipients processed. Resend acceptance does not guarantee inbox delivery.`); break; }
        if (result.error && (!result.retryAfter || ++rateRetries > 3)) throw new Error(result.error);
        await new Promise(resolve => setTimeout(resolve, Math.max(result.retryAfter, 1) * 1000));
      }
    } catch (e) { setError(e instanceof Error ? e.message : 'Sending paused. Resume it from campaign history.'); }
    finally { sending.current = false; setBusy(false); await qc.invalidateQueries({ queryKey: ['admin-email-setup'] }); }
  }

  return <section className="mx-auto max-w-6xl px-5 py-10 sm:px-8 sm:py-14">
    <Button asChild variant="link" className="mb-6 px-0"><Link to="/admin"><ArrowLeft />Admin dashboard</Link></Button>
    <div className="mb-10 flex flex-wrap items-end justify-between gap-4 border-b border-border pb-8">
      <div><p className="mb-2 text-sm font-medium uppercase text-muted-foreground">Admin / Communications</p><h1 className="text-3xl font-semibold sm:text-4xl">Email broadcasts</h1></div>
      <p className="text-sm text-muted-foreground">From notifications@kinect-global.com</p>
    </div>
    {!setup.configured && <p role="alert" className="mb-6 text-destructive">Resend is not configured. Sending is unavailable.</p>}
    <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.35fr)]">
      <section className="min-w-0"><h2 className="mb-5 flex items-center gap-2 text-xl"><Mail className="size-5" />Audience</h2>
        <fieldset disabled={busy || testing}><legend className="sr-only">Targeting mode</legend><div className="grid grid-cols-2 gap-2">
          {modes.map(m => <label key={m.value} className={`flex cursor-pointer items-center gap-2 rounded border p-3 text-sm ${mode === m.value ? 'border-primary bg-accent' : 'border-border'}`}><input type="radio" name="audience" value={m.value} checked={mode === m.value} onChange={() => { setMode(m.value); setValues([]); setSearch(''); }} />{m.label}</label>)}
        </div></fieldset>
        {mode !== 'all' && <div className="mt-4"><Popover><PopoverTrigger asChild><Button disabled={busy || testing} variant="outline" className="w-full justify-between"><span>{values.length ? `${values.length} selected` : 'Select audience'}</span><ChevronDown /></Button></PopoverTrigger><PopoverContent align="start" className="w-80 max-w-[calc(100vw-2rem)] p-3"><Input aria-label="Search audience" placeholder="Search…" value={search} onChange={e => setSearch(e.target.value)} /><div className="mt-2 max-h-64 overflow-y-auto">{filteredChoices.map(c => <label key={c.value} className="flex cursor-pointer items-start gap-3 rounded px-2 py-2 text-sm hover:bg-accent"><input type="checkbox" checked={values.includes(c.value)} onChange={() => setValues(current => current.includes(c.value) ? current.filter(v => v !== c.value) : [...current, c.value])} className="mt-1" /><span className="break-words">{c.label}</span></label>)}{!filteredChoices.length && <p className="py-4 text-sm text-muted-foreground">No matching options.</p>}</div></PopoverContent></Popover><div className="mt-3 flex flex-wrap gap-2">{choices.filter(c => values.includes(c.value)).map(c => <Button key={c.value} disabled={busy || testing} variant="secondary" size="sm" className="h-auto max-w-full whitespace-normal py-1 text-left" onClick={() => setValues(values.filter(v => v !== c.value))}>{c.label}<X className="shrink-0" /></Button>)}</div></div>}
        <div className="mt-7 border-y border-border py-6" aria-live="polite"><p className="text-3xl font-semibold">{recipients.length} <span className="text-base font-normal text-muted-foreground">recipients</span></p><p className="mt-1 text-sm text-muted-foreground">across {teamCount} teams · email addresses deduplicated</p></div>
        <details className="mt-4"><summary className="cursor-pointer text-sm font-medium">Preview exact recipients ({recipients.length})</summary><ul className="mt-3 max-h-72 divide-y divide-border overflow-y-auto">{recipients.map(r => <li key={r.email} className="py-3 text-sm"><p className="font-medium">{r.team_ids.length ? r.team_name : 'Registered account'}</p><p>{r.recipient_name}</p><p className="break-all text-muted-foreground">{r.email}</p></li>)}</ul></details>
      </section>
      <section className="min-w-0"><h2 className="mb-5 text-xl">Compose message</h2><fieldset disabled={busy || testing}>
        <label htmlFor="campaign-subject" className="mb-2 block text-sm font-medium">Subject line</label><Input id="campaign-subject" maxLength={200} value={subject} onChange={e => setSubject(e.target.value)} placeholder="Your subject line" />
        <label htmlFor="campaign-body" className="mb-2 mt-6 block text-sm font-medium">Message body</label>
        <div className="flex flex-wrap items-center gap-1 rounded-t border border-b-0 border-input bg-muted p-2">
          <Button type="button" variant="ghost" size="icon" title="Bold" aria-label="Bold" onClick={() => insert('**', '**', 'bold text')}><Bold /></Button>
          <Button type="button" variant="ghost" size="icon" title="Italic" aria-label="Italic" onClick={() => insert('*', '*', 'italic text')}><Italic /></Button>
          <Button type="button" variant="ghost" size="icon" title="Bulleted list" aria-label="Bulleted list" onClick={() => insert('\n- ', '', 'List item')}><List /></Button>
          <Button type="button" variant="ghost" size="icon" title="Insert link" aria-label="Insert link" onClick={() => setLinkOpen(true)}><LinkIcon /></Button>
          <div className="mx-1 h-5 border-l border-border" />
          <Button type="button" variant="ghost" size="sm" className="font-mono text-xs" onClick={() => insert('{{team_name}}')}>{'{{team_name}}'}</Button>
          <Button type="button" variant="ghost" size="sm" className="font-mono text-xs" onClick={() => insert('{{recipient_name}}')}>{'{{recipient_name}}'}</Button>
        </div><Textarea ref={editor} id="campaign-body" maxLength={50000} value={body} onChange={e => setBody(e.target.value)} className="min-h-72 rounded-t-none font-mono text-sm" placeholder="Hi {{team_name}}," />
      </fieldset>
      <div className="mt-5 flex flex-wrap gap-3"><Button variant="outline" disabled={!valid || busy || testing} onClick={test}>{testing ? <Loader2 className="motion-safe:animate-spin" /> : <Mail />}Send Test Email to Me</Button><Button disabled={!valid || !recipients.length || busy || testing} onClick={() => { setAcknowledged(false); setConfirm(true); }}><Send />Send Broadcast</Button></div>
      {progress && <div className="mt-5" role="status"><div className="mb-2 flex justify-between text-sm"><span>{busy ? 'Sending…' : 'Recipients processed'}</span><span>{progress.sent} / {progress.total}</span></div><progress className="h-2 w-full accent-primary" value={progress.sent} max={progress.total || 1} /></div>}
      {notice && <p role="status" className="mt-4 flex items-start gap-2 text-sm"><Check className="size-4 shrink-0" />{notice}</p>}{error && <p role="alert" className="mt-4 break-words text-sm text-destructive">{error}</p>}
      </section>
    </div>
    <section className="mt-14 border-t border-border pt-8"><div className="mb-5 flex items-center justify-between gap-3"><h2 className="flex items-center gap-2 text-xl"><History className="size-5" />Campaign history</h2><Button size="sm" variant="ghost" disabled={busy} onClick={() => qc.invalidateQueries({ queryKey: ['admin-email-setup'] })}>Refresh</Button></div>
      {!setup.history.length ? <p className="py-8 text-muted-foreground">No broadcasts have been sent yet.</p> : <div className="overflow-x-auto"><table className="w-full text-left text-sm"><thead className="border-b border-border text-muted-foreground"><tr>{['Subject', 'Audience', 'Progress', 'Status', 'Created', ''].map((s, i) => <th key={i} className="px-3 py-3 font-medium">{s}</th>)}</tr></thead><tbody className="divide-y divide-border">{setup.history.map(h => <tr key={h.id}><td className="min-w-44 max-w-xs break-words px-3 py-4 font-medium">{h.subject}</td><td className="px-3 py-4">{modes.find(m => m.value === h.filter_type)?.label ?? h.filter_type}</td><td className="whitespace-nowrap px-3 py-4">{h.sent_count} / {h.recipient_count}</td><td className="px-3 py-4">{h.status === 'sent' ? 'Completed' : h.status === 'failed' ? 'Paused / failed' : 'In progress'}</td><td className="whitespace-nowrap px-3 py-4">{new Date(h.created_at).toLocaleDateString()}</td><td className="px-3 py-4"><div className="flex gap-2"><Button variant="ghost" size="icon" title="View campaign" aria-label={`View campaign ${h.subject}`} onClick={() => setHistoryItem(h)}><Eye /></Button>{h.status !== 'sent' && <Button size="sm" variant="outline" disabled={busy || testing} onClick={() => run(h.id)}>Resume</Button>}</div></td></tr>)}</tbody></table></div>}
    </section>
    <Dialog open={confirm} onOpenChange={setConfirm}><DialogContent><DialogHeader><DialogTitle>Confirm broadcast</DialogTitle><DialogDescription>Review the final audience before sending.</DialogDescription></DialogHeader><dl className="space-y-4 text-sm"><div><dt className="text-muted-foreground">Subject</dt><dd className="break-words font-medium">{subject}</dd></div><div><dt className="text-muted-foreground">Audience</dt><dd className="max-h-28 overflow-auto break-words">{filterLabel}</dd></div><div><dt className="text-muted-foreground">Recipients</dt><dd>{recipients.length} unique email addresses across {teamCount} teams</dd></div></dl><label className="flex items-start gap-3 text-sm"><input type="checkbox" checked={acknowledged} onChange={e => setAcknowledged(e.target.checked)} className="mt-1" />These recipients expect this message or have consented to receive it.</label><DialogFooter><Button variant="outline" onClick={() => setConfirm(false)}>Cancel</Button><Button disabled={!acknowledged || busy} onClick={() => run()}><Send />Send Broadcast</Button></DialogFooter></DialogContent></Dialog>
    <Dialog open={Boolean(historyItem)} onOpenChange={open => { if (!open) setHistoryItem(null); }}><DialogContent className="max-w-2xl"><DialogHeader><DialogTitle className="break-words">{historyItem?.subject}</DialogTitle><DialogDescription>{historyItem?.sent_count} / {historyItem?.recipient_count} processed · {historyItem?.status}</DialogDescription></DialogHeader><p className="break-words text-sm">{historyItem?.filter_type}: {historyItem?.filter_values.join(', ') || 'All teams and registered accounts'}</p><pre className="max-h-96 overflow-auto whitespace-pre-wrap break-words rounded border border-border p-4 font-sans text-sm">{historyItem?.body}</pre>{historyItem?.error_message && <p className="text-sm text-destructive">{historyItem.error_message}</p>}</DialogContent></Dialog>
    <Dialog open={linkOpen} onOpenChange={setLinkOpen}><DialogContent><DialogHeader><DialogTitle>Insert link</DialogTitle><DialogDescription>Link address</DialogDescription></DialogHeader><Input aria-label="Link address" value={linkUrl} onChange={e => setLinkUrl(e.target.value)} placeholder="https://" /><DialogFooter><Button disabled={!/^https?:\/\/[^\s<>]+$/.test(linkUrl)} onClick={() => { insert('[', `](${linkUrl})`, 'Link text'); setLinkOpen(false); setLinkUrl(''); }}>Insert link</Button></DialogFooter></DialogContent></Dialog>
  </section>;
}