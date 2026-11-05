export function ballIntroProgress(top: number, viewport: number) {
  return Math.max(0, Math.min(1, (viewport * .8 - top) / Math.max(1, viewport * .8 - 110)));
}

export function normalizedTilt(beta: number | null, gamma: number | null, rotation = 0, neutral = 0) {
  const raw = Math.abs(rotation) === 90 ? (beta ?? 0) * (rotation === 90 ? 1 : -1) : (gamma ?? 0) * (Math.abs(rotation) === 180 ? -1 : 1);
  const delta = raw - neutral;
  return Math.abs(delta) < 2 ? 0 : Math.max(-1, Math.min(1, delta / 24));
}

export type PageTextLine = { left: number; top: number; width: number; height: number };

export function pageTextPlatform(row: PageTextLine, index: number, radius = 17) {
  const right = index % 2 === 0;
  return { left: row.left, top: row.top + Math.min(5, row.height * .12), width: row.width, right, start: right ? row.left + radius : row.left + row.width - radius, end: right ? row.left + row.width - radius : row.left + radius };
}

export function openingBallProgress(scroll: number, sourceTop: number, targetTop: number, viewport: number) {
  const start = sourceTop - viewport * .5;
  const end = Math.max(start + 1, targetTop - viewport * .55);
  return Math.max(0, Math.min(1, (scroll - start) / (end - start)));
}