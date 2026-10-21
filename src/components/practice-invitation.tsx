import { useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import { ArrowRight, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { canStartPractice, getPracticeArea, practiceAreas, type PracticeArea } from "@/lib/practice-areas";

export function PracticeInvitation() {
  const [selected, setSelected] = useState<PracticeArea>();
  const navigate = useNavigate();
  const area = getPracticeArea(selected);
  return <section className="mystic-relax" id="try-mystic-method" tabIndex={-1} aria-labelledby="try-title">
    <div className="mystic-relax-card mystic-practice-invitation">
      <h2 id="try-title">Try The<br />Mystic Method.</h2>
      <p className="mystic-try-question" id="practice-area-question">What would you like to apply<br />The Mystic Method to?</p>
      <div className="mystic-try-choices" role="group" aria-labelledby="practice-area-question">
        {practiceAreas.map(choice => <Button key={choice.id} variant="quiet" type="button" className="mystic-try-pill" aria-pressed={selected === choice.id} onClick={() => setSelected(choice.id)}><span className="mystic-try-check" aria-hidden="true"><Check size={14} /></span>{choice.label}</Button>)}
      </div>
      
      <Button className="mystic-try-continue" disabled={!canStartPractice(selected)} onClick={() => { if (!area) return; try { sessionStorage.setItem("mystic-return-to-invitation", "yes"); } catch { /* Optional return marker. */ } void navigate({ to: "/practice", search: { area: area.id } }); }}>Continue<ArrowRight size={17} /></Button>
    </div>
  </section>;
}