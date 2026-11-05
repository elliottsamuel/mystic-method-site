import { describe, expect, it } from 'vitest';
import { ballIntroProgress, normalizedTilt, textPlatform } from './daa-ball';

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
  it('provides alternating exits for successive text lines', () => {
    expect(textPlatform(320, 0, 5)).toEqual({ left: 0, width: 259.2, top: 64, right: true });
    expect(textPlatform(320, 1, 5)).toEqual({ left: 60.8, width: 259.2, top: 128, right: false });
  });
});