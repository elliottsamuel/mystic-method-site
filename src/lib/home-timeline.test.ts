import { describe, expect, test } from 'bun:test';
import { homeTimeline } from './home-timeline';

describe('requested homepage journey', () => {
  test('Creativity, is, a, process appear one word at a time', () => {
    [1, 2.2, 3.35, 4.5].forEach((position, index) => {
      const state = homeTimeline(position);
      expect(state.words[index]?.opacity).toBe(1);
      expect(state.words.filter(word => word.opacity > 0)).toHaveLength(1);
    });
  });
  test('glass replaces clouds before shards exit to the storm', () => {
    expect(homeTimeline(1).clouds).toBe(1);
    expect(homeTimeline(3.35).clouds).toBe(0);
    expect(homeTimeline(3.35).glass).toBe(1);
    expect(homeTimeline(3.35).storm).toBe(0);
    expect(homeTimeline(6.6).exit).toBe(1);
    expect(homeTimeline(6.6).storm).toBe(1);
    expect(homeTimeline(6.6).quote).toBeGreaterThan(.9);
  });
  test('upward scrolling exactly reverses glass and word positions', () => {
    const before = homeTimeline(3.7);
    homeTimeline(6.5);
    expect(homeTimeline(3.7)).toEqual(before);
    expect(homeTimeline(2.2).drift).toBeLessThan(before.drift);
    expect(homeTimeline(2).exit).toBe(0);
  });
});
