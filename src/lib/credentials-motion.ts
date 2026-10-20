/** Scroll progress through the gust is the shared clock for the poster's entrance. */
export function credentialsAssembly(progress: number, reducedMotion = false) {
  if (reducedMotion) return 1;
  return Math.max(0, Math.min(1, progress));
}
