export function pmfLoadRamp(elapsed: number) {
  if (elapsed <= 1400) return Math.max(0, elapsed / 1400 * 20);
  return 20 + 75 * (1 - Math.exp(-(elapsed - 1400) / 45000));
}

export function advancePmfLoad(value: number, measured: number, elapsed: number, dt: number, finished: boolean) {
  const goal = finished ? 100 : Math.max(measured, pmfLoadRamp(elapsed));
  const gap = Math.max(0, goal - value);
  const catchup = Math.min(gap, Math.max(gap * (1 - Math.exp(-dt / 320)), dt * .03));
  // Pending work keeps inching forward even while byte counts stay unchanged.
  const creep = finished ? 0 : (99.9 - value) * (1 - Math.exp(-dt / 60000));
  return Math.min(finished ? 100 : 99.9, value + Math.max(catchup, creep));
}