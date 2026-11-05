import { describe, expect, it } from 'vitest';
import { ballIntroProgress, normalizedTilt, pageTextPlatform, openingBallProgress } from './daa-ball';

describe('optional text ball game', () => {
  it('reverses the scroll introduction deterministically', () => {
    expect(ballIntroProgress(800, 725)).toBe(0);
    expect(ballIntroProgress(110, 725)).toBe(1);
    expect(ballIntroProgress(345, 725)).toBe(.5);
  });
  it('keeps neutral motion still and supports both tilt directions', () => {
    expect(normalizedTilt(0, 1)).toBe(0);
    expect(normalizedTilt(0, 24)).toBe(1);
    expect(normalizedTilt(0, -24)).toBe(-1);
    expect(normalizedTilt(24, 0, 90)).toBe(1);
    expect(normalizedTilt(0, 24, 0, 24)).toBe(0);
  });
  it('uses actual page text bounds and reverses on the next line', () => {
    const row = { left: 20, top: 950, width: 300, height: 40 };
    expect(pageTextPlatform(row, 0)).toEqual({ left: 20, top: 954.8, width: 300, right: true, start: 37, end: 303 });
    expect(pageTextPlatform(row, 1).start).toBe(303);
    expect(pageTextPlatform(row, 1).end).toBe(37);
  });
  it('starts rolling at halfway up the screen and lands at the real next heading', () => {
    expect(openingBallProgress(600, 1000, 1600, 800)).toBe(0);
    expect(openingBallProgress(880, 1000, 1600, 800)).toBe(.5);
    expect(openingBallProgress(1160, 1000, 1600, 800)).toBe(1);
  });
});