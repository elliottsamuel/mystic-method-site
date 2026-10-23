import { useRef, useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import { ArrowRight, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { canStartPractice, getPracticeArea, practiceAreas, type PracticeArea } from "@/lib/practice-areas";

export function PracticeInvitation() {
  const [selected, setSelected] = useState<PracticeArea>();
  const navigate = useNavigate();
  const area = getPracticeArea(selected);
  const card = useRef<HTMLDivElement>(null);
  const watch = useRef(0);
  const choose = (id: PracticeArea) => {
    setSelected(id);
    const el = card.current;
    if (!el || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    // The checkmark grows over a few frames, so a pill can wrap to a new row
    // mid-transition. Watch layout briefly and glide any jump that happens.
    cancelAnimationFrame(watch.current);
    const ease = { duration: 420, easing: "cubic-bezier(.22, 1, .36, 1)" };
    const pills = [...el.querySelectorAll<HTMLElement>(".mystic-try-pill")];
    const spot = (pill: HTMLElement) => ({ x: pill.offsetLeft, y: pill.offsetTop });
    const natural = () => { const last = el.lastElementChild as HTMLElement; return last.offsetTop + last.offsetHeight + parseFloat(getComputedStyle(el).paddingBottom); };
    let spots = pills.map(spot);
    let height = natural();
    let shown = el.getBoundingClientRect().height;
    const until = performance.now() + 500;
    const tick = () => {
      pills.forEach((pill, i) => {
        const now = spot(pill), was = spots[i]!;
        const dx = was.x - now.x, dy = was.y - now.y;
        if (Math.abs(dy) > 1) pill.animate([{ transform: `translate(${dx}px, ${dy}px)` }, { transform: "none" }], ease);
        spots[i] = now;
      });
      const next = natural();
      if (Math.abs(next - height) > 1) { const from = shown; el.getAnimations().forEach(a => a.cancel()); const to = el.getBoundingClientRect().height; el.animate([{ height: `${from}px`, overflow: "hidden" }, { height: `${to}px`, overflow: "hidden" }], ease); }
      height = next;
      shown = el.getBoundingClientRect().height;
      if (performance.now() < until) watch.current = requestAnimationFrame(tick);
    };
    watch.current = requestAnimationFrame(tick);
  };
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