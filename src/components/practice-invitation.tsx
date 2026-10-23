import { useLayoutEffect, useRef, useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import { ArrowRight, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { canStartPractice, getPracticeArea, practiceAreas, type PracticeArea } from "@/lib/practice-areas";

export function PracticeInvitation() {
  const [selected, setSelected] = useState<PracticeArea>();
  const navigate = useNavigate();
  const area = getPracticeArea(selected);
  const card = useRef<HTMLDivElement>(null);
  const before = useRef<{ height: number; pills: Map<Element, DOMRect> } | undefined>(undefined);
  const choose = (id: PracticeArea) => {
    // Remember where everything sits so reflowed pills and the card can glide.
    if (card.current) before.current = { height: card.current.getBoundingClientRect().height, pills: new Map([...card.current.querySelectorAll(".mystic-try-pill")].map(el => [el, el.getBoundingClientRect()])) };
    setSelected(id);
  };
  useLayoutEffect(() => {
    const el = card.current, prev = before.current;
    before.current = undefined;
    if (!el || !prev || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const ease = { duration: 420, easing: "cubic-bezier(.22, 1, .36, 1)" };
    prev.pills.forEach((rect, pill) => {
      const now = pill.getBoundingClientRect();
      const dx = rect.left - now.left, dy = rect.top - now.top;
      if (Math.abs(dx) > .5 || Math.abs(dy) > .5) pill.animate([{ transform: `translate(${dx}px, ${dy}px)` }, { transform: "none" }], ease);
    });
    const height = el.getBoundingClientRect().height;
    if (Math.abs(height - prev.height) > .5) el.animate([{ height: `${prev.height}px`, overflow: "hidden" }, { height: `${height}px`, overflow: "hidden" }], ease);
  }, [selected]);
  return <section className="mystic-relax" id="try-mystic-method" tabIndex={-1} aria-labelledby="try-title">
    <div ref={card} className="mystic-relax-card mystic-practice-invitation">
      <h2 id="try-title">What’s an area of your life where you want more?</h2>
      <div className="mystic-try-choices" role="group" aria-labelledby="try-title">
        {practiceAreas.map(choice => <Button key={choice.id} variant="quiet" type="button" className="mystic-try-pill" aria-pressed={selected === choice.id} onClick={() => choose(choice.id)}><span className="mystic-try-check" aria-hidden="true"><Check size={14} /></span>{choice.label}</Button>)}
      </div>
      
      <Button className="mystic-try-continue" disabled={!canStartPractice(selected)} onClick={() => { if (!area) return; try { sessionStorage.setItem("mystic-return-to-invitation", "yes"); } catch { /* Optional return marker. */ } void navigate({ to: "/practice", search: { area: area.id } }); }}>Continue<ArrowRight size={17} /></Button>
    </div>
  </section>;
}