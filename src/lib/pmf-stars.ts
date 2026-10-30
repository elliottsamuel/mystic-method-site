// Spend the full star sweep in the visible nighttime chapter, not the day/office.
export const PMF_STAR_FRAMES = 70;
export function pmfStarFrame(progress: number) {
  return Math.max(0, Math.min(1, (progress - .18) / .72)) * (PMF_STAR_FRAMES - 1);
}

export function pmfStarTrail(progress: number) {
  const smooth = (a: number, b: number) => {
    const t = Math.max(0, Math.min(1, (progress - a) / (b - a)));
    return t * t * (3 - 2 * t);
  };
  return smooth(.38, .52) * (1 - smooth(.66, .79));
}

export function pmfStarPairReady(frame: number, ready: (sheet: number) => boolean) {
  const base = Math.floor(frame);
  return ready(Math.floor(base / 10)) && ready(Math.floor(Math.min(base + 1, PMF_STAR_FRAMES - 1) / 10));
}