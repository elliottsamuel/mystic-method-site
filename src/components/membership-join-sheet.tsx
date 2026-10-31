import { ArrowRight } from 'lucide-react';
import { Sheet, SheetContent, SheetDescription, SheetTitle } from '@/components/ui/sheet';
import { Button } from '@/components/ui/button';
import { MEMBERSHIP_SUBSCRIBE_URL } from '@/lib/pmf-program';
import { track } from '@/lib/track';

export function MembershipJoinSheet({ open, onOpenChange, className = 'mm-join-sheet', source = 'membership' }: { open: boolean; onOpenChange: (open: boolean) => void; className?: string; source?: string }) {
  return <Sheet open={open} onOpenChange={onOpenChange}>
    <SheetContent side="bottom" {...(source === 'pmf' ? { overlayClassName: 'pmf-modal-backdrop' } : {})} className={className} onOpenAutoFocus={event => event.preventDefault()}>
      <SheetTitle>{source === 'pmf' ? 'Great! Can’t wait to help you through the program.' : 'Become a Mystic Method member'}</SheetTitle>
      <SheetDescription className="sr-only">Enrollment through Substack.</SheetDescription>
      <p>{source === 'pmf' ? 'Signup is through the Substack platform. Click below to get started.' : 'To become a member and enroll in the programs listed on this page, please subscribe on the Substack platform and upgrade your subscription to premium. You will then receive an email about how to access all of your membership perks.'}</p>
      {source !== 'pmf' && <p className="mm-join-bonus">For a limited time, you’ll also get a free 25-minute private coaching session with Mystic.</p>}
      <Button asChild className="mm-join-link"><a href={MEMBERSHIP_SUBSCRIBE_URL} target="_blank" rel="noopener noreferrer" onClick={() => track('membership_subscribe_tap', { source })}>{source === 'pmf' ? 'Enroll on Substack' : 'Continue'}<ArrowRight size={16} /></a></Button>
    </SheetContent>
  </Sheet>;
}