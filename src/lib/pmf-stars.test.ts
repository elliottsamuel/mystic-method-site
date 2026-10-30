import { describe, expect, it } from 'vitest';
import { pmfStarFrame, pmfStarPairReady } from './pmf-stars';

describe('scroll-driven night stars', () => {
  it('uses the full sweep during the visible night chapter', () => {
    expect(pmfStarFrame(.30)).toBe(0);
    expect(pmfStarFrame(.54)).toBeCloseTo(34.5);
    expect(pmfStarFrame(.78)).toBe(69);
    expect(pmfStarFrame(0)).toBe(0);
    expect(pmfStarFrame(1)).toBe(69);
  });
  it('returns exactly the same star position after forward and reverse scrolling', () => {
    const original = pmfStarFrame(.55);
    pmfStarFrame(.78);
    expect(pmfStarFrame(.55)).toBe(original);
  });
  it('holds the previous frame until both sides of a sheet boundary are decoded', () => {
    expect(pmfStarPairReady(9.5, sheet => sheet === 0)).toBe(false);
    expect(pmfStarPairReady(9.5, sheet => sheet === 0 || sheet === 1)).toBe(true);
    expect(pmfStarPairReady(69, sheet => sheet === 6)).toBe(true);
  });
});