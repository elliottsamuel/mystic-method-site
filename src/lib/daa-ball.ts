export function ballIntroProgress(top: number, viewport: number) {
  return Math.max(0, Math.min(1, (viewport * .8 - top) / Math.max(1, viewport * .8 - 110)));
}

export function normalizedTilt(beta: number | null, gamma: number | null, rotation = 0, neutral = 0) {
  const raw = Math.abs(rotation) === 90 ? (beta ?? 0) * (rotation === 90 ? 1 : -1) : (gamma ?? 0) * (Math.abs(rotation) === 180 ? -1 : 1);
  const delta = raw - neutral;
  return Math.abs(delta) < 2 ? 0 : Math.max(-1, Math.min(1, delta / 24));
}

export const BALL_LINES = ['An app? Me?', 'Yes, you.', 'Really.', 'Your idea.', 'Out in the world.'] as const;

export function textPlatform(width: number, index: number, count: number) {
  const gap = Math.min(68, width * .19);
  const right = index % 2 === 0;
  return { left: right ? 0 : gap, width: width - gap, top: 64 + index * (count > 0 ? 64 : 0), right };
}