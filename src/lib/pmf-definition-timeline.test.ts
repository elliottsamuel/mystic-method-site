import { describe, expect, it } from 'vitest';
import { pmfDefinitionTimeline } from './pmf-definition-timeline';

describe('dictionary pane handoff', () => {
  it('holds the complete tactile entry until the incoming agency reaches the viewport', () => {
    expect(pmfDefinitionTimeline(2600, 3800, 1000).swap).toBe(1);
    expect(pmfDefinitionTimeline(3800, 3800, 1000).exit).toBe(0);
  });
  it('scatters only across the native outgoing viewport, returning exactly on reverse', () => {
    expect(pmfDefinitionTimeline(4300, 3800, 1000).exit).toBe(.5);
    expect(pmfDefinitionTimeline(4800, 3800, 1000).exit).toBe(1);
    expect(pmfDefinitionTimeline(3800, 3800, 1000).exit).toBe(0);
  });
  it('keeps drifting through the hold and outgoing slide', () => {
    expect(pmfDefinitionTimeline(4300, 3800, 1000).drift).toBeGreaterThan(pmfDefinitionTimeline(3800, 3800, 1000).drift);
  });
});