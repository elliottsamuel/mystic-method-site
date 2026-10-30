import { useEffect, useState, type FormEvent } from 'react';
import { ArrowUpRight, LoaderCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { supabase } from '@/integrations/supabase/client';
import { pmfSessionRequestSchema } from '@/lib/pmf-session-request';
import { optOutIfOwner, track } from '@/lib/track';

export default function PmfSessionRequest() {
  const [email, setEmail] = useState('');
  const [time, setTime] = useState('');
  const [zone, setZone] = useState('');
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState('');
  useEffect(() => {
    setZone(Intl.DateTimeFormat().resolvedOptions().timeZone);
    try { setEmail(localStorage.getItem('mm-email') || ''); } catch { /* Optional convenience. */ }
  }, []);
  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (saving) return;
    const parsed = pmfSessionRequestSchema.safeParse({ email, preferred_time: time, time_zone: zone });
    if (!parsed.success) { setError('Please enter your email, preferred time, and time zone.'); return; }
    setSaving(true); setError(''); optOutIfOwner(parsed.data.email);
    try {
      const { error: saveError } = await supabase.from('pmf_session_time_requests').insert(parsed.data);
      if (saveError) throw saveError;
      try { localStorage.setItem('mm-email', parsed.data.email); } catch { /* Optional convenience. */ }
      track('signup_completed', { source: 'pmf_session_time_request' });
      setSaved(true);
    } catch { setError('We couldn’t save your request. Please try again.'); }
    finally { setSaving(false); }
  };
  return <section className="pmf-time-request" aria-labelledby="pmf-time-title">
    <h3 id="pmf-time-title">What time works for you?</h3>
    {saved ? <p role="status">Your request is saved. You’re in the loop for session times.</p> : <form className="pmf-time-form" onSubmit={submit}>
      <div className="pmf-time-fields">
        <div><label htmlFor="pmf-preferred-time">Preferred time</label><Input id="pmf-preferred-time" type="time" value={time} onChange={e => setTime(e.target.value)} required disabled={saving} /></div>
        <div><label htmlFor="pmf-time-zone">Your time zone</label><Input id="pmf-time-zone" value={zone} placeholder="e.g. Europe/London" onChange={e => setZone(e.target.value)} maxLength={100} required disabled={saving} /></div>
      </div>
      <label htmlFor="pmf-time-email">Your email</label><Input id="pmf-time-email" type="email" autoComplete="email" placeholder="you@example.com" value={email} onChange={e => setEmail(e.target.value)} maxLength={255} required disabled={saving} />
      {error && <p role="alert">{error}</p>}
      <Button className="pmf-enroll-button" type="submit" disabled={saving}>{saving ? <><LoaderCircle size={18} className="animate-spin" />Saving…</> : <>Request a time<ArrowUpRight size={18} /></>}</Button>
      <p className="pmf-time-consent">Session details and updates from Mystic. Unsubscribe anytime.</p>
    </form>}
  </section>;
}