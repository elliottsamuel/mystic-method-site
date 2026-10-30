// Spend the full star sweep in the visible nighttime chapter, not the day/office.
export const PMF_STAR_FRAMES = 70;
export function pmfStarFrame(progress: number) {
  return Math.max(0, Math.min(1, (progress - .18) / .72)) * (PMF_STAR_FRAMES - 1);
}

export function pmfStarTrail(progress: number) {
  const smooth = (a: number, b: number) => {
    const t = Math.max(0, Math.min(1, (progress - a) / (b - a)));
    return t * t * t * (t * (t * 6 - 15) + 10);
  };
  return smooth(.38, .52) * (1 - smooth(.66, .79));
}

export const PMF_STAR_POLE = { x: 423, y: 173 };
// One photographic catalog, transformed continuously—not re-detected at each
// integer sprite frame. The head keeps moving while its trailing arc grows.
export function pmfStarGeometry(x: number, y: number, progress: number) {
  const radius = Math.hypot(x - PMF_STAR_POLE.x, y - PMF_STAR_POLE.y);
  const angle = Math.atan2(y - PMF_STAR_POLE.y, x - PMF_STAR_POLE.x)
    - pmfStarFrame(progress) / (PMF_STAR_FRAMES - 1) * .9;
  return { radius, angle, tailAngle: angle + pmfStarTrail(progress) * .32 };
}

export function pmfStarPairReady(frame: number, ready: (sheet: number) => boolean) {
  const base = Math.floor(frame);
  return ready(Math.floor(base / 10)) && ready(Math.floor(Math.min(base + 1, PMF_STAR_FRAMES - 1) / 10));
}