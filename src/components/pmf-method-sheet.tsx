import { ArrowUpRight } from 'lucide-react';
import { useRef } from 'react';
import { Button } from '@/components/ui/button';
import { Sheet, SheetContent, SheetDescription, SheetTitle } from '@/components/ui/sheet';
import { PMF_SKILL_DETAILS } from '@/lib/pmf-program';
import { track } from '@/lib/track';
import destination from '@/assets/pmf/cutout-destination.png';
import course from '@/assets/pmf/cutout-course.png';
import transformation from '@/assets/pmf/cutout-transformation.png';
import strategy from '@/assets/pmf/cutout-strategy.png';
import yourself from '@/assets/pmf/cutout-yourself.png';

const steps = [
  { title: 'Clarify Your Destination', skill: "clarifying where you are and where you're going.", body: "Name exactly what you're building toward and what has to change to get there. With the destination clear, every decision gets easier.", image: destination, alt: 'A giant red pencil beside a doorway into a garden city, with a tiny architect.' },
  { title: 'Chart the Course', skill: 'tapping universal resourcefulness.', body: 'See the many paths to your goal, and the people and resources ready to help. Nothing big gets built alone.', image: course, alt: 'A handmade world of floating islands, where people build colorful ribbon bridges together.' },
  { title: 'Feel the Transformation', skill: 'identifying the deeper transformation.', body: "Get past what you're making to the real change it creates, for you and the people you serve. That change is what people actually buy.", image: transformation, alt: 'A coral glass butterfly emerging from a broken turquoise cocoon.' },
  { title: 'Follow Your Strategy', skill: 'acting intuitively.', body: 'Move toward big goals with your intuition leading. The work gets lighter, and your timing gets sharper.', image: strategy, alt: 'A woodblock-print river and sailboat winding through the silhouette of a fox.' },
  { title: 'Be Yourself', skill: 'following your bliss.', body: 'Build your next chapter around what lights you up. Enjoying the work is what makes it last.', image: yourself, alt: 'A barefoot dancer in a pink suit celebrates on a giant sunflower stage surrounded by musical flowers.' },
];

export function PmfMethodSheet({ step, onClose }: { step: number | null; onClose: () => void }) {
  const lastStep = useRef(0);
  const touchStart = useRef<{ x: number; y: number } | null>(null);
  if (step !== null) lastStep.current = step;
  const visibleStep = step ?? lastStep.current;
  const detail = visibleStep ? steps[visibleStep - 1] : undefined;
  const sentences = detail?.body.split(/(?<=\.)\s+/) ?? [];
  const experience = <Button asChild className="pmf-enroll-button"><a href="/" target="_blank" rel="noopener noreferrer" onClick={() => track('pmf_method_experience', { step: step ?? 0 })}>Experience the Mystic Method<ArrowUpRight size={18} /></a></Button>;
  return <Sheet open={step !== null} onOpenChange={open => { if (!open) onClose(); }}>
    <SheetContent side="bottom" overlayClassName="pmf-modal-backdrop" className={`pmf-info-sheet${detail ? ' pmf-step-sheet' : ''}`} data-step={detail ? visibleStep : undefined} onOpenAutoFocus={event => event.preventDefault()}
      onTouchStart={event => { const touch = event.touches[0]; if (touch) touchStart.current = { x: touch.clientX, y: touch.clientY }; }}
      onTouchEnd={event => { const start = touchStart.current; const touch = event.changedTouches[0]; touchStart.current = null; if (start && touch && touch.clientY - start.y > 65 && touch.clientY - start.y > Math.abs(touch.clientX - start.x) * 1.3) onClose(); }}>
      {detail ? <div className="pmf-step-composition">
        <figure className="pmf-step-cutout"><img src={detail.image} alt={detail.alt} width={1024} height={1024} /></figure>
        <SheetTitle className="pmf-step-heading"><span className="pmf-step-index">{String(visibleStep).padStart(2, '0')} · </span>{detail.title}</SheetTitle>
        <SheetDescription className="pmf-step-skill"><strong>The skill:</strong> {detail.skill}</SheetDescription>
        <p className="pmf-step-lead">{sentences[0]}</p>
        <p className="pmf-step-resolution">{sentences.slice(1).join(' ')}</p>
        <div className="pmf-step-action">{experience}</div>
      </div> : <div className="pmf-info-sheet-inner">
        <SheetTitle>The Mystic Method.</SheetTitle>
        <SheetDescription>A new approach to life and business.</SheetDescription>
        <p>The Mystic Method is a 5-step process for clarifying your purpose, finding meaningful opportunities for growth, and taking intuitive action toward your most ambitious dreams.</p>
        {experience}
      </div>}
    </SheetContent>
  </Sheet>;
}

export function PmfSkillSheet({ skill, onClose }: { skill: string | null; onClose: () => void }) {
  const lastSkill = useRef<string | null>(null);
  if (skill !== null) lastSkill.current = skill;
  const visibleSkill = skill ?? lastSkill.current;
  const detail = visibleSkill ? PMF_SKILL_DETAILS[visibleSkill] : undefined;
  return <Sheet open={skill !== null} onOpenChange={open => { if (!open) onClose(); }}>
    <SheetContent side="bottom" overlayClassName="pmf-modal-backdrop" className="pmf-info-sheet pmf-skill-sheet" onOpenAutoFocus={event => event.preventDefault()}>
      {detail && <div className="pmf-info-sheet-inner">
        <SheetTitle>{visibleSkill}.</SheetTitle>
        <SheetDescription className="sr-only">What {skill} is and why it helps.</SheetDescription>
        <p className="pmf-dialog-subhead">{detail.blurb}</p>
        <p>{detail.why}</p>
      </div>}
    </SheetContent>
  </Sheet>;
}
