const COMPLETE = 180;
const LAST = 295;

/** Write once, then gently breathe through completed lettering without a reset. */
export function skywritingFrame(elapsedMs: number, reduced = false) {
  if (reduced) return 210;
  const elapsed = Math.max(0, elapsedMs);
  // Quicker handwriting, without speeding up the completed flame loop.
  const writingDuration = COMPLETE / .048;
  const frame = elapsed <= writingDuration ? elapsed * .048 : COMPLETE + (elapsed - writingDuration) * .032;
  if (frame <= COMPLETE) return frame;
  const phase = (frame - COMPLETE) / (LAST - COMPLETE);
  return COMPLETE + (LAST - COMPLETE) * (1 - Math.cos(Math.PI * phase)) / 2;
}