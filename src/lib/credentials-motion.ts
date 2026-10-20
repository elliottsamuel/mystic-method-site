/** Native gust time is the shared clock for the poster's entrance. */
export function credentialsAssembly(time: number, duration: number, reducedMotion = false) {
  if (reducedMotion) return 1;
  if (!Number.isFinite(duration) || duration <= 0) return 0;
  return Math.max(0, Math.min(1, time / duration));
}