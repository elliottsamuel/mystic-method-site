export const clampPmf = (value: number) => Math.max(0, Math.min(1, value));
export const smoothPmf = (start: number, end: number, value: number) => {
  const t = clampPmf((value - start) / (end - start));
  return t * t * (3 - 2 * t);
};

export function pmfTimeline(progress: number) {
  const p = clampPmf(progress);
  return {
    progress: p,
    turn: smoothPmf(.13, .68, p),
    river: smoothPmf(.32, .68, p),
    lakeCopy: 1 - smoothPmf(.12, .25, p),
    riverCopy: smoothPmf(.68, .8, p),
    technical: smoothPmf(.45, .72, p),
  };
}