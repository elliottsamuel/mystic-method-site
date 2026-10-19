const clamp = (value: number) => Math.max(0, Math.min(1, value));
const ease = (value: number) => { const t = clamp(value); return t * t * (3 - 2 * t); };

export function fireOpening(scroll: number) {
  return { scale: 1 + .7 * ease(scroll / 1.5), opacity: 1 - ease(scroll / 1.35) };
}

/** Pixel-for-pixel arrival, one viewport of rest, then restrained upward drift. */
export function featuredProject(scrollPx: number, viewport: number) {
  const scroll = scrollPx / viewport;
  const drift = ease((scroll - 2) / .6);
  const exit = ease((scroll - 2.6) / .85);
  return {
    rise: Math.max(0, viewport - scrollPx) - viewport * .045 * drift,
    label: ease((scroll - .55) / .45) * (1 - exit),
    cardOpacity: ease(scroll / .5) * (1 - exit),
    cardScale: 1 - .3 * exit,
    signup: exit,
    hold: viewport * 2,
  };
}

export function blakeQuote(progress: number) {
  return { reveal: clamp((progress - .18) / .17), drift: clamp((progress - .18) / .82), exit: clamp((progress - .87) / .13) };
}

function driftingCopy(scroll: number, start: number) {
  const elapsed = scroll - start;
  return { reveal: clamp(elapsed / .68), drift: clamp(elapsed / 3.28), exit: clamp((elapsed - 2.75) / .53) };
}

export const HOMEPAGE_SCROLL_LENGTH = 15.15;
export const PROJECT_START = 11.1;

/** All layers share this immutable timeline; no layout reads or duration feedback. */
export function homepageJourney(scroll: number, viewport: number) {
  return {
    opening: fireOpening(scroll),
    quote: blakeQuote(scroll / 4),
    white: ease((scroll - 3.95) / .75),
    agency: driftingCopy(scroll, 4.65),
    mystical: driftingCopy(scroll, 7.95),
    rain: ease((scroll - 7.45) / .7) * (1 - ease((scroll - 10.7) / .75)),
    project: featuredProject((scroll - PROJECT_START) * viewport, viewport),
  };
}
