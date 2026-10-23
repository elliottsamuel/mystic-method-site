import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import { ArrowRight, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { canStartPractice, getPracticeArea, practiceAreas, type PracticeArea } from "@/lib/practice-areas";
import { enterPractice } from "@/lib/practice-transition";
import { track } from "@/lib/track";

export function PracticeInvitation() {
  const [selected, setSelected] = useState<PracticeArea>();
  const [continuing, setContinuing] = useState(false);
  const continuingRef = useRef(false);
  const navigate = useNavigate();
  const area = getPracticeArea(selected);
  const card = useRef<HTMLDivElement>(null);
  const before = useRef<Map<HTMLElement, DOMRect> | undefined>(undefined);
  const stop = useRef<(() => void) | undefined>(undefined);
  useEffect(() => () => stop.current?.(), []);
  const choose = (id: PracticeArea) => {
    if (continuingRef.current) return;
    if (selected === id) return;
    const el = card.current;
    if (el && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
      before.current = new Map([el, ...el.querySelectorAll<HTMLElement>("h2, .mystic-try-choices, .mystic-try-pill, .mystic-try-continue")].map(node => [node, node.getBoundingClientRect()]));
    }
    stop.current?.();
    setSelected(id);
  };
  useLayoutEffect(() => {
    const el = card.current;
    const previous = before.current;
    before.current = undefined;
    const oldCard = el && previous?.get(el);
    if (!el || !previous || !oldCard) return;
    // Measure the final wrap once, before paint. Pin the layout while every
    // element moves on the same clock; no growing-width reflows mid-animation.
    const elements = [...previous.keys()].filter(node => node !== el);
    const final = new Map(elements.map(node => [node, node.getBoundingClientRect()]));
    const newCard = el.getBoundingClientRect();
    const options = { duration: 280, easing: "ease", fill: "both" as const };
    const animations: Animation[] = [];
    const restore: (() => void)[] = [];
    for (const node of elements) {
      const oldRect = previous.get(node), newRect = final.get(node);
      const parent = node.parentElement;
      if (!oldRect || !newRect || !parent) continue;
      const oldParent = previous.get(parent) ?? oldCard;
      const newParent = final.get(parent) ?? newCard;
      const saved = node.getAttribute("style");
      restore.push(() => { if (saved === null) node.removeAttribute("style"); else node.setAttribute("style", saved); });
      const borderX = parent.clientLeft, borderY = parent.clientTop;
      const isChoices = node.classList.contains("mystic-try-choices");
      Object.assign(node.style, { position: "absolute", margin: "0", left: `${newRect.left - newParent.left - borderX}px`, top: `${newRect.top - newParent.top - borderY}px`, width: `${newRect.width}px`, height: `${newRect.height}px` });
      if (isChoices) node.style.display = "block";
      animations.push(node.animate([
        { transform: `translate(${oldRect.left - oldParent.left - (newRect.left - newParent.left)}px, ${oldRect.top - oldParent.top - (newRect.top - newParent.top)}px)`, width: `${oldRect.width}px` },
        { transform: "translate(0, 0)", width: `${newRect.width}px` },
      ], options));
    }
    animations.push(el.animate([{ height: `${oldCard.height}px` }, { height: `${newCard.height}px` }], options));
    let finished = false;
    const cleanup = () => {
      if (finished) return;
      finished = true;
      animations.forEach(animation => animation.cancel());
      restore.forEach(reset => reset());
      stop.current = undefined;
    };
    stop.current = cleanup;
    void Promise.all(animations.map(animation => animation.finished)).then(cleanup, () => {});
  }, [selected]);
  const proceed = () => {
    if (!area || continuingRef.current) return;
    track("practice_continue", { area: area.id });
    continuingRef.current = true;
    stop.current?.();
    setContinuing(true);
    try { sessionStorage.setItem("mystic-return-to-invitation", "yes"); } catch { /* Optional return marker. */ }
    requestAnimationFrame(() => {
      void enterPractice(() => navigate({ to: "/practice", search: { area: area.id }, resetScroll: false })).catch(() => {
        continuingRef.current = false;
        setContinuing(false);
      });
    });
  };
  return <section className="mystic-relax" id="try-mystic-method" tabIndex={-1} aria-labelledby="try-title">
    <div ref={card} className="mystic-relax-card mystic-practice-invitation">
      <h2 id="try-title">What’s an area of your life where you want more?</h2>
      <div className="mystic-try-choices" role="group" aria-labelledby="try-title">
        {practiceAreas.map(choice => <Button key={choice.id} variant="quiet" type="button" className="mystic-try-pill" aria-pressed={selected === choice.id} onClick={() => choose(choice.id)}><span className="mystic-try-check" aria-hidden="true"><Check size={14} /></span>{choice.label}</Button>)}
      </div>
      
      <Button className="mystic-try-continue" disabled={!canStartPractice(selected) || continuing} aria-busy={continuing} onClick={proceed}>Continue<span className="mystic-continue-icon" aria-hidden="true">{continuing ? <span className="mystic-continue-spinner" /> : <ArrowRight size={17} />}</span></Button>
    </div>
  </section>;
}