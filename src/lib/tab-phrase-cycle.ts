/**
 * Imperative phrase cycler for the homepage invitation tab.
 *
 * Two permanently mounted slots trade places: the outgoing phrase slides up
 * and fades while the incoming phrase rises in at the exact same moment, and
 * the tab width glides between the two phrase widths. Everything runs through
 * the Web Animations API on stable elements so no React remount timing or
 * class-toggle restarts can make a phrase pop in (WebKit was skipping those).
 */
export const TAB_CTA = "Try The Mystic Method now";
export const TAB_INSPIRATIONS = ["Dream bigger.", "You are unlimited.", "Don’t stop believin’"] as const;
export const TAB_SWAP_MS = 5000;

/** Phrase shown at a given step: the call to action alternates with each inspiration. */
export function tabPhraseAt(step: number): string {
  return step % 2 === 0 ? TAB_CTA : TAB_INSPIRATIONS[Math.floor(step / 2) % TAB_INSPIRATIONS.length] ?? TAB_CTA;
}

const EASE = "cubic-bezier(.22, 1, .36, 1)";
const SWAP_MS = 650;

export function startTabPhraseCycle(box: HTMLElement, slots: [HTMLElement, HTMLElement], arrow: HTMLElement | null) {
  const reduce = matchMedia("(prefers-reduced-motion: reduce)");
  let step = 0;
  let front = 0;
  const running: Animation[] = [];
  const track = (a: Animation) => { running.push(a); a.finished.then(() => running.splice(running.indexOf(a), 1), () => undefined); return a; };

  slots[0].textContent = tabPhraseAt(0);
  slots[1].textContent = "";
  slots[1].style.opacity = "0";
  // While the tab is hidden nothing can be measured, so fall back to natural width.
  const settleWidth = () => { box.style.width = box.offsetParent ? `${Math.ceil(slots[front]!.getBoundingClientRect().width)}px` : ""; };
  settleWidth();
  void document.fonts?.ready.then(settleWidth);

  const swap = () => {
    step += 1;
    const out = slots[front]!;
    const into = slots[1 - front]!;
    into.textContent = tabPhraseAt(step);
    // Skip motion while the tab is hidden; keep the sequence moving.
    if (!box.offsetParent) { out.style.opacity = "0"; into.style.opacity = "1"; front = 1 - front; settleWidth(); return; }

    running.splice(0).forEach(a => a.cancel());
    const from = box.getBoundingClientRect().width;
    const to = Math.ceil(into.getBoundingClientRect().width);
    out.style.opacity = "0";
    into.style.opacity = "1";
    box.style.width = `${to}px`;
    front = 1 - front;

    const calm = reduce.matches;
    const travel = calm ? "0" : "105%";
    track(out.animate([{ opacity: 1, transform: "translate3d(0,0,0)" }, { opacity: 0, transform: `translate3d(0,-${travel},0)` }], { duration: calm ? 300 : SWAP_MS, easing: EASE }));
    track(into.animate([{ opacity: 0, transform: `translate3d(0,${travel},0)` }, { opacity: 1, transform: "translate3d(0,0,0)" }], { duration: calm ? 300 : SWAP_MS, easing: EASE }));
    if (!calm && Math.abs(from - to) > 0.5) track(box.animate([{ width: `${from}px` }, { width: `${to}px` }], { duration: SWAP_MS, easing: EASE }));

    // A stronger rotation jiggle on the arrow each time the call to action returns.
    if (arrow && !calm && step % 2 === 0) {
      track(arrow.animate([
        { transform: "rotate(0deg)" },
        { transform: "rotate(-26deg)", offset: .1 },
        { transform: "rotate(22deg)", offset: .24 },
        { transform: "rotate(-18deg)", offset: .38 },
        { transform: "rotate(14deg)", offset: .52 },
        { transform: "rotate(-10deg)", offset: .66 },
        { transform: "rotate(6deg)", offset: .8 },
        { transform: "rotate(-3deg)", offset: .9 },
        { transform: "rotate(0deg)" },
      ], { duration: 1200, delay: SWAP_MS, easing: "ease-in-out" }));
    }
  };

  const timer = setInterval(swap, TAB_SWAP_MS);
  return () => { clearInterval(timer); running.splice(0).forEach(a => a.cancel()); };
}
