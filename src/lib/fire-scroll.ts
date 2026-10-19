const clamp = (value: number) => Math.max(0, Math.min(1, value));
const ease = (value: number) => { const t = clamp(value); return t * t * (3 - 2 * t); };

/** Opening animation uses stable viewport units, not asynchronously measured scene height. */
export function fireOpening(scroll: number) {
  return { scale: 1 + .7 * ease(scroll / 1.5), opacity: 1 - ease(scroll / 1.35) };
}

/** The project travels at scroll speed, then stays centered for two gentle swipes. */
export function featuredProject(scrollPx: number, viewport: number, travel: number) {
  const distance = Math.max(0, travel);
  const parked = viewport * .6;
  const moved = Math.max(0, Math.min(distance, scrollPx - parked));
  const fadeTravel = distance > 0 ? distance * .85 : viewport * .4;
  return { rise: -moved, headline: 1 - clamp(Math.max(0, scrollPx - parked) / fadeTravel), hold: parked + Math.max(distance, viewport * .4) + viewport * 1.2 };
}