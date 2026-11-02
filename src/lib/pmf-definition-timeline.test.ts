import { describe, expect, it } from 'vitest';
import { pmfDefinitionTimeline } from './pmf-definition-timeline';

describe('dictionary pane handoff', () => {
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
