const clamp = (value: number) => Math.max(0, Math.min(1, value));
const ease = (value: number) => { const t = clamp(value); return t * t * (3 - 2 * t); };

/** Scroll units are viewport heights, independent of animation clocks. */
export function homeTimeline(scroll: number) {
  const position = Math.max(0, scroll);
  const opening = 1 - ease(position / .8);
  const clouds = ease(position / .85) * (1 - ease((position - 1.65) / 1.1));
  const glass = ease((position - 1.5) / 1.15);
  const exit = ease((position - 5.1) / .95);
  const storm = ease((position - 5.15) / .9);
  const quote = ease((position - 5.85) / .8);
  const words = [1, 2.2, 3.35, 4.5].map((center) => {
    const delta = position - center;
    return { opacity: ease((delta + .65) / .4) * (1 - ease((delta - .35) / .4)), x: -delta * 70, blur: Math.abs(delta) > .35 ? (Math.abs(delta) - .35) * 10 : 0 };
  });
  return { opening, clouds, glass, exit, storm, quote, words, invitation: ease((position - .7) / .3) * (1 - ease((position - 1.5) / .3)), drift: Math.max(0, position - 1.5) * 17 };
}
