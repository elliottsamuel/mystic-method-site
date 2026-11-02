const clamp = (value: number) => Math.min(1, Math.max(0, value));
const ease = (value: number) => value * value * (3 - 2 * value);

/** The pane itself exits through native sticky release; only its artwork scatters. */
export function pmfDefinitionTimeline(scroll: number, holdDistance: number, viewport: number) {
  const distance = Math.max(1, holdDistance);
  const fraction = clamp(scroll / distance);
  return {
    swap: ease(clamp((fraction - .34) / .3)),
    drift: clamp(scroll / (distance + Math.max(1, viewport))),
    exit: ease(clamp((scroll - distance) / Math.max(1, viewport))),
  };
}