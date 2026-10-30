import { clampPmf, smoothPmf } from './pmf-timeline';

export function pmfV2Timeline(progress: number) {
  const p = clampPmf(progress);
  const invert = smoothPmf(.12, .165, p);
  const strike = smoothPmf(.315, .33, p);
  const settle = smoothPmf(.33, .43, p);
  return {
    progress: p,
    purposeRise: smoothPmf(.035, .12, p),
    matchEnter: smoothPmf(.025, .065, p),
    motion: invert,
    fire: smoothPmf(.285, .315, p),
    fireRise: settle,
    matchAngle: 168 * invert + 72 * strike + 120 * settle,
    strike,
    flame: smoothPmf(.319, .322, p),
    night: smoothPmf(.18, .46, p),
    turn: smoothPmf(.72, .91, p),
    river: smoothPmf(.73, .9, p),
    technical: smoothPmf(.79, .94, p),
    lakeCopy: 1 - smoothPmf(.12, .23, p),
    riverCopy: smoothPmf(.91, .98, p),
  };
}