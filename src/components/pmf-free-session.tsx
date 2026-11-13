import { useNextCall } from "@/hooks/use-next-call";
import { useId, useState, type FormEvent } from 'react';
import { useServerFn } from '@tanstack/react-start';
import { Link } from '@tanstack/react-router';
import { ArrowUpRight, LoaderCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Dialog, DialogContent, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { supabase } from '@/integrations/supabase/client';
import { liveEmailSchema, liveSignupRecord, MEDITATION_MINUTES } from '@/lib/live';
import meditation from '@/assets/taste-of-kumara.mp3.asset.json';
import { sendLiveWelcome } from '@/lib/live-email.functions';
import { optOutIfOwner, track } from '@/lib/track';

export default function PmfFreeSession({ inline = false }: { inline?: boolean }) {
  const call = useNextCall();
  const id = useId();
  const [email, setEmail] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [open, setOpen] = useState(false);
  const [joined, setJoined] = useState(false);
  const [delivery, setDelivery] = useState<'sending' | 'sent' | 'failed'>('sending');
  const welcome = useServerFn(sendLiveWelcome);
  const deliver = async (address: string) => {
    setDelivery('sending');
    try { const result = await welcome({ data: { email: address } }); setDelivery(result.sent ? 'sent' : 'failed'); }
    catch { setDelivery('failed'); }
  };
  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (saving) return;
    const parsed = liveEmailSchema.safeParse(email);
    if (!parsed.success) { setError('Please enter a valid email address.'); return; }
    setSaving(true); setError(''); optOutIfOwner(parsed.data);
    try {
      const { error: saveError } = await supabase.from('waitlist_signups').insert(liveSignupRecord(parsed.data));
      if (saveError && saveError.code !== '23505') throw saveError;
      try { localStorage.setItem('mm-email', parsed.data.toLowerCase()); } catch { /* Optional convenience. */ }
      track('signup_completed', { source: 'pmf_free_session', returning: saveError?.code === '23505' });
      setJoined(true); setOpen(true); void deliver(parsed.data);
    } catch { setError('We couldn’t save your email. Please try again.'); }
    finally { setSaving(false); }
  };
  const confirmation = <div className="pmf-inline-confirmation" role="status">
    <h3>Take five. You’re in.</h3>
    <p>{call.pending ? call.shortLabel : `Your next free live session: ${call.shortLabel}.`}</p>
    <audio controls preload="metadata" src={meditation.url} aria-label="Five-minute guided relaxation meditation" onPlay={() => track('live_meditation_started', { source: 'pmf' }, true)} />
    <p>{delivery === 'sent' ? 'We’ve sent you an email with the call details.' : delivery === 'sending' ? 'Your place is saved. Sending your email…' : 'Your place is saved, but we couldn’t send your email.'}</p>
    {delivery === 'failed' && <Button variant="link" onClick={() => void deliver(email)}>Try sending again</Button>}
  </div>;
  return <section className={inline ? 'pmf-method-signup' : 'pmf-free-session'} aria-labelledby={`${id}-title`}>
    <div className={inline ? 'pmf-method-signup-inner' : 'pmf-editorial-section'}>
      {inline && joined ? confirmation : <>
      {inline ? <h3 id={`${id}-title`}>Learn The Mystic Method for free.</h3> : <h2 id={`${id}-title`}>Learn The Mystic Method for free.</h2>}
      <p className="pmf-free-subtitle">The Mystic Method is the foundational framework behind all of our offerings.</p>
      <p className="pmf-free-subtitle-secondary">Learn The Mystic Method on a free call.</p>
      <p className="pmf-free-date">{call.shortLabel}</p>
      {joined ? <><p>You’re in the loop for the next call.</p><Button variant="link" onClick={() => setOpen(true)}>View confirmation</Button></> : <form onSubmit={submit} noValidate className="pmf-free-form">
        <label htmlFor={`${id}-email`}>Your email address</label>
        <div><Input id={`${id}-email`} type="email" autoComplete="email" inputMode="email" placeholder="you@example.com" maxLength={255} value={email} onChange={event => { setEmail(event.target.value); setError(''); }} aria-invalid={Boolean(error)} aria-describedby={error ? `${id}-error` : `${id}-consent`} disabled={saving} required />
        <Button type="submit" className="pmf-enroll-button" disabled={saving}>{saving ? <><LoaderCircle className="animate-spin" size={18} />Saving…</> : <>{call.pending ? "Notify me" : "Join the free call"}<ArrowUpRight size={18} /></>}</Button></div>
        {error && <p id={`${id}-error`} role="alert">{error}</p>}
        <p>I’ll send you the call details. And a free {MEDITATION_MINUTES}-minute guided relaxation meditation is yours to listen to right after signing up.</p>
        <p id={`${id}-consent`}>You’ll also receive updates from Mystic. Unsubscribe anytime.</p>
      </form>}
      </>}
    </div>
    {!inline && <Dialog open={open} onOpenChange={setOpen}><DialogContent overlayClassName="pmf-modal-backdrop" className="pmf-dialog pmf-free-confirmation" onOpenAutoFocus={event => event.preventDefault()}>
      <DialogTitle>Take five. You’re in.</DialogTitle>
      <DialogDescription>{call.pending ? call.shortLabel : `Your next free live session: ${call.shortLabel}.`}</DialogDescription>
      <audio controls preload="metadata" src={meditation.url} aria-label="Five-minute guided relaxation meditation" onPlay={() => track('live_meditation_started', { source: 'pmf' }, true)} />
      <p role="status">{delivery === 'sent' ? 'We’ve sent you an email with the call details.' : delivery === 'sending' ? 'Your place is saved. Sending your email…' : 'Your place is saved, but we couldn’t send your email. You can still find the call details on the preparation page.'}</p>
      {delivery === 'failed' && <><Button variant="link" onClick={() => void deliver(email)}>Try sending again</Button><Button variant="link" asChild><Link to="/callprep">View call details</Link></Button></>}
      <Button className="pmf-enroll-button" onClick={() => setOpen(false)}>Keep reading</Button>
    </DialogContent></Dialog>}
  </section>;
}
