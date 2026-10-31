import { ArrowUpRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Sheet, SheetContent, SheetDescription, SheetTitle } from '@/components/ui/sheet';
import { track } from '@/lib/track';
import destination from '@/assets/pmf/step-destination.jpg';
import course from '@/assets/pmf/step-course.jpg';
import transformation from '@/assets/pmf/step-transformation.jpg';
import strategy from '@/assets/pmf/step-strategy.jpg';
import yourself from '@/assets/pmf/step-yourself.jpg';

const steps = [
  { title: 'Clarify Your Destination', skill: "clarifying where you are and where you're going.", body: "Name exactly what you're building toward and what has to change to get there. With the destination clear, every decision gets easier.", image: destination, alt: 'An enormous red pencil draws a doorway to a future garden city above a turquoise sea.' },
  { title: 'Chart the Course', skill: 'tapping universal resourcefulness.', body: 'See the many paths to your goal, and the people and resources ready to help. Nothing big gets built alone.', image: course, alt: 'A handmade world of floating islands, where people build colorful ribbon bridges together.' },
  { title: 'Feel the Transformation', skill: 'identifying the deeper transformation.', body: "Get past what you're making to the real change it creates, for you and the people you serve. That change is what people actually buy.", image: transformation, alt: 'A luminous glass butterfly emerges from a giant cocoon, reflected in a tranquil pool.' },
  { title: 'Follow Your Strategy', skill: 'acting intuitively.', body: 'Move toward big goals with your intuition leading. The work gets lighter, and your timing gets sharper.', image: strategy, alt: 'A woodblock-print sailboat follows an emerald river through mountains shaped like a sleeping fox.' },
  { title: 'Be Yourself', skill: 'following your bliss.', body: 'Build your next chapter around what lights you up. Enjoying the work is what makes it last.', image: yourself, alt: 'A barefoot dancer in a pink suit celebrates on a giant sunflower stage surrounded by musical flowers.' },
];

export function PmfMethodSheet({ step, onClose }: { step: number | null; onClose: () => void }) {
  const detail = step ? steps[step - 1] : undefined;
  return <Sheet open={step !== null} onOpenChange={open => { if (!open) onClose(); }}>
    <SheetContent side="bottom" className={`pmf-info-sheet${detail ? ' pmf-step-sheet' : ''}`} data-step={detail ? step : undefined} onOpenAutoFocus={event => event.preventDefault()}>
      {detail && <div className="pmf-step-art"><img src={detail.image} alt={detail.alt} width={1536} height={1024} loading="lazy" /></div>}
      <div className={`pmf-info-sheet-inner${detail ? ' pmf-step-copy' : ''}`}>
        <SheetTitle>{detail ? <><span className="pmf-step-index">{String(step).padStart(2, '0')} · </span>{detail.title}</> : 'The Mystic Method.'}</SheetTitle>
        <SheetDescription>{detail ? <><strong>The skill:</strong> {detail.skill}</> : 'A new approach to life and business.'}</SheetDescription>
        <p>{detail ? detail.body : 'The Mystic Method is a 5-step process for clarifying your purpose, finding meaningful opportunities for growth, and taking intuitive action toward your most ambitious dreams.'}</p>
        <Button asChild className="pmf-enroll-button"><a href="/" target="_blank" rel="noopener noreferrer" onClick={() => track('pmf_method_experience', { step: step ?? 0 })}>Experience the Mystic Method<ArrowUpRight size={18} /></a></Button>
      </div>
    </SheetContent>
  </Sheet>;
}