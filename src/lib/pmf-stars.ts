// Spend the full star sweep in the visible nighttime chapter, not the day/office.
export const PMF_STAR_FRAMES = 70;
export function pmfStarFrame(progress: number) {
  return Math.max(0, Math.min(1, (progress - .30) / .48)) * (PMF_STAR_FRAMES - 1);
}

export function pmfStarPairReady(frame: number, ready: (sheet: number) => boolean) {
  const base = Math.floor(frame);
  return ready(Math.floor(base / 10)) && ready(Math.floor(Math.min(base + 1, PMF_STAR_FRAMES - 1) / 10));
}