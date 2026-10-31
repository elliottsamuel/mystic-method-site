import { useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog';
import { PMF_PROGRAM, MEMBERSHIP_SUBSCRIBE_URL, pmfModuleTotal, pmfWeekRange } from '@/lib/pmf-program';
import { track } from '@/lib/track';

export type PmfMembershipView = 'whole' | 'details';
export function PmfMembershipDialog({ view, onClose }: { view: PmfMembershipView | null; onClose: () => void }) {
  return <Dialog open={view !== null} onOpenChange={open => { if (!open) { track('pmf_membership_close', { view: view || 'whole' }); onClose(); } }}>
    <DialogContent className="pmf-dialog pmf-membership-dialog" onOpenAutoFocus={event => event.preventDefault()}>
      <DialogTitle>{view === 'details' ? 'Mystic Method Membership.' : 'Get the whole program.'}</DialogTitle>
      <DialogDescription className="sr-only">Membership includes all five modules for $1,000 per month.</DialogDescription>
      {view === 'details' ? <>
        <p className="pmf-dialog-subhead">A conscious business mastermind.</p>
        <p>For those ready to find a new way to build and have an impact, informed by the understanding that everything is energy.</p>
        <p>In Mystic Method membership, Mystic is invested in your success—helping you move toward your most ambitious goals, supporting you with important business fundamentals, and creating spaces to transform, learn, and evolve.</p>
        <p>Membership is ${PMF_PROGRAM.membershipMonthlyPrice.toLocaleString('en-US')} per month and includes all five modules, live access to every call, and all existing member perks.</p>
      </> : <p>Get the full program when you become a Mystic Method member for ${PMF_PROGRAM.membershipMonthlyPrice.toLocaleString('en-US')} per month. All five modules are included, with live access to every call and all existing member perks.</p>}
      <Button asChild className="pmf-enroll-button"><a href={MEMBERSHIP_SUBSCRIBE_URL} target="_blank" rel="noopener noreferrer" onClick={() => track('membership_subscribe_tap', { source: 'pmf', view: view || 'whole' })}>Click here to learn about membership<ArrowUpRight size={18} /></a></Button>
    </DialogContent>
  </Dialog>;
}

export function PmfModuleSelector({ open, onOpenChange, onMembership }: { open: boolean; onOpenChange: (open: boolean) => void; onMembership: () => void }) {
  const [selected, setSelected] = useState<number[]>([]);
  const [buyAttempted, setBuyAttempted] = useState(false);
  const [membershipExpanded, setMembershipExpanded] = useState(false);
  const total = pmfModuleTotal(selected);
  const selectionProps = { modules: [...selected].sort().join(','), count: selected.length, total };
  const toggle = (step: number) => {
    const next = selected.includes(step) ? selected.filter(value => value !== step) : [...selected, step];
    setSelected(next); setBuyAttempted(false);
    track('pmf_module_toggle', { module: step, selected: next.includes(step), modules: [...next].sort().join(','), total: pmfModuleTotal(next) });
  };
  return <Dialog open={open} onOpenChange={value => { if (!value) track('pmf_modules_close', selectionProps); onOpenChange(value); }}>
    <DialogContent className="pmf-dialog pmf-modules-dialog" onOpenAutoFocus={event => event.preventDefault()}>
      <div className="pmf-dialog-inner">
        <DialogTitle>Select modules.</DialogTitle>
        <DialogDescription>Choose the modules you’d like to attend. Each is $500.</DialogDescription>
        <div className="pmf-module-choices">{PMF_PROGRAM.weeks.map(module => <label className="pmf-module-choice" key={module.step}>
          <input type="checkbox" checked={selected.includes(module.step)} onChange={() => toggle(module.step)} />
          <span><strong>{module.title}</strong><small>{pmfWeekRange(module.date, module.endDate)}</small></span><span>${module.price}</span>
        </label>)}</div>
        <div className="pmf-selection-total"><span>Total</span><strong aria-live="polite">${total.toLocaleString('en-US')}</strong></div>
        <Button className="pmf-enroll-button" disabled={selected.length === 0} onClick={() => { setBuyAttempted(true); track('pmf_buy_tap', selectionProps); }}>Buy<ArrowUpRight size={18} /></Button>
        {buyAttempted && <p className="pmf-cart-notice" role="status">The shopping cart is not hooked up yet. Please check back soon.</p>}
        <div className="pmf-selector-membership">
          <Button variant="ghost" className="pmf-membership-alternative" onClick={() => { setMembershipExpanded(value => !value); track('pmf_modules_membership_expand', selectionProps); }}>Get the whole program through Mystic Method membership<ArrowUpRight size={18} /></Button>
          {membershipExpanded && <><p>Get a ticket for the whole program by becoming a Mystic Method member for ${PMF_PROGRAM.membershipMonthlyPrice.toLocaleString('en-US')} per month. All five modules and every live call are included.</p><Button asChild className="pmf-enroll-button"><a href={MEMBERSHIP_SUBSCRIBE_URL} target="_blank" rel="noopener noreferrer" onClick={() => { track('membership_subscribe_tap', { source: 'pmf_modules', ...selectionProps }); }}>Become a Mystic Method member<ArrowUpRight size={18} /></a></Button><Button variant="link" onClick={onMembership}>Learn about membership</Button></>}
        </div>
      </div>
    </DialogContent>
  </Dialog>;
}