const clamp = (value: number) => Math.min(1, Math.max(0, value));
const ease = (value: number) => value * value * (3 - 2 * value);

/** Fraction of the hold where the tactile entry starts and finishes sliding over the dictionary entry. */
export const PMF_SWAP_START = .26;
export const PMF_SWAP_END = .49;

/**
 * The pane itself exits through native sticky release; only its artwork scatters.
 * Drift runs continuously from the tactile entry's arrival through its outgoing slide,
 * and exit only begins once the pane starts sliding up.
 */
export function pmfDefinitionTimeline(scroll: number, holdDistance: number, viewport: number, paneTravel = scroll - holdDistance) {
  const distance = Math.max(1, holdDistance);
  const view = Math.max(1, viewport);
  const fraction = clamp(scroll / distance);
  const driftStart = distance * PMF_SWAP_START;
  return {
    swap: ease(clamp((fraction - PMF_SWAP_START) / (PMF_SWAP_END - PMF_SWAP_START))),
    drift: clamp((scroll - driftStart) / (distance - driftStart + view)),
    exit: ease(clamp(paneTravel / (view * .8))),
  };
}

/** Fade the supporting copy during the native sticky hold, then keep it at 25% on release. */
export function pmfEditorialOpacity(scroll: number, holdDistance: number) {
  return 1 - .75 * ease(clamp(scroll / Math.max(1, holdDistance)));
}
