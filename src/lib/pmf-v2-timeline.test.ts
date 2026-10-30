import { describe, expect, it } from 'vitest';
import { pmfV2Timeline } from './pmf-v2-timeline';

describe('Purpose / Motion / Fire match journey', () => {
  it('opens with Purpose and keeps the match hidden until scrolling', () => {
    expect(pmfV2Timeline(0)).toMatchObject({ purposeRise: 0, matchEnter: 0, motion: 0, fire: 0, matchAngle: 0, flame: 0, night: 0, river: 0 });
    expect(pmfV2Timeline(.065).matchEnter).toBe(1);
  });
  it('holds almost upside down before striking', () => {
    expect(pmfV2Timeline(.17).matchAngle).toBe(168);
    expect(pmfV2Timeline(.28).matchAngle).toBe(168);
    expect(pmfV2Timeline(.28).flame).toBe(0);
  });
  it('synchronizes Motion with inversion and ignites during the fast flick', () => {
    expect(pmfV2Timeline(.14).matchAngle).toBe(pmfV2Timeline(.14).motion * 168);
    expect(pmfV2Timeline(.322).flame).toBe(1);
    expect(pmfV2Timeline(.322).matchAngle).toBeGreaterThan(168);
    expect(pmfV2Timeline(.322).matchAngle).toBeLessThan(240);
    expect(pmfV2Timeline(.43).matchAngle).toBe(360);
  });
  it('holds the upright burning match at night before the office arrives', () => {
    expect(pmfV2Timeline(.6)).toMatchObject({ matchAngle: 360, flame: 1, night: 1, river: 0, turn: 0 });
    expect(pmfV2Timeline(.7)).toMatchObject({ matchAngle: 360, flame: 1, night: 1, river: 0, turn: 0 });
  });
  it('keeps Fire at strike height then raises it with the final upright rotation', () => {
    expect(pmfV2Timeline(.308)).toMatchObject({ fire: 0, fireRise: 0 });
    expect(pmfV2Timeline(.322).fire).toBeGreaterThan(0);
    expect(pmfV2Timeline(.322).fire).toBeLessThan(1);
    expect(pmfV2Timeline(.33)).toMatchObject({ fire: 1, fireRise: 0 });
    expect(pmfV2Timeline(.33).fireRise).toBe(0);
    const halfway = pmfV2Timeline(.38);
    expect(halfway.fireRise).toBeCloseTo(.5);
    expect(halfway.matchAngle).toBeCloseTo(240 + 120 * halfway.fireRise);
    expect(pmfV2Timeline(.43)).toMatchObject({ fireRise: 1, matchAngle: 360 });
  });
  it('lands in Product Market Fit and reverses without remembered state', () => {
    expect(pmfV2Timeline(1)).toMatchObject({ river: 1, technical: 1, riverCopy: 1 });
    const before = pmfV2Timeline(.51);
    pmfV2Timeline(.98);
    expect(pmfV2Timeline(.51)).toEqual(before);
  });
  it('keeps the lake questions visible until the second image arrives', () => {
    expect(pmfV2Timeline(.7)).toMatchObject({ lakeCopy: 1, river: 0 });
    expect(pmfV2Timeline(.8).lakeCopy).toBeCloseTo(1 - pmfV2Timeline(.8).river);
    expect(pmfV2Timeline(.9)).toMatchObject({ lakeCopy: 0, river: 1 });
  });
});