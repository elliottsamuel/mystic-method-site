import { describe, expect, it } from 'vitest';
import { pmfV2Timeline } from './pmf-v2-timeline';

describe('Purpose / Motion / Fire match journey', () => {
  it('opens with Purpose over an upright unlit match', () => {
    expect(pmfV2Timeline(0)).toMatchObject({ purposeRise: 0, motion: 0, fire: 0, matchAngle: 0, flame: 0, night: 0, river: 0 });
  });
  it('holds almost upside down before striking', () => {
    expect(pmfV2Timeline(.33).matchAngle).toBe(168);
    expect(pmfV2Timeline(.4).matchAngle).toBe(168);
    expect(pmfV2Timeline(.4).flame).toBe(0);
  });
  it('holds the upright burning match at night before the office arrives', () => {
    expect(pmfV2Timeline(.6)).toMatchObject({ matchAngle: 360, flame: 1, night: 1, river: 0, turn: 0 });
    expect(pmfV2Timeline(.7)).toMatchObject({ matchAngle: 360, flame: 1, night: 1, river: 0, turn: 0 });
  });
  it('lands in Product Market Fit and reverses without remembered state', () => {
    expect(pmfV2Timeline(1)).toMatchObject({ river: 1, technical: 1, riverCopy: 1 });
    const before = pmfV2Timeline(.51);
    pmfV2Timeline(.98);
    expect(pmfV2Timeline(.51)).toEqual(before);
  });
});