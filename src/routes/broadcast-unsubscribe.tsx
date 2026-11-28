import { createFileRoute } from '@tanstack/react-router';
import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';

export const Route = createFileRoute('/broadcast-unsubscribe')({
  validateSearch: (search: Record<string, unknown>): { token?: string } => ({ token: typeof search.token === 'string' ? search.token : undefined }),
  head: () => ({ meta: [{ title: 'Broadcast preferences — Kinect Global' }, { name: 'description', content: 'Manage your Kinect Global broadcast email preferences.' }, { property: 'og:title', content: 'Broadcast preferences — Kinect Global' }, { property: 'og:description', content: 'Manage your Kinect Global broadcast email preferences.' }, { property: 'og:type', content: 'website' }, { name: 'twitter:card', content: 'summary' }, { name: 'robots', content: 'noindex' }] }),
  component: Unsubscribe,
});
function Unsubscribe() {
  const { token } = Route.useSearch();
  const [state, setState] = useState('loading');
  const [error, setError] = useState('');
  useEffect(() => {
    let cancelled = false;
    fetch(`/api/public/broadcast-unsubscribe?token=${encodeURIComponent(token ?? '')}`).then(async r => {
      const data = await r.json();
      if (!r.ok) throw new Error(data.error);
      if (!cancelled) setState(data.unsubscribed ? 'done' : 'confirm');
    }).catch(e => { if (!cancelled) { setError(e.message); setState('error'); } });
    return () => { cancelled = true; };
  }, [token]);
  async function confirm() {
    setState('loading'); setError('');
    try {
      const response = await fetch('/api/public/broadcast-unsubscribe', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ token }) });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error);
      setState('done');
    } catch (e) { setError(e instanceof Error ? e.message : 'Please try again.'); setState('confirm'); }
  }
  return <section className="mx-auto max-w-xl px-6 py-20"><h1 className="text-3xl">Broadcast preferences</h1><p className="my-6">{state === 'done' ? 'You are unsubscribed from Kinect broadcasts. Your sign-in emails will continue.' : state === 'loading' ? 'Loading…' : 'Stop receiving Kinect broadcast emails?'}</p>{error && <p role="alert" className="mb-4 text-destructive">{error}</p>}{state === 'confirm' && <Button onClick={confirm}>Unsubscribe</Button>}</section>;
}