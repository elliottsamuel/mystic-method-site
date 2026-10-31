import { useRef, useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog';
import { Sheet, SheetContent, SheetDescription, SheetTitle } from '@/components/ui/sheet';
import { PMF_PROGRAM, MEMBERSHIP_SUBSCRIBE_URL, pmfModuleTotal, pmfWeekRange } from '@/lib/pmf-program';
import { track } from '@/lib/track';

export type PmfMembershipView = 'whole' | 'details';
export function PmfMembershipDialog({ view, onClose }: { view: PmfMembershipView | null; onClose: () => void }) {
  const lastView = useRef<PmfMembershipView>('whole');
  if (view !== null) lastView.current = view;
  const visibleView = view ?? lastView.current;
  return <Sheet open={view !== null} onOpenChange={open => { if (!open) { track('pmf_membership_close', { view: view || 'whole' }); onClose(); } }}>
    <SheetContent side="bottom" overlayClassName="pmf-modal-backdrop" className="pmf-info-sheet" onOpenAutoFocus={event => event.preventDefault()}>
      <div className="pmf-info-sheet-inner">
      <SheetTitle>{visibleView === 'details' ? 'Mystic Method Membership.' : 'Get the whole program.'}</SheetTitle>
      <SheetDescription className="sr-only">Membership includes all five modules for $1,000 per month.</SheetDescription>
      {visibleView === 'details' ? <>
        <p className="pmf-dialog-subhead">A conscious business mastermind.</p>
        <p>Everything is energy—including your business. Work with Mystic toward your most ambitious goals, grounded in business fundamentals, with space to transform, learn, and evolve.</p>
        <p>${PMF_PROGRAM.membershipMonthlyPrice.toLocaleString('en-US')}/month includes all five modules and {PMF_PROGRAM.workshopsPerModule} live calls every week for five weeks. Enroll before <time dateTime={PMF_PROGRAM.earlyEnrollmentSupportBefore}>November 9</time> for additional surprises and support from Mystic leading up to the program.</p>
      </> : <p>Get the full program when you become a Mystic Method member for ${PMF_PROGRAM.membershipMonthlyPrice.toLocaleString('en-US')} per month. All five modules are included, with live access to every call and all existing member perks.</p>}
      <Button asChild className="pmf-enroll-button"><a href={MEMBERSHIP_SUBSCRIBE_URL} target="_blank" rel="noopener noreferrer" onClick={() => track('membership_subscribe_tap', { source: 'pmf', view: view || 'whole' })}>Become a Mystic Method member<ArrowUpRight size={18} /></a></Button>
      </div>
    </SheetContent>
  </Sheet>;
}

export function PmfModuleSelector({ open, onOpenChange, onMembership }: { open: boolean; onOpenChange: (open: boolean) => void; onMembership: () => void }) {
  const [selected, setSelected] = useState<number[]>([]);
  const [buyAttempted, setBuyAttempted] = useState(false);
  const total = pmfModuleTotal(selected);
  const selectionProps = { modules: [...selected].sort().join(','), count: selected.length, total };
  const toggle = (step: number) => {
    const next = selected.includes(step) ? selected.filter(value => value !== step) : [...selected, step];
    setSelected(next); setBuyAttempted(false);
    track('pmf_module_toggle', { module: step, selected: next.includes(step), modules: [...next].sort().join(','), total: pmfModuleTotal(next) });
  };
  return <Dialog open={open} onOpenChange={value => { if (!value) track('pmf_modules_close', selectionProps); onOpenChange(value); }}>
    <DialogContent overlayClassName="pmf-modal-backdrop" className="pmf-dialog pmf-modules-dialog" onOpenAutoFocus={event => event.preventDefault()}>
      <div className="pmf-dialog-inner">
        <DialogTitle>Select modules.</DialogTitle>
        <DialogDescription className="sr-only">Module selection and total.</DialogDescription>
        <div className="pmf-module-choices">{PMF_PROGRAM.weeks.map(module => <label className="pmf-module-choice" key={module.step}>
          <input type="checkbox" checked={selected.includes(module.step)} onChange={() => toggle(module.step)} />
          <span><strong>{module.title}</strong><small>{pmfWeekRange(module.date, module.endDate)}</small></span><span>${module.price}</span>
        </label>)}</div>
        <div className="pmf-selection-total"><span>Total</span><strong aria-live="polite">${total.toLocaleString('en-US')}</strong></div>
        <Button className="pmf-enroll-button" disabled={selected.length === 0} onClick={() => { setBuyAttempted(true); track('pmf_buy_tap', selectionProps); }}>Buy<ArrowUpRight size={18} /></Button>
        {buyAttempted && <p className="pmf-cart-notice" role="status">The shopping cart is not hooked up yet. Please check back soon.</p>}
        <div className="pmf-selector-membership">
          <Button variant="ghost" className="pmf-membership-alternative" onClick={() => { track('pmf_modules_membership_open', selectionProps); onMembership(); }}>Get the whole program through Mystic Method membership<ArrowUpRight size={18} /></Button>
        </div>
      </div>
    </DialogContent>
  </Dialog>;
}