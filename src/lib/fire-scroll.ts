const clamp = (value: number) => Math.max(0, Math.min(1, value));
const ease = (value: number) => { const t = clamp(value); return t * t * (3 - 2 * t); };

export function fireOpening(scroll: number) {
  // Blend a linear component in so the very first scroll pixels visibly move the fire;
  // a pure smoothstep has zero slope at 0 and reads as "stuck" while the scrollbar moves.
  const t = clamp(scroll / 1.35);
  const s = clamp(scroll / 1.5);
  return { scale: 1 + .7 * (s * .55 + ease(s) * .45), opacity: 1 - (t * .55 + ease(t) * .45) };
}

/** A small upward drift, with the lower log bed as the zoom's anchor. */
export function fireSceneMotion(scroll: number) {
  const t = clamp(scroll / 3.95);
  return { scale: 1 + t * 2.6, lift: t === 0 ? 0 : -4 * t, originY: 64 };
}

/** Smooth eased arrival slightly below centre, then a constant gentle drift until the signup takes over. */
export function featuredProject(scrollPx: number, viewport: number) {
  const scroll = scrollPx / viewport;
  const arrive = 1 - Math.pow(1 - clamp(scroll / 1.2), 3);
  const exit = ease((scroll - 2.6) / .85);
  return {
    rise: viewport * (.08 + .92 * (1 - arrive)) - viewport * .16 * clamp(scroll / 3.45),
    label: ease((scroll - .7) / .5) * (1 - ease((scroll - 1.5) / .7)),
    cardOpacity: ease(scroll / .5) * (1 - exit),
    cardScale: 1 - .3 * exit,
    signup: exit,
  };
}

export function blakeQuote(progress: number) {
  return { reveal: clamp((progress - .18) / .17), drift: clamp((progress - .18) / .82), exit: clamp((progress - .87) / .13) };
}

function driftingCopy(scroll: number, start: number, hold = 0) {
  const elapsed = scroll - start;
  return { reveal: clamp(elapsed / .68), drift: clamp(elapsed / 3.28), exit: clamp((elapsed - 2.75 - hold) / .53) };
}

/** Overshooting pop used by both "design thinking methodology" and "creativity, productivity, and impact". */
function wordPop(scroll: number, start: number) {
  const t = clamp((scroll - start) / .4);
  const back = 1 + 2.70158 * Math.pow(t - 1, 3) + 1.70158 * Math.pow(t - 1, 2);
  return { t, opacity: clamp((scroll - start) / .18), scale: .5 + .5 * back, rise: (1 - t) * 34 };
}

export const HOMEPAGE_SCROLL_LENGTH = 17.75;
/** Credentials frame drifts on plain white after the paint (starts 10.95). */
export const CREDENTIALS_START = 10.95;
/** Project card rises while the credentials line exits. */
export const PROJECT_START = 13.7;

/** All layers share this immutable timeline; no layout reads or duration feedback. */
export function homepageJourney(scroll: number, viewport: number) {
  return {
    opening: fireOpening(scroll),
    quote: { reveal: blakeQuote(scroll / 4).reveal, drift: clamp((scroll - .72) / 3.88), exit: clamp((scroll - 4.05) / .6) },
    white: ease((scroll - 4.7) / .2),
    agency: { ...driftingCopy(scroll, 4.4, .65), increase: [wordPop(scroll, 5.05), wordPop(scroll, 5.5), wordPop(scroll, 5.95)] },
    mystical: { ...driftingCopy(scroll, 7.95, .2), increase: [wordPop(scroll, 8.6), wordPop(scroll, 9.05), wordPop(scroll, 9.5)] },
    credentials: driftingCopy(scroll, CREDENTIALS_START),
    badgeVisible: scroll > 5.05 && driftingCopy(scroll, CREDENTIALS_START).exit < 1,
    badgeExit: driftingCopy(scroll, CREDENTIALS_START).exit,
    // The gust sprite and the poster words share this scroll-driven clock.
    gustProgress: clamp((scroll - CREDENTIALS_START) / 1.5),
    trail: ease((scroll - 3.95) / .75) * (1 - ease((scroll - 7.45) / .7)),
    // The lake arrives around the final word; the camera keeps tilting into
    // the sky through the whole crossfade, never holding while visible.
    trailProgress: clamp((scroll - 3.95) / 4.2),
    // Slow start that accelerates; the frames themselves also speed up near the end.
    paintProgress: Math.pow(clamp((scroll - 7.45) / 2.3), 1.7),
    paintDark: ease((scroll - 9.1) / .6),
    rain: ease((scroll - 7.45) / .7) * (1 - ease((scroll - 10.7) / .75)),
    project: featuredProject((scroll - PROJECT_START) * viewport, viewport),
    sky: ease((scroll - (PROJECT_START + 2.6)) / .85),
  };
}
