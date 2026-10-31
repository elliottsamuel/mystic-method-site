import { ArrowUpRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Sheet, SheetContent, SheetDescription, SheetTitle } from '@/components/ui/sheet';
import { track } from '@/lib/track';

const steps = [
  { title: 'Clarify your destination.', body: 'Get clear on where you’re going. Explore the outcome you want, where you are now, and what stands between the two.' },
  { title: 'Visualize the path.', body: 'Explore the many ways forward. Recognize the resources you already have and imagine new possibilities for reaching your destination.' },
  { title: 'Feel the transformation.', body: 'Connect with how you want the transformation to feel. Move beyond thinking about the outcome and experience its deeper meaning for you.' },
  { title: 'Follow your strategy.', body: 'Put your vision into motion. Take intuitive action toward your destination, staying open to what you learn as the path unfolds.' },
  { title: 'Be yourself.', body: 'Find your way back to being yourself. Move toward your dreams without leaving behind the qualities that make you uniquely you.' },
];

export function PmfMethodSheet({ step, onClose }: { step: number | null; onClose: () => void }) {
  const detail = step ? steps[step - 1] : undefined;
  return <Sheet open={step !== null} onOpenChange={open => { if (!open) onClose(); }}>
    <SheetContent side="bottom" className="pmf-info-sheet" onOpenAutoFocus={event => event.preventDefault()}>
      <div className="pmf-info-sheet-inner">
        <SheetTitle>{detail ? detail.title : 'The Mystic Method.'}</SheetTitle>
        <SheetDescription>{detail ? `Step ${step} of The Mystic Method` : 'A new approach to life and business.'}</SheetDescription>
        <p>{detail ? detail.body : 'The Mystic Method is a 5-step process for clarifying your purpose, finding meaningful opportunities for growth, and taking intuitive action toward your most ambitious dreams.'}</p>
        <Button asChild className="pmf-enroll-button"><a href="/" target="_blank" rel="noopener noreferrer" onClick={() => track('pmf_method_experience', { step: step ?? 0 })}>Experience the Mystic Method<ArrowUpRight size={18} /></a></Button>
      </div>
    </SheetContent>
  </Sheet>;
}