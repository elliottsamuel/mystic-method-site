import { describe, expect, it } from 'vitest';
import { pmfTimeline } from './pmf-timeline';

describe('PMF scroll worlds', () => {
  it('opens in the lake and lands in the river', () => {
    expect(pmfTimeline(0)).toMatchObject({ turn: 0, river: 0, lakeCopy: 1, riverCopy: 0 });
    expect(pmfTimeline(1)).toMatchObject({ turn: 1, river: 1, lakeCopy: 0, riverCopy: 1 });
  });
  it('reverses exactly without remembered animation state', () => {
    const first = pmfTimeline(.42);
    pmfTimeline(.9);
    expect(pmfTimeline(.42)).toEqual(first);
  });
  it('clamps overscroll at both ends', () => {
    expect(pmfTimeline(-1)).toEqual(pmfTimeline(0));
    expect(pmfTimeline(2)).toEqual(pmfTimeline(1));
  });
});