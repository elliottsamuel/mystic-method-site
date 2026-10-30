import { ArrowRight } from 'lucide-react';
import { Sheet, SheetContent, SheetDescription, SheetTitle } from '@/components/ui/sheet';
import { Button } from '@/components/ui/button';
import { MEMBERSHIP_SUBSCRIBE_URL } from '@/lib/pmf-program';
import { track } from '@/lib/track';

export function MembershipJoinSheet({ open, onOpenChange, className = 'mm-join-sheet', source = 'membership' }: { open: boolean; onOpenChange: (open: boolean) => void; className?: string; source?: string }) {
  return <Sheet open={open} onOpenChange={onOpenChange}>
    <SheetContent side="bottom" className={className}>
      <SheetTitle>{source === 'pmf' ? 'Enroll through Mystic Method membership' : 'Become a Mystic Method member'}</SheetTitle>
      <SheetDescription className="sr-only">How to become a Mystic Method member.</SheetDescription>
      <p>{source === 'pmf' ? 'Each module is $500 on its own. Mystic Method membership includes all five—live access to every call, plus all of your existing member perks. Subscribe to Midlife Mystic on Substack and choose premium to enroll.' : 'To become a member and enroll in the programs listed on this page, please subscribe on the Substack platform and upgrade your subscription to premium. You will then receive an email about how to access all of your membership perks.'}</p>
      <p className="mm-join-bonus">For a limited time, you’ll also get a free 25-minute private coaching session with Mystic.</p>
      <Button asChild className="mm-join-link"><a href={MEMBERSHIP_SUBSCRIBE_URL} target="_blank" rel="noopener noreferrer" onClick={() => track('membership_subscribe_tap', { source })}>{source === 'pmf' ? 'Enroll on Substack' : 'Continue'}<ArrowRight size={16} /></a></Button>
    </SheetContent>
  </Sheet>;
}