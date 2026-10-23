const COMPLETE = 180;
const LAST = 295;

/** Write once, then gently breathe through completed lettering without a reset. */
export function skywritingFrame(elapsedMs: number, reduced = false) {
  if (reduced) return 210;
  const frame = Math.max(0, elapsedMs) * 0.045;
  if (frame <= COMPLETE) return frame;
  const phase = (frame - COMPLETE) / (LAST - COMPLETE);
  return COMPLETE + (LAST - COMPLETE) * (1 - Math.cos(Math.PI * phase)) / 2;
}