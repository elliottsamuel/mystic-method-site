import { useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import { ArrowRight, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { canStartPractice, getPracticeArea, practiceAreas, type PracticeArea } from "@/lib/practice-areas";

export function PracticeInvitation() {
  const [selected, setSelected] = useState<PracticeArea>();
  const navigate = useNavigate();
  const area = getPracticeArea(selected);
  return <section className="mystic-relax" aria-label="Try the Mystic Method now">
    <div className="mystic-relax-card mystic-practice-invitation">
      <p className="mystic-try-kicker">A little clarity starts here</p>
      <h2>Try the<br />Mystic Method.</h2>
      <p className="mystic-try-question" id="practice-area-question">What would you like to work on?</p>
      <div className="mystic-try-choices" role="group" aria-labelledby="practice-area-question">
        {practiceAreas.map(choice => <Button key={choice.id} variant="quiet" type="button" className="mystic-try-pill" aria-pressed={selected === choice.id} onClick={() => setSelected(choice.id)}>{selected === choice.id && <Check size={14} />}{choice.label}</Button>)}
      </div>
      <p className="mystic-try-feedback" aria-live="polite" aria-atomic="true">{area?.feedback ?? "A goal, a challenge, or a problem on your mind. Use design thinking to get clear on what you want and explore your way forward."}</p>
      <Button className="mystic-try-continue" disabled={!canStartPractice(selected)} onClick={() => { if (area) void navigate({ to: "/practice", search: { area: area.id } }); }}>Continue<ArrowRight size={17} /></Button>
    </div>
  </section>;
}