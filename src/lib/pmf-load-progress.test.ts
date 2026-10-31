import { describe, expect, it } from 'vitest';
import { advancePmfLoad, pmfLoadRamp } from './pmf-load-progress';
describe('PMF loading progress', () => {
  it('advances from the very first animation frame', () => {
    const first = advancePmfLoad(0, 0, 16, 16, false);
    expect(first).toBeGreaterThan(0);
    expect(advancePmfLoad(first, 0, 32, 16, false)).toBeGreaterThan(first);
  });
  it('reaches twenty in 1.4 seconds then continues during stalled downloads', () => {
    expect(pmfLoadRamp(1400)).toBe(20);
    expect(pmfLoadRamp(3400)).toBeGreaterThan(20);
    expect(advancePmfLoad(20, 0, 3400, 16, false)).toBeGreaterThan(20);
  });
  it('keeps moving above measured progress without claiming completion', () => {
    expect(advancePmfLoad(98, 98, 10000, 16, false)).toBeGreaterThan(98);
    expect(advancePmfLoad(99.8, 98, 600000, 16, false)).toBeLessThan(100);
  });
  it('never goes backward and reaches exactly 100 only when ready', () => {
    expect(advancePmfLoad(80, 20, 5000, 16, false)).toBeGreaterThan(80);
    expect(advancePmfLoad(99.99, 98, 5000, 100, true)).toBe(100);
  });
});