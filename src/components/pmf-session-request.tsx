import { useEffect, useState, type FormEvent } from 'react';
import { ArrowUpRight, LoaderCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { supabase } from '@/integrations/supabase/client';
import { pmfSessionRequestSchema, pmfLocalHour, pmfRequestPhase, PMF_TIME_ZONES } from '@/lib/pmf-session-request';
import { optOutIfOwner, track } from '@/lib/track';

export default function PmfSessionRequest({ onPhaseChange }: { onPhaseChange?: (phase: 'initial' | 'email' | 'complete') => void }) {
  const [email, setEmail] = useState('');
  const [hour, setHour] = useState('10');
  const [period, setPeriod] = useState('AM');
  const [zoneChoice, setZoneChoice] = useState('auto');
  const [detectedZone, setDetectedZone] = useState('');
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [complete, setComplete] = useState(false);
  const [error, setError] = useState('');
  const zone = zoneChoice === 'auto' ? detectedZone : zoneChoice;
  useEffect(() => {
    setDetectedZone(Intl.DateTimeFormat().resolvedOptions().timeZone);
    try { setEmail(localStorage.getItem('mm-email') || ''); } catch { /* Optional convenience. */ }
  }, []);
  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (saving) return;
    const parsed = pmfSessionRequestSchema.safeParse({ email: email.trim(), preferred_time: pmfLocalHour(hour, period), time_zone: zone });
    if (!parsed.success) { setError('Please choose a valid time and time zone, and check your email if provided.'); return; }
    if (saved && !parsed.data.email) { setError('Please enter your email to stay in the loop.'); return; }
    setSaving(true); setError('');
    if (parsed.data.email) optOutIfOwner(parsed.data.email);
    try {
      const { error: saveError } = await supabase.from('pmf_session_time_requests').insert(parsed.data);
      if (saveError) throw saveError;
      if (parsed.data.email) { try { localStorage.setItem('mm-email', parsed.data.email); } catch { /* Optional convenience. */ } }
      track(saved ? 'pmf_time_request_email_added' : 'pmf_time_request_saved', { hour: parsed.data.preferred_time, time_zone: parsed.data.time_zone, email_provided: Boolean(parsed.data.email) });
      setSaved(true);
      const phase = pmfRequestPhase(parsed.data.email);
      setComplete(phase === 'complete');
      onPhaseChange?.(phase);
    } catch { setError('We couldn’t save your request. Please try again.'); track('pmf_time_request_error'); }
    finally { setSaving(false); }
  };
  return <section className="pmf-time-request">
    {complete ? <p role="status">Thank you.</p> : saved ? <form className="pmf-time-form" onSubmit={submit}>
      <label htmlFor="pmf-followup-email">Your email</label><Input id="pmf-followup-email" type="email" autoComplete="email" placeholder="you@example.com" value={email} onChange={e => setEmail(e.target.value)} maxLength={255} disabled={saving} required />
      {error && <p role="alert">{error}</p>}
      <Button className="pmf-enroll-button" type="submit" disabled={saving}>{saving ? <><LoaderCircle size={18} className="animate-spin" />Saving…</> : <>Keep me in the loop<ArrowUpRight size={18} /></>}</Button>
    </form> : <form className="pmf-time-form" onSubmit={submit}>
      <div className="pmf-time-fields">
        <div><label htmlFor="pmf-preferred-hour">Preferred time</label><div className="pmf-hour-selects"><select id="pmf-preferred-hour" value={hour} onChange={e => { setHour(e.target.value); track('pmf_time_hour_change', { hour: e.target.value }); }} disabled={saving}>{Array.from({length:12},(_,i) => <option key={i+1} value={i+1}>{i+1}:00</option>)}</select><select aria-label="AM or PM" value={period} onChange={e => { setPeriod(e.target.value); track('pmf_time_period_change', { period: e.target.value }); }} disabled={saving}><option>AM</option><option>PM</option></select></div></div>
        <div><label htmlFor="pmf-time-zone">Your time zone</label><select id="pmf-time-zone" value={zoneChoice} onChange={e => { setZoneChoice(e.target.value); track('pmf_time_zone_change', { time_zone: e.target.value === 'auto' ? detectedZone : e.target.value }); }} disabled={saving}><option value="auto">Auto-detect{detectedZone ? ` (${detectedZone.replaceAll('_', ' ')})` : ''}</option>{PMF_TIME_ZONES.map(([value,label]) => <option key={value} value={value}>{label}</option>)}</select></div>
      </div>
      <label htmlFor="pmf-time-email">Your email (optional)</label><Input id="pmf-time-email" type="email" autoComplete="email" placeholder="you@example.com" value={email} onChange={e => setEmail(e.target.value)} maxLength={255} disabled={saving} />
      <p className="pmf-time-email-note">Add your email and we’ll let you know if your requested session time is announced.</p>
      {error && <p role="alert">{error}</p>}
      <Button className="pmf-enroll-button" type="submit" disabled={saving}>{saving ? <><LoaderCircle size={18} className="animate-spin" />Saving…</> : <>Request a time<ArrowUpRight size={18} /></>}</Button>
    </form>}
  </section>;
}
