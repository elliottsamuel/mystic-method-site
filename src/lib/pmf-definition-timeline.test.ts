import { describe, expect, it } from 'vitest';
import { pmfDefinitionTimeline, pmfEditorialOpacity } from './pmf-definition-timeline';

describe('dictionary pane handoff', () => {
  it('waits for measured pane travel even if viewport geometry changes the estimated boundary', () => {
    expect(pmfDefinitionTimeline(5100, 5000, 1000, 0).exit).toBe(0);
    expect(pmfDefinitionTimeline(5100, 5000, 1000, 400).exit).toBe(.5);
  });
  it('holds the complete tactile entry for more than two viewports before the pane slides up', () => {
    expect(pmfDefinitionTimeline(2450, 5000, 1000).swap).toBe(1);
    expect(pmfDefinitionTimeline(5000, 5000, 1000).exit).toBe(0);
  });
  it('keeps the pieces in place while held, then scatters only while the pane slides out', () => {
    expect(pmfDefinitionTimeline(4000, 5000, 1000).exit).toBe(0);
    expect(pmfDefinitionTimeline(5400, 5000, 1000).exit).toBe(.5);
    expect(pmfDefinitionTimeline(5800, 5000, 1000).exit).toBe(1);
  });
  it('drifts steadily through the whole hold and outgoing slide', () => {
    const a = pmfDefinitionTimeline(2500, 5000, 1000).drift;
    const b = pmfDefinitionTimeline(4000, 5000, 1000).drift;
    const c = pmfDefinitionTimeline(5400, 5000, 1000).drift;
    expect(b).toBeGreaterThan(a);
    expect(c).toBeGreaterThan(b);
    expect(pmfDefinitionTimeline(1000, 5000, 1000).drift).toBe(0);
  });
});

describe('editorial emphasis hold', () => {
  it('fades supporting text to 25% at release and never below it', () => {
    expect(pmfEditorialOpacity(0, 1600)).toBe(1);
    expect(pmfEditorialOpacity(800, 1600)).toBe(.625);
    expect(pmfEditorialOpacity(1600, 1600)).toBe(.25);
    expect(pmfEditorialOpacity(2200, 1600)).toBe(.25);
  });
  it('returns the same opacity when scrolling backwards', () => {
    const positions = [0, 400, 800, 1600, 2000];
    const forward = positions.map(scroll => pmfEditorialOpacity(scroll, 1600));
    expect([...positions].reverse().map(scroll => pmfEditorialOpacity(scroll, 1600)).reverse()).toEqual(forward);
  });
});
